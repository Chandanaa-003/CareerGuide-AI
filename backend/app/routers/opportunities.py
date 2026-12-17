from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, SavedOpportunity
from app.schemas import SaveOpportunityRequest
from app.auth import get_current_user

router = APIRouter(prefix="/api/opportunities", tags=["Career Opportunities"])

# Verified, trusted platforms & recurring programs (no fabricated job listings)
VERIFIED_OPPORTUNITIES = [
    {
        "opportunity_id": "linkedin-jobs",
        "title": "LinkedIn Jobs & Internships",
        "category": "Job & Internship Portal",
        "platform": "LinkedIn",
        "url": "https://www.linkedin.com/jobs/",
        "description": "Search verified entry-level roles, internships, and company career pages worldwide.",
        "tags": ["Internships", "Full-Time", "Networking"],
    },
    {
        "opportunity_id": "internshala-portal",
        "title": "Internshala Student Internships",
        "category": "Job & Internship Portal",
        "platform": "Internshala",
        "url": "https://internshala.com/internships/",
        "description": "Dedicated portal for college students and freshers looking for paid internships and fresher jobs.",
        "tags": ["Students", "Freshers", "Remote & Onsite"],
    },
    {
        "opportunity_id": "wellfound-startups",
        "title": "Wellfound (AngelList Talent)",
        "category": "Job & Internship Portal",
        "platform": "Wellfound",
        "url": "https://wellfound.com/jobs",
        "description": "Discover startup engineering, AI, and product roles with transparent role details.",
        "tags": ["Startups", "Tech", "Remote"],
    },
    {
        "opportunity_id": "unstop-competitions",
        "title": "Unstop Hackathons & Hiring Challenges",
        "category": "Hackathon",
        "platform": "Unstop",
        "url": "https://unstop.com/hackathons",
        "description": "Participate in national and corporate hackathons, coding competitions, and campus hiring challenges.",
        "tags": ["Hackathons", "Hiring", "Competitions"],
    },
    {
        "opportunity_id": "gsoc-open-source",
        "title": "Google Summer of Code (GSoC)",
        "category": "Internship / Open Source",
        "platform": "Google Open Source",
        "url": "https://summerofcode.withgoogle.com/",
        "description": "Global online program bringing student and beginner contributors into open source organizations.",
        "tags": ["Open Source", "Stipend", "Global"],
    },
    {
        "opportunity_id": "mlh-fellowship",
        "title": "MLH Fellowship & Hackathons",
        "category": "Hackathon",
        "platform": "Major League Hacking",
        "url": "https://mlh.io/seasons/2026/events",
        "description": "Student-friendly weekend hackathons and remote software engineering fellowship tracks.",
        "tags": ["Hackathons", "Fellowship", "Students"],
    },
    {
        "opportunity_id": "freecodecamp-certs",
        "title": "freeCodeCamp Verified Certifications",
        "category": "Certification",
        "platform": "freeCodeCamp",
        "url": "https://www.freecodecamp.org/learn",
        "description": "100% free project-based certifications in Web Dev, Python, JavaScript, and Data Analysis.",
        "tags": ["Free", "Web Dev", "Python"],
    },
    {
        "opportunity_id": "nptel-swayam",
        "title": "NPTEL / SWAYAM University Courses",
        "category": "Certification",
        "platform": "IITs & Govt of India",
        "url": "https://nptel.ac.in/",
        "description": "Free university-level engineering, CS, and management courses taught by IIT/IISc faculty.",
        "tags": ["Free", "Core CS", "Government"],
    },
    {
        "opportunity_id": "kaggle-competitions",
        "title": "Kaggle Data Science & AI Competitions",
        "category": "Hackathon",
        "platform": "Kaggle",
        "url": "https://www.kaggle.com/competitions",
        "description": "Practice real-world ML datasets, notebooks, and free micro-courses in AI & Python.",
        "tags": ["AI / ML", "Data Science", "Free"],
    },
    {
        "opportunity_id": "ncs-govt-portal",
        "title": "National Career Service (Govt. Portal)",
        "category": "Government & Public Sector",
        "platform": "Ministry of Labour & Employment",
        "url": "https://www.ncs.gov.in/",
        "description": "Official government career portal for verified public-sector, apprenticeship, and skill-development listings.",
        "tags": ["Government", "Verified", "Apprenticeships"],
    },
]


@router.get("")
def list_opportunities(
    category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    saved_ids = {
        s.opportunity_id
        for s in db.query(SavedOpportunity).filter(SavedOpportunity.user_id == current_user.id).all()
    }
    items = VERIFIED_OPPORTUNITIES
    if category and category != "All":
        items = [o for o in items if o["category"].lower() == category.lower()]
    if search:
        q = search.lower()
        items = [
            o
            for o in items
            if q in o["title"].lower() or q in o["description"].lower() or q in o["platform"].lower()
        ]
    return [{**o, "is_saved": o["opportunity_id"] in saved_ids} for o in items]


@router.get("/saved")
def get_saved_opportunities(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    saved = (
        db.query(SavedOpportunity)
        .filter(SavedOpportunity.user_id == current_user.id)
        .order_by(SavedOpportunity.saved_at.desc())
        .all()
    )
    return saved


@router.post("/save")
def save_opportunity(
    payload: SaveOpportunityRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(SavedOpportunity)
        .filter(
            SavedOpportunity.user_id == current_user.id,
            SavedOpportunity.opportunity_id == payload.opportunity_id,
        )
        .first()
    )
    if existing:
        return {"message": "Already saved.", "item": existing}

    item = SavedOpportunity(
        user_id=current_user.id,
        opportunity_id=payload.opportunity_id,
        title=payload.title,
        category=payload.category,
        platform=payload.platform,
        url=payload.url,
        description=payload.description,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"message": "Opportunity saved.", "item": item}


@router.delete("/saved/{opportunity_id}")
def remove_saved_opportunity(
    opportunity_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(SavedOpportunity)
        .filter(
            SavedOpportunity.user_id == current_user.id,
            SavedOpportunity.opportunity_id == opportunity_id,
        )
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Saved opportunity not found.")
    db.delete(item)
    db.commit()
    return {"message": "Removed from saved opportunities."}
