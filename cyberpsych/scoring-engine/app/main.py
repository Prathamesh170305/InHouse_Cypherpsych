from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional
import uvicorn
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.scorer import CyberPsychScorer

app = FastAPI(
    title="CyberPsych Scoring Engine",
    description="Human Risk Assessment Scoring Microservice",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize scorer (loads/trains ML model)
scorer = CyberPsychScorer()


class Response(BaseModel):
    questionId: str
    factor: str
    value: int = Field(..., ge=1, le=5)


class ScoreRequest(BaseModel):
    responses: List[Response]
    userId: Optional[str] = None


@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "service": "cyberpsych-scoring-engine",
        "model_loaded": scorer.model_loaded,
        "version": "1.0.0"
    }


@app.post("/score")
async def score_assessment(request: ScoreRequest):
    try:
        if len(request.responses) < 10:
            raise HTTPException(
                status_code=400,
                detail="At least 10 responses required for scoring"
            )

        result = scorer.score(
            [r.dict() for r in request.responses],
            request.userId
        )
        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scoring error: {str(e)}")


@app.get("/factors")
async def get_factors():
    return {
        "factors": [
            {"id": "risk_perception", "name": "Risk Perception", "weight": 0.20},
            {"id": "awareness_level", "name": "Awareness Level", "weight": 0.18},
            {"id": "impulsivity", "name": "Impulsivity", "weight": 0.22},
            {"id": "security_habits", "name": "Security Habits", "weight": 0.18},
            {"id": "compliance_behavior", "name": "Compliance Behavior", "weight": 0.12},
            {"id": "decision_making", "name": "Decision-Making", "weight": 0.10}
        ]
    }


if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
