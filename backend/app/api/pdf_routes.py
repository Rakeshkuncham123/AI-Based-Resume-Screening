from fastapi import APIRouter, UploadFile, File
from app.features.feature_builder import extract_features
from app.scoring.final_score import predict
from app.explainability.reason_generator import generate_reasons
import pdfplumber
import io

router = APIRouter()


@router.post("/score-resume-pdf")
async def score_resume_pdf(file: UploadFile = File(...)):
    """Dedicated PDF upload endpoint using pdfplumber."""
    contents = await file.read()

    resume_text = ""
    try:
        with pdfplumber.open(io.BytesIO(contents)) as pdf:
            for page in pdf.pages:
                resume_text += page.extract_text() or ""
    except Exception as e:
        return {"error": f"Could not parse PDF: {str(e)}"}

    features   = extract_features(resume_text)
    prediction = predict(features)
    reasons    = generate_reasons(features, prediction)

    return {
        "features":   features,
        "prediction": prediction,
        "reasons":    reasons,
    }