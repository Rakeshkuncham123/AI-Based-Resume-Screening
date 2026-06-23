import joblib
import shap
import numpy as np
from app.core.config import MODEL_PATH

FEATURE_NAMES = [
    "skills_score",
    "experience_years",
    "education_level",
    "certifications",
    "projects",
    "resume_quality"
]

model = joblib.load(MODEL_PATH)
print(f"✅ SHAP model loaded from: {MODEL_PATH}")

background = np.zeros((1, len(FEATURE_NAMES)))
explainer = shap.Explainer(model, background)

def get_shap_explanation(features: dict):
    X = np.array([[features[f] for f in FEATURE_NAMES]])
    shap_values = explainer(X)

    values = shap_values.values[0]
    impacts = list(zip(FEATURE_NAMES, values))

    positive = sorted(impacts, key=lambda x: x[1], reverse=True)[:3]
    negative = sorted(impacts, key=lambda x: x[1])[:3]

    return {
        "positive_factors": [
            {"feature": f, "impact": round(float(v), 4)}
            for f, v in positive if v > 0
        ],
        "negative_factors": [
            {"feature": f, "impact": round(float(v), 4)}
            for f, v in negative if v < 0
        ]
    }