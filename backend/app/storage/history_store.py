"""
Minimal file-backed history store.

An in-memory list would NOT survive `uvicorn --reload` (which restarts the
whole process on every code change) or a real server restart -- that was
the actual cause of "history not maintained". A single JSON file is enough
for a project at this stage; swap this for SQLite/Postgres if you need
concurrent writers or larger scale.
"""

import json
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path

HISTORY_PATH = Path(__file__).resolve().parent / "history.json"
_lock = threading.Lock()


def _read_all() -> list:
    if not HISTORY_PATH.exists():
        return []
    try:
        with open(HISTORY_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return []


def _write_all(records: list) -> None:
    with open(HISTORY_PATH, "w", encoding="utf-8") as f:
        json.dump(records, f, indent=2)


def add_record(filename: str, features: dict, result: dict, reasons: dict) -> dict:
    record = {
        "id": str(uuid.uuid4()),
        "fileName": filename,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "score": result.get("final_score"),
        "decision": result.get("decision"),
        "summary": reasons.get("summary") if reasons else None,
        "features": features,
    }
    with _lock:
        records = _read_all()
        records.insert(0, record)
        records = records[:200]  # keep file bounded
        _write_all(records)
    return record


def get_history(limit: int = 20) -> list:
    with _lock:
        return _read_all()[:limit]


def get_by_id(record_id: str):
    with _lock:
        for record in _read_all():
            if record["id"] == record_id:
                return record
    return None


def clear_history() -> None:
    with _lock:
        _write_all([])