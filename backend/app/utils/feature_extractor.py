from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.feature_extraction.text import TfidfVectorizer


def build_feature_pipeline():
    text_features = ["Skills"]
    categorical_features = ["Education", "Job Role", "Certifications"]
    numeric_features = [
        "Experience (Years)",
        "Salary Expectation ($)",
        "Projects Count"
    ]

    text_pipeline = TfidfVectorizer(
        max_features=300,
        ngram_range=(1, 2),
        stop_words="english"
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("skills", text_pipeline, "Skills"),
            ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features),
            ("num", StandardScaler(), numeric_features)
        ]
    )

    return preprocessor