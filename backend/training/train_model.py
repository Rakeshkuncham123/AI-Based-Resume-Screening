import pandas as pd
import numpy as np
import joblib
from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, roc_auc_score

# ===============================
# PATH SETUP (ROBUST)
# ===============================
BASE_DIR = Path(__file__).resolve().parents[1]

DATA_PATH = BASE_DIR / "data" / "processed" / "resumes_ml.csv"
MODEL_PATH = BASE_DIR / "app" / "model" / "hiring_model.pkl"

# ===============================
# LOAD DATA
# ===============================
def load_data():
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Dataset not found at {DATA_PATH}")
    return pd.read_csv(DATA_PATH)

# ===============================
# PREPARE FEATURES & LABEL
# ===============================
def prepare_data(df):
    required_cols = [
        "num_skills",
        "experience_years",
        "education_level",
        "projects_count",
        "resume_length",
        "hiring_score"
    ]

    missing = [c for c in required_cols if c not in df.columns]
    if missing:
        raise ValueError(f"Missing columns: {missing}")

    X = df.drop("hiring_score", axis=1)

    # 🔥 Create realistic noisy label (IMPORTANT: avoids overfitting/leakage)
    noise = np.random.normal(0, 8, len(df))
    score = df["hiring_score"] + noise

    y = (score >= 60).astype(int)

    return X, y

# ===============================
# TRAIN MODEL
# ===============================
def train_model():
    print("📥 Loading dataset...")
    df = load_data()

    print("⚙ Preparing features...")
    X, y = prepare_data(df)

    print("✂ Splitting data...")
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y
    )

    print("🚀 Training model...")
    model = RandomForestClassifier(
        n_estimators=300,
        max_depth=15,
        min_samples_split=10,
        min_samples_leaf=5,
        random_state=42,
        n_jobs=-1
    )

    model.fit(X_train, y_train)

    # ===============================
    # EVALUATION
    # ===============================
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]

    print("\n📊 MODEL PERFORMANCE")
    print("Accuracy:", accuracy_score(y_test, y_pred))
    print("ROC-AUC :", roc_auc_score(y_test, y_prob))
    print("\nClassification Report:\n", classification_report(y_test, y_pred))

    # ===============================
    # SAVE MODEL
    # ===============================
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)

    print(f"\n✅ Model saved at: {MODEL_PATH}")

# ===============================
# RUN
# ===============================
if __name__ == "__main__":
    train_model()