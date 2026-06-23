"""
Rule-based explanation layer.

This intentionally does NOT use SHAP. The previous version called
shap.Explainer() against feature names ("skills_score", "certifications",
"resume_quality") that don't exist anywhere in the actual pipeline --
extract_features() only ever produces num_skills, experience_years,
education_level, projects_count, resume_length. That mismatch caused a
guaranteed KeyError the moment this function was actually invoked.

A transparent rule-based explanation is also more honest here: the "model"
score is a blend of a small RandomForest + a hand-tuned rule score, so
SHAP attributions on the ML half alone wouldn't represent what actually
drove the final number anyway.
"""

EDUCATION_LABELS = {0: "no degree detected", 1: "bachelor's degree",
                     2: "master's degree", 3: "doctorate"}


def generate_reasons(features: dict, result: dict) -> dict:
    strengths = []
    weaknesses = []
    suggestions = []

    # Skills
    if features["num_skills"] >= 6:
        strengths.append(f"Strong technical skill coverage ({features['num_skills']} relevant skills found)")
    elif features["num_skills"] >= 3:
        strengths.append(f"Moderate technical skill coverage ({features['num_skills']} skills found)")
    else:
        weaknesses.append("Few recognised technical skills found on the resume")
        suggestions.append("List specific tools, languages, and frameworks explicitly rather than describing them generally")

    # Experience
    if features["experience_years"] >= 5:
        strengths.append(f"{features['experience_years']}+ years of experience")
    elif features["experience_years"] >= 2:
        strengths.append(f"{features['experience_years']} years of relevant experience")
    else:
        weaknesses.append("Limited stated work experience")
        suggestions.append("Quantify experience explicitly, e.g. '3 years of experience in...'")

    # Education
    edu_label = EDUCATION_LABELS.get(features["education_level"], "no degree detected")
    if features["education_level"] >= 2:
        strengths.append(f"Advanced education: {edu_label}")
    elif features["education_level"] == 1:
        strengths.append(f"Education: {edu_label}")
    else:
        weaknesses.append("No recognisable degree found in the resume text")
        suggestions.append("State your degree clearly, e.g. 'Bachelor of Technology in Computer Science'")

    # Projects
    if features["projects_count"] >= 3:
        strengths.append(f"Demonstrated project experience ({features['projects_count']} mentions)")
    elif features["projects_count"] == 0:
        weaknesses.append("No projects mentioned")
        suggestions.append("Add 1-2 concrete projects with measurable outcomes")

    # Resume length / completeness
    if features["resume_length"] < 100:
        weaknesses.append("Resume content seems very short -- may be missing sections")
        suggestions.append("Make sure work experience, education, and skills sections are all complete")

    return {
        "score": result.get("final_score"),
        "decision": result.get("decision"),
        "summary": _build_summary(result, features),
        "strengths": strengths or ["No standout strengths detected"],
        "weaknesses": weaknesses or ["No major weaknesses detected"],
        "suggestions": suggestions or ["Resume looks complete -- no immediate suggestions"],
    }


def _build_summary(result: dict, features: dict) -> str:
    decision = result.get("decision", "REJECT")
    score_pct = round(result.get("final_score", 0) * 100)
    if decision == "HIRE":
        return f"Strong match ({score_pct}%) -- candidate meets most criteria for this role."
    return f"Below threshold ({score_pct}%) -- candidate is missing some key criteria for this role."