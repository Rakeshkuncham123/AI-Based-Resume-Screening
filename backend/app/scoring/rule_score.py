def predict_rule(features: dict):
    """
    Each feature is normalised to a 0-1 sub-score against a sane real-world
    cap BEFORE weighting, so no single feature (e.g. resume_length, which
    can be 300-600 words) can blow past the 0-1 range and saturate the
    result. Previously the whole weighted sum was divided by a flat 10,
    which made resume_length alone push rule_score to 1.0 for nearly every
    resume -- masking real differences between candidates.
    """
    num_skills      = min(features["num_skills"] / 10, 1.0)        # cap: 10 skills
    experience      = min(features["experience_years"] / 10, 1.0)  # cap: 10 yrs
    education       = min(features["education_level"] / 3, 1.0)    # cap: PhD
    projects        = min(features["projects_count"] / 5, 1.0)     # cap: 5 mentions
    resume_quality  = min(features["resume_length"] / 400, 1.0)    # cap: 400 words

    score = (
        num_skills      * 0.30 +
        experience      * 0.25 +
        education       * 0.20 +
        projects        * 0.15 +
        resume_quality  * 0.10
    )

    return {
        "rule_score": round(min(max(score, 0), 1), 4)
    }