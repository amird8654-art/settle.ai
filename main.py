from fastapi import FastAPI
from pydantic import BaseModel, Field
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI(title="BrightBridge AI Matcher", version="1.0.0")

class MatchRequest(BaseModel):
    skills: list[str] = Field(default_factory=list)
    jobs: list[dict] = Field(default_factory=list)

@app.get("/health")
def health():
    return {"ok": True, "service": "BrightBridge AI Matcher"}

@app.post("/match")
def match(payload: MatchRequest):
    profile = " ".join(payload.skills).strip()
    results = []
    for job in payload.jobs:
        text = " ".join([
            str(job.get("title", "")),
            str(job.get("description", "")),
            " ".join(job.get("skills", []) if isinstance(job.get("skills", []), list) else [str(job.get("skills", ""))])
        ]).strip()
        if not profile or not text:
            score = 0.0
        else:
            matrix = TfidfVectorizer(stop_words="english").fit_transform([profile, text])
            score = float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0] * 100)
        results.append({"jobId": str(job.get("id", "")), "score": round(score, 1)})
    results.sort(key=lambda x: x["score"], reverse=True)
    return {"matches": results, "method": "TF-IDF cosine similarity"}
