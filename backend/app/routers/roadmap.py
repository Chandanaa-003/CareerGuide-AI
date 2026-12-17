from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

from app.database import get_db
from app.models import User, LearningRoadmap
from app.schemas import RoadmapRequest, RoadmapOut
from app.auth import get_current_user
from app.services.ai_service import generate_roadmap

router = APIRouter(prefix="/api/roadmap", tags=["Learning Roadmap"])


@router.post("/generate", response_model=RoadmapOut)
def create_roadmap(
    payload: RoadmapRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    data = generate_roadmap(payload.target_role, payload.current_level, payload.timeframe_months)
    roadmap = LearningRoadmap(
        user_id=current_user.id,
        target_role=payload.target_role,
        current_level=payload.current_level,
        timeframe_months=payload.timeframe_months,
        overview=data.get("overview", ""),
        languages_and_tools=data.get("languages_and_tools", []),
        certifications=data.get("certifications", []),
        projects=data.get("projects", []),
        free_resources=data.get("free_resources", []),
        milestones=data.get("milestones", []),
    )
    db.add(roadmap)
    db.commit()
    db.refresh(roadmap)
    return RoadmapOut.model_validate(roadmap)


@router.get("/list", response_model=List[RoadmapOut])
def list_roadmaps(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.user_id == current_user.id)
        .order_by(LearningRoadmap.created_at.desc())
        .all()
    )
    return [RoadmapOut.model_validate(i) for i in items]


@router.patch("/{roadmap_id}/milestones/{milestone_id}", response_model=RoadmapOut)
def toggle_milestone(
    roadmap_id: int,
    milestone_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    roadmap = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.id == roadmap_id, LearningRoadmap.user_id == current_user.id)
        .first()
    )
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found.")

    updated = []
    found = False
    for m in roadmap.milestones or []:
        if m.get("id") == milestone_id:
            m = {**m, "completed": not bool(m.get("completed", False))}
            found = True
        updated.append(m)

    if not found:
        raise HTTPException(status_code=404, detail="Milestone not found.")

    roadmap.milestones = updated
    flag_modified(roadmap, "milestones")
    db.commit()
    db.refresh(roadmap)
    return RoadmapOut.model_validate(roadmap)
