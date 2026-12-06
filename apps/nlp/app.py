from fastapi import FastAPI
from pydantic import BaseModel
import re

app = FastAPI(title="Job Tracker NLP", version="1.0.0")
SKILLS = ["python", "java", "javascript", "typescript", "sql", "react", "next.js", "node.js", "nestjs", "docker", "kubernetes", "aws", "gcp", "azure", "machine learning", "data structures", "algorithms", "git", "rest", "graphql", "postgresql", "redis", "excel", "figma", "communication", "leadership", "project management", "agile", "css", "html", "fastapi", "prisma", "bullmq"]
class JD(BaseModel):
    text: str = ""
    resume: str = ""

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/keywords")
def keywords(body: JD):
    text = body.text.lower()
    found = sorted(skill for skill in SKILLS if re.search(r"(?<![a-z0-9])" + re.escape(skill) + r"(?![a-z0-9])", text))
    resume = body.resume.lower()
    matched = [skill for skill in found if re.search(r"(?<![a-z0-9])" + re.escape(skill) + r"(?![a-z0-9])", resume)] if resume else []
    score = round(len(matched) / len(found) * 100) if found and resume else None
    return {"skills": found, "matched": matched, "matchScore": score}
