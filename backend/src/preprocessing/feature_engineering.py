SKILL_KEYWORDS = [
    "python", "java", "sql", "machine learning", "deep learning",
    "react", "node", "flask", "django", "aws", "docker", "kubernetes"
]

EDUCATION_MAP = {
    "phd": 4,
    "m.tech": 3,
    "mtech": 3,
    "m.sc": 3,
    "b.tech": 2,
    "btech": 2,
    "b.sc": 2,
    "diploma": 1
}

ROLE_SKILLS = {
    "data scientist": ["python", "machine learning", "sql"],
    "software engineer": ["java", "python", "sql"],
    "web developer": ["html", "css", "javascript", "react"]
}


def extract_num_skills(text):
    return sum(1 for skill in SKILL_KEYWORDS if skill in text)


def extract_experience(text):
    import re
    matches = re.findall(r"(\d+)\+?\s+years", text)
    return max(map(int, matches)) if matches else 0


def extract_education(text):
    for degree, level in EDUCATION_MAP.items():
        if degree in text:
            return level
    return 0


def extract_projects(text):
    return text.count("project")


def role_match_score(text, role):
    role = role.lower()
    if role not in ROLE_SKILLS:
        return 0
    return sum(1 for s in ROLE_SKILLS[role] if s in text)