from app.scoring.ml_score import predict_ml
from app.scoring.rule_score import predict_rule


def predict(features: dict):
    ml_result = predict_ml(features)
    rule_result = predict_rule(features)

    # simple fusion logic
    final_score = (
        ml_result["hire_probability"] * 0.7 +
        rule_result["rule_score"] * 0.3
    )

    decision = "HIRE" if final_score >= 0.6 else "REJECT"

    return {
        "final_score": round(float(final_score), 3),
        "decision": decision,
        "ml_score": ml_result,
        "rule_score": rule_result
    }