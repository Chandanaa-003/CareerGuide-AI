from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, PlacementProgress
from app.schemas import MockInterviewRequest, ResumeReviewRequest
from app.auth import get_current_user
from app.services.ai_service import evaluate_mock_interview, analyze_resume

router = APIRouter(prefix="/api/placement", tags=["Placement Preparation"])

TECHNICAL_QA = [
    {
        "topic": "Data Structures",
        "question": "When would you choose a Hash Map over a Binary Search Tree?",
        "key_points": [
            "Hash Maps give O(1) average lookup/insert/delete, ideal when ordering is not required.",
            "BSTs (like TreeMap/AVL) give O(log n) operations while keeping keys sorted for range queries.",
        ],
    },
    {
        "topic": "Backend & APIs",
        "question": "What is the difference between Authentication and Authorization, and how does JWT help?",
        "key_points": [
            "Authentication verifies identity (who you are); Authorization checks permissions (what you can access).",
            "JWT carries signed claims so stateless APIs can verify identity on each request without DB session lookup.",
        ],
    },
    {
        "topic": "Databases",
        "question": "What is database indexing, and what is the trade-off of adding too many indexes?",
        "key_points": [
            "Indexes speed up SELECT queries using structures like B-Trees.",
            "Too many indexes slow down INSERT/UPDATE/DELETE operations and consume extra disk/memory.",
        ],
    },
    {
        "topic": "System Basics",
        "question": "What happens when you type a URL in a browser and press Enter?",
        "key_points": [
            "DNS resolution -> TCP handshake -> TLS handshake (for HTTPS) -> HTTP request -> Server response -> Browser rendering.",
        ],
    },
]

HR_QA = [
    {
        "question": "Tell me about yourself.",
        "tip": "Use Present-Past-Future: your current degree/skills, 1–2 key projects or internships, and why you're excited about this role.",
    },
    {
        "question": "Describe a challenge you faced in a project and how you resolved it.",
        "tip": "Use the STAR method (Situation, Task, Action, Result). Focus 70% on the specific actions you took.",
    },
    {
        "question": "Why should we hire you as a fresher?",
        "tip": "Highlight fast learning ability, hands-on project proof, teamwork, and genuine interest in the company's domain.",
    },
    {
        "question": "Where do you see yourself in 2–3 years?",
        "tip": "Show commitment to growing technical depth, contributing to team impact, and mentoring juniors over time.",
    },
]

APTITUDE_TOPICS = [
    {"title": "Percentages, Profit & Loss, Ratios", "focus": "Core speed math for screening tests", "resource": "IndiaBIX / GeeksforGeeks"},
    {"title": "Permutations, Combinations & Probability", "focus": "Frequently tested in product & service company rounds", "resource": "Khan Academy / GfG"},
    {"title": "Time, Speed, Distance & Work", "focus": "Classic quantitative reasoning", "resource": "IndiaBIX"},
    {"title": "Logical Syllogisms & Data Interpretation", "focus": "Analytical accuracy under time limits", "resource": "Testbook / GfG"},
]


@router.get("/overview")
def get_placement_overview(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = db.query(PlacementProgress).filter(PlacementProgress.user_id == current_user.id).all()
    total = len(items)
    completed = sum(1 for i in items if i.completed)
    return {
        "checklist": [
            {
                "id": i.id,
                "topic_id": i.topic_id,
                "category": i.category,
                "title": i.title,
                "completed": i.completed,
            }
            for i in items
        ],
        "stats": {
            "total": total,
            "completed": completed,
            "percentage": round((completed / total) * 100) if total else 0,
        },
        "technical_qa": TECHNICAL_QA,
        "hr_qa": HR_QA,
        "aptitude_topics": APTITUDE_TOPICS,
    }


@router.patch("/checklist/{item_id}")
def toggle_checklist_item(item_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = (
        db.query(PlacementProgress)
        .filter(PlacementProgress.id == item_id, PlacementProgress.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Checklist item not found.")
    item.completed = not item.completed
    db.commit()
    db.refresh(item)
    return {"id": item.id, "completed": item.completed}


@router.post("/mock-interview")
def mock_interview(payload: MockInterviewRequest, current_user: User = Depends(get_current_user)):
    return evaluate_mock_interview(payload.role, payload.interview_type, payload.question, payload.user_answer)


@router.post("/resume-review")
def resume_review(payload: ResumeReviewRequest, current_user: User = Depends(get_current_user)):
    return analyze_resume(payload.target_role, payload.resume_text)
