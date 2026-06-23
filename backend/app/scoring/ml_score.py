import joblib
import numpy as np
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = BASE_DIR / "app" / "models" / "hiring_model.pkl"

model = joblib.load(MODEL_PATH)
print(f"✅ ML model loaded from: {MODEL_PATH}")


def predict_ml(features: dict):
    """
    ML model prediction
    """

    required = [
        "num_skills",
        "experience_years",
        "education_level",
        "projects_count",
        "resume_length"
    ]

    for key in required:
        if key not in features:
            raise ValueError(f"Missing feature: {key}")

    X = np.array([[  
        features["num_skills"],
        features["experience_years"],
        features["education_level"],
        features["projects_count"],
        features["resume_length"]
    ]])

    prob = model.predict_proba(X)[0][1]

    return {
        "hire_probability": round(float(prob), 4)
    }