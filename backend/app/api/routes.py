from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel
import fitz  # PyMuPDF

from app.features.feature_builder import extract_features
from app.scoring.final_score import predict
from app.explainability.reason_generator import generate_reasons
from app.storage import history_store

router = APIRouter()


class ResumeRequest(BaseModel):
    resume_text: str
    job_description: str = ""


def _run_pipeline(resume_text: str, job_description: str, filename: str = "pasted-text"):
    features = extract_features(resume_text, job_description)
    result = predict(features)
    reasons = generate_reasons(features, result)
    history_store.add_record(filename, features, result, reasons)
    return {
        "features": features,
        "prediction": result,
        "reasons": reasons,
    }


@router.post("/score-resume")
def score_resume(req: ResumeRequest):
    """Accept raw resume text (+ optional job description) and return a score."""
    return _run_pipeline(req.resume_text, req.job_description)


@router.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...), job_description: str = Form("")):
    """Accept a PDF resume upload (+ optional job description) and return a score."""
    contents = await file.read()

    try:
        doc = fitz.open(stream=contents, filetype="pdf")
        text = "".join(page.get_text() for page in doc)
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read PDF -- is the file valid?")

    if not text.strip():
        raise HTTPException(status_code=400, detail="No extractable text found in PDF")

    response = _run_pipeline(text, job_description, filename=file.filename)
    response["extracted_text"] = text[:500]
    return response


@router.get("/history")
def history(limit: int = 20):
    return {"history": history_store.get_history(limit)}


@router.get("/results/{record_id}")
def get_result(record_id: str):
    record = history_store.get_by_id(record_id)
    if not record:
        raise HTTPException(status_code=404, detail="Result not found")
    return record


@router.delete("/history")
def delete_history():
    history_store.clear_history()
    return {"status": "cleared"}


@router.get("/health")
def health():
    return {"status": "ok", "message": "AI Hiring Prediction API is running successfully"}


@router.get("/")
def root():
    return {"message": "Welcome to AI Hiring Prediction System", "docs": "/docs"}