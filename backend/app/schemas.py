from datetime import datetime
from typing import List, Optional, Any
from pydantic import BaseModel, EmailStr, Field


# Auth & User
class UserRegister(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=120)
    password: str = Field(..., min_length=6, max_length=128)
    education_level: Optional[str] = "Undergraduate (B.Tech / B.Sc)"
    field_of_study: Optional[str] = "Computer Science"
    target_role: Optional[str] = "Full Stack Developer"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    education_level: Optional[str] = None
    field_of_study: Optional[str] = None
    target_role: Optional[str] = None
    bio: Optional[str] = None
    skills: Optional[List[str]] = None
    interests: Optional[List[str]] = None


class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    education_level: str
    field_of_study: str
    target_role: str
    bio: str
    skills: List[str]
    interests: List[str]
    created_at: datetime

    class Config:
        from_attributes = True


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# Chat
class ChatMessageRequest(BaseModel):
    session_id: Optional[int] = None
    message: str = Field(..., min_length=1, max_length=4000)


class ChatMessageOut(BaseModel):
    id: int
    session_id: int
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


class ChatSessionOut(BaseModel):
    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    messages: List[ChatMessageOut] = []

    class Config:
        from_attributes = True


class ChatSessionSummary(BaseModel):
    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    last_message: Optional[str] = None

    class Config:
        from_attributes = True


# Assessment
class AssessmentRequest(BaseModel):
    education: str
    interests: List[str]
    strengths: List[str]
    skills: List[str]
    work_preference: str = "Hybrid / Collaborative"
    career_goal: str = ""


class AssessmentOut(BaseModel):
    id: int
    education: str
    interests: List[str]
    strengths: List[str]
    skills: List[str]
    work_preference: str
    career_goal: str
    recommendations: List[Any]
    summary: str
    created_at: datetime

    class Config:
        from_attributes = True


# Roadmap
class RoadmapRequest(BaseModel):
    target_role: str
    current_level: str = "Beginner"
    timeframe_months: int = Field(default=6, ge=1, le=24)


class RoadmapOut(BaseModel):
    id: int
    target_role: str
    current_level: str
    timeframe_months: int
    overview: str
    languages_and_tools: List[str]
    certifications: List[Any]
    projects: List[Any]
    free_resources: List[Any]
    milestones: List[Any]
    created_at: datetime

    class Config:
        from_attributes = True


# Placement
class MockInterviewRequest(BaseModel):
    role: str = "Software Engineer"
    interview_type: str = "Technical"  # Technical, HR, System Design
    question: Optional[str] = None
    user_answer: Optional[str] = None


class ResumeReviewRequest(BaseModel):
    target_role: str
    resume_text: str = Field(..., min_length=30, max_length=12000)


# Opportunities
class SaveOpportunityRequest(BaseModel):
    opportunity_id: str
    title: str
    category: str
    platform: str
    url: str
    description: str = ""


# Skills
class SkillUpdateRequest(BaseModel):
    skill_name: str
    category: str = "Technical"
    proficiency: int = Field(..., ge=0, le=100)
    target_proficiency: int = Field(default=85, ge=0, le=100)
