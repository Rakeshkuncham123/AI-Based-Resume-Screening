import re

# ---------------------------------------------------------------------------
# SKILLS
# Keep this in sync with training/preprocess.py if you ever retrain the model
# on a larger skill set -- for now it matches the trained schema (num_skills).
# ---------------------------------------------------------------------------
SKILLS = [
    "python", "java", "javascript", "typescript", "c++", "c#", "go", "rust",
    "sql", "nosql", "mongodb", "postgresql", "mysql",
    "machine learning", "ml", "deep learning", "nlp", "computer vision",
    "react", "angular", "vue", "node", "node.js", "django", "flask",
    "fastapi", "spring", "express",
    "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "ci/cd",
    "git", "rest api", "graphql", "microservices",
    "tensorflow", "pytorch", "scikit-learn", "pandas", "numpy",
]

# ---------------------------------------------------------------------------
# EDUCATION
# Ordinal scale 0-3, matching what the model was trained on:
#   0 = none detected   1 = bachelor's   2 = master's   3 = doctorate
# Patterns use word boundaries and cover common abbreviations/punctuation
# variants. clean_text() strips punctuation, so "B.Tech" becomes "b tech" --
# every pattern below is written against the POST-CLEAN text.
# ---------------------------------------------------------------------------
EDUCATION_PATTERNS = {
    3: [
        r"\bphd\b", r"\bph d\b", r"\bdoctorate\b", r"\bdoctoral\b",
        r"\bd\s?phil\b",
    ],
    2: [
        r"\bmaster'?s?\b", r"\bm\s?tech\b", r"\bm\s?e\b", r"\bm\s?s\b",
        r"\bm\s?sc\b", r"\bmba\b", r"\bmca\b", r"\bm\s?com\b",
        r"\bpost\s?graduate\b", r"\bpg\s?diploma\b",
    ],
    1: [
        r"\bbachelor'?s?\b", r"\bb\s?tech\b", r"\bb\s?e\b", r"\bb\s?s\b",
        r"\bb\s?sc\b", r"\bbca\b", r"\bb\s?com\b", r"\bba\b",
        r"\bundergraduate\b", r"\bdiploma\b", r"\bassociate'?s? degree\b",
    ],
}


def clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-zA-Z0-9 ]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _contains_skill(text: str, skill: str) -> bool:
    """
    text is already cleaned (alphanumeric + spaces only, via clean_text).
    Skill strings that contain punctuation (c++, c#, node.js, ci/cd) would
    never literally appear in cleaned text, so we strip them the same way
    before matching. Word-boundary matching only -- no raw substring
    fallback, since that previously caused false positives like "sql"
    matching inside "postgresql" or "ml" matching inside "examples".
    """
    normalised_skill = re.sub(r"[^a-z0-9 ]", " ", skill)
    normalised_skill = re.sub(r"\s+", " ", normalised_skill).strip()
    if not normalised_skill:
        return False
    pattern = r"\b" + re.escape(normalised_skill).replace(r"\ ", r"\s+") + r"\b"
    return re.search(pattern, text) is not None


def extract_num_skills(text: str, job_description: str = "") -> int:
    """
    Count distinct skills found in the resume. If a job description is
    supplied, give bonus weight to matches that also appear in the JD,
    since they directly indicate fit for *this* role.
    """
    found = [skill for skill in SKILLS if _contains_skill(text, skill)]

    if job_description:
        jd_clean = clean_text(job_description)
        jd_skills = {s for s in SKILLS if _contains_skill(jd_clean, s)}
        bonus = sum(1 for s in found if s in jd_skills)
        return len(found) + bonus

    return len(found)


def extract_experience(text: str) -> int:
    """
    Handles: "5 years", "5+ years", "5-7 years", "experience of 5 years",
    and takes the MAX mentioned (a resume often repeats the figure).
    """
    matches = re.findall(r"(\d+)\+?\s*(?:to|-)?\s*\d*\s*years?", text)
    years = [int(m) for m in matches if m.isdigit()]
    return max(years) if years else 0


def extract_education(text: str) -> int:
    for level in (3, 2, 1):
        for pattern in EDUCATION_PATTERNS[level]:
            if re.search(pattern, text):
                return level
    return 0


def extract_projects(text: str) -> int:
    return len(re.findall(r"\bprojects?\b", text))


def extract_features(resume_text: str, job_description: str = "") -> dict:
    text = clean_text(resume_text)

    return {
        "num_skills": extract_num_skills(text, job_description),
        "experience_years": extract_experience(text),
        "education_level": extract_education(text),
        "projects_count": extract_projects(text),
        "resume_length": len(text.split()),
    }