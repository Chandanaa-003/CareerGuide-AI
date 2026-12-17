from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    User,
    SkillProgress,
    CareerAssessment,
    LearningRoadmap,
    SavedOpportunity,
    ChatSession,
    PlacementProgress,
)
from app.schemas import SkillUpdateRequest, UserOut
from app.auth import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/summary")
def get_dashboard_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    skills = db.query(SkillProgress).filter(SkillProgress.user_id == current_user.id).all()
    latest_assessment = (
        db.query(CareerAssessment)
        .filter(CareerAssessment.user_id == current_user.id)
        .order_by(CareerAssessment.created_at.desc())
        .first()
    )
    latest_roadmap = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.user_id == current_user.id)
        .order_by(LearningRoadmap.created_at.desc())
        .first()
    )
    saved_opportunities = (
        db.query(SavedOpportunity)
        .filter(SavedOpportunity.user_id == current_user.id)
        .order_by(SavedOpportunity.saved_at.desc())
        .all()
    )
    recent_chats = (
        db.query(ChatSession)
        .filter(ChatSession.user_id == current_user.id)
        .order_by(ChatSession.updated_at.desc())
        .limit(5)
        .all()
    )
    placement_items = db.query(PlacementProgress).filter(PlacementProgress.user_id == current_user.id).all()
    placement_done = sum(1 for p in placement_items if p.completed)
    placement_total = len(placement_items)

    avg_skill = round(sum(s.proficiency for s in skills) / len(skills)) if skills else 0

    return {
        "user": UserOut.model_validate(current_user),
        "metrics": {
            "average_skill_score": avg_skill,
            "placement_readiness": round((placement_done / placement_total) * 100) if placement_total else 0,
            "saved_opportunities_count": len(saved_opportunities),
            "chat_sessions_count": db.query(ChatSession).filter(ChatSession.user_id == current_user.id).count(),
        },
        "skills": [
            {
                "id": s.id,
                "skill_name": s.skill_name,
                "category": s.category,
                "proficiency": s.proficiency,
                "target_proficiency": s.target_proficiency,
            }
            for s in skills
        ],
        "recommended_careers": latest_assessment.recommendations if latest_assessment else [],
        "latest_roadmap": {
            "id": latest_roadmap.id,
            "target_role": latest_roadmap.target_role,
            "timeframe_months": latest_roadmap.timeframe_months,
            "milestones": latest_roadmap.milestones,
        }
        if latest_roadmap
        else None,
        "saved_opportunities": [
            {
                "id": o.id,
                "opportunity_id": o.opportunity_id,
                "title": o.title,
                "category": o.category,
                "platform": o.platform,
                "url": o.url,
            }
            for o in saved_opportunities
        ],
        "recent_chats": [
            {
                "id": c.id,
                "title": c.title,
                "updated_at": c.updated_at,
                "last_message": c.messages[-1].content[:90] if c.messages else "",
            }
            for c in recent_chats
        ],
    }


@router.post("/skills")
def upsert_skill(
    payload: SkillUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(SkillProgress)
        .filter(
            SkillProgress.user_id == current_user.id,
            SkillProgress.skill_name.ilike(payload.skill_name.strip()),
        )
        .first()
    )
    if existing:
        existing.proficiency = payload.proficiency
        existing.target_proficiency = payload.target_proficiency
        existing.category = payload.category
        db.commit()
        db.refresh(existing)
        return existing

    skill = SkillProgress(
        user_id=current_user.id,
        skill_name=payload.skill_name.strip(),
        category=payload.category,
        proficiency=payload.proficiency,
        target_proficiency=payload.target_proficiency,
    )
    db.add(skill)
    db.commit()
    db.refresh(skill)
    return skill


@router.delete("/skills/{skill_id}")
def delete_skill(skill_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    skill = (
        db.query(SkillProgress)
        .filter(SkillProgress.id == skill_id, SkillProgress.user_id == current_user.id)
        .first()
    )
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found.")
    db.delete(skill)
    db.commit()
    return {"message": "Skill deleted."}
