import pandas as pd


def preprocess_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()

    text_columns = ["Skills", "Certifications", "Job Role", "Education"]
    numeric_columns = [
        "Experience (Years)",
        "Salary Expectation ($)",
        "Projects Count"
    ]

    for col in text_columns:
        df[col] = df[col].fillna("").str.lower().str.strip()

    for col in numeric_columns:
        df[col] = df[col].fillna(df[col].median())

    return df