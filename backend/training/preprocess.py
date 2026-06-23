import pandas as pd
import numpy as np
from pathlib import Path
import re

BASE_DIR = Path(__file__).resolve().parents[1]

RAW_PATH = BASE_DIR / "data" / "raw" / "resumes.csv"
OUT_PATH = BASE_DIR / "data" / "processed" / "resumes_ml.csv"


# ---------------- TEXT CLEANING ----------------
def clean_text(text):
    text = text.lower()
    text = re.sub(r"[^a-zA-Z0-9 ]", " ", text)
    return text


# ---------------- FEATURE EXTRACTION ----------------
SKILLS = [
    "python", "java", "sql", "ml", "deep learning",
    "react", "node", "aws", "docker", "kubernetes"
]

def extract_num_skills(text):
    return sum(skill in text for skill in SKILLS)

def extract_experience(text):
    match = re.search(r"(\d+)\+?\s+years", text)
    return int(match.group(1)) if match else 0

def extract_education(text):
    if "phd" in text:
        return 3
    if "master" in text:
        return 2
    if "bachelor" in text:
        return 1
    return 0

def extract_projects(text):
    return text.count("project")


# ---------------- PIPELINE ----------------
def build_dataset():
    df = pd.read_csv(RAW_PATH)

    df["clean_text"] = df["Resume"].astype(str).apply(clean_text)

    df["num_skills"] = df["clean_text"].apply(extract_num_skills)
    df["experience_years"] = df["clean_text"].apply(extract_experience)
    df["education_level"] = df["clean_text"].apply(extract_education)
    df["projects_count"] = df["clean_text"].apply(extract_projects)
    df["resume_length"] = df["clean_text"].apply(lambda x: len(x.split()))

    # ⚠️ Proxy business score (NOT the final label)
    base_score = (
        df["num_skills"] * 6 +
        df["experience_years"] * 7 +
        df["education_level"] * 10 +
        df["projects_count"] * 4
    )

    noise = np.random.normal(0, 12, size=len(df))
    df["hiring_score"] = (base_score + noise).clip(0, 100)

    features = [
        "num_skills",
        "experience_years",
        "education_level",
        "projects_count",
        "resume_length",
        "hiring_score"
    ]

    df[features].to_csv(OUT_PATH, index=False)
    print("✅ Feature dataset created:", OUT_PATH)


if __name__ == "__main__":
    build_dataset()