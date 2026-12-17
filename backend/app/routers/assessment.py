from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, CareerAssessment
from app.schemas import AssessmentRequest, AssessmentOut
from app.auth import get_current_user
from app.services.ai_service import generate_assessment

router = APIRouter(prefix="/api/assessment", tags=["Career Assessment"])


@router.post("/submit", response_model=AssessmentOut)
def submit_assessment(
    payload: AssessmentRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    result = generate_assessment(payload.model_dump())

    assessment = CareerAssessment(
        user_id=current_user.id,
        education=payload.education,
        interests=payload.interests,
        strengths=payload.strengths,
        skills=payload.skills,
        work_preference=payload.work_preference,
        career_goal=payload.career_goal,
        recommendations=result.get("recommendations", []),
        summary=result.get("summary", ""),
    )
    # Also enrich user's profile skills & interests
    if payload.skills:
        current_user.skills = list(dict.fromkeys((current_user.skills or []) + payload.skills))
    if payload.interests:
        current_user.interests = list(dict.fromkeys((current_user.interests or []) + payload.interests))

    db.add(assessment)
    db.commit()
    db.refresh(assessment)
    return AssessmentOut.model_validate(assessment)


@router.get("/latest", response_model=AssessmentOut | None)
def get_latest_assessment(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    latest = (
        db.query(CareerAssessment)
        .filter(CareerAssessment.user_id == current_user.id)
        .order_by(CareerAssessment.created_at.desc())
        .first()
    )
    return AssessmentOut.model_validate(latest) if latest else None


@router.get("/history", response_model=List[AssessmentOut])
def get_assessment_history(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = (
        db.query(CareerAssessment)
        .filter(CareerAssessment.user_id == current_user.id)
        .order_by(CareerAssessment.created_at.desc())
        .all()
    )
    return [AssessmentOut.model_validate(i) for i in items]
