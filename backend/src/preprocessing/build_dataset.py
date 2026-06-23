import os
import pandas as pd
from .clean_text import clean_resume_text
from .feature_engineering import *

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# BASE_DIR → backend/

RAW_PATH = os.path.join(BASE_DIR, "data", "raw", "resumes.csv")
OUT_PATH = os.path.join(BASE_DIR, "data", "processed", "resumes_ml.csv")


def build_dataset():
    df = pd.read_csv(RAW_PATH)

    df["clean_text"] = df["Resume"].apply(clean_resume_text)

    df["num_skills"] = df["clean_text"].apply(extract_num_skills)
    df["experience_years"] = df["clean_text"].apply(extract_experience)
    df["education_level"] = df["clean_text"].apply(extract_education)
    df["projects_count"] = df["clean_text"].apply(extract_projects)
    df["resume_length"] = df["clean_text"].apply(lambda x: len(x.split()))

    df["role_match_score"] = df.apply(
        lambda x: role_match_score(x["clean_text"], x["Category"]),
        axis=1
    )

    # 🎯 Realistic hiring score (proxy label)
    df["hiring_score"] = (
        df["num_skills"] * 10 +
        df["experience_years"] * 8 +
        df["education_level"] * 12 +
        df["projects_count"] * 5 +
        df["role_match_score"] * 15
    ).clip(0, 100)

    final_cols = [
        "num_skills", "experience_years", "education_level",
        "projects_count", "resume_length", "role_match_score",
        "hiring_score"
    ]

    df[final_cols].to_csv(OUT_PATH, index=False)
    print("✅ ML dataset created successfully")


if __name__ == "__main__":
    build_dataset()