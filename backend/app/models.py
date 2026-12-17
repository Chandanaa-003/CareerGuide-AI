from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean, Float, JSON
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    education_level = Column(String(120), default="Undergraduate (B.Tech / B.Sc)")
    field_of_study = Column(String(120), default="Computer Science")
    target_role = Column(String(120), default="Full Stack Developer")
    bio = Column(Text, default="")
    skills = Column(JSON, default=list)
    interests = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    chat_sessions = relationship("ChatSession", back_populates="user", cascade="all, delete-orphan")
    assessments = relationship("CareerAssessment", back_populates="user", cascade="all, delete-orphan")
    roadmaps = relationship("LearningRoadmap", back_populates="user", cascade="all, delete-orphan")
    skill_progress = relationship("SkillProgress", back_populates="user", cascade="all, delete-orphan")
    saved_opportunities = relationship("SavedOpportunity", back_populates="user", cascade="all, delete-orphan")
    placement_items = relationship("PlacementProgress", back_populates="user", cascade="all, delete-orphan")


class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), default="Career Guidance Session")
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="chat_sessions")
    messages = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan", order_by="ChatMessage.created_at")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("chat_sessions.id"), nullable=False)
    role = Column(String(20), nullable=False)  # "user" or "assistant"
    content = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    session = relationship("ChatSession", back_populates="messages")


class CareerAssessment(Base):
    __tablename__ = "career_assessments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    education = Column(String(255), nullable=False)
    interests = Column(JSON, default=list)
    strengths = Column(JSON, default=list)
    skills = Column(JSON, default=list)
    work_preference = Column(String(120), default="Hybrid / Collaborative")
    career_goal = Column(String(255), default="")
    recommendations = Column(JSON, default=list)  # list of {title, score, domain, explanation, required_skills, roles}
    summary = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    user = relationship("User", back_populates="assessments")


class LearningRoadmap(Base):
    __tablename__ = "learning_roadmaps"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    target_role = Column(String(255), nullable=False)
    current_level = Column(String(80), default="Beginner")
    timeframe_months = Column(Integer, default=6)
    overview = Column(Text, default="")
    languages_and_tools = Column(JSON, default=list)
    certifications = Column(JSON, default=list)
    projects = Column(JSON, default=list)
    free_resources = Column(JSON, default=list)
    milestones = Column(JSON, default=list)  # [{id, phase, title, duration, topics, completed}]
    created_at = Column(DateTime(timezone=True), default=utcnow)

    user = relationship("User", back_populates="roadmaps")


class SkillProgress(Base):
    __tablename__ = "skill_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    skill_name = Column(String(120), nullable=False)
    category = Column(String(80), default="Technical")
    proficiency = Column(Integer, default=30)  # 0-100
    target_proficiency = Column(Integer, default=85)

    user = relationship("User", back_populates="skill_progress")


class SavedOpportunity(Base):
    __tablename__ = "saved_opportunities"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    opportunity_id = Column(String(120), nullable=False)
    title = Column(String(255), nullable=False)
    category = Column(String(80), nullable=False)  # Internship Portal, Hackathon, Certification, Job Board
    platform = Column(String(120), nullable=False)
    url = Column(String(500), nullable=False)
    description = Column(Text, default="")
    saved_at = Column(DateTime(timezone=True), default=utcnow)

    user = relationship("User", back_populates="saved_opportunities")


class PlacementProgress(Base):
    __tablename__ = "placement_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    topic_id = Column(String(120), nullable=False)
    category = Column(String(80), nullable=False)  # DSA, Aptitude, Core CS, HR
    title = Column(String(255), nullable=False)
    completed = Column(Boolean, default=False)

    user = relationship("User", back_populates="placement_items")
