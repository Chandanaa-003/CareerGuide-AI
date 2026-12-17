from sqlalchemy.orm import Session
from app.models import (
    User,
    SkillProgress,
    CareerAssessment,
    LearningRoadmap,
    SavedOpportunity,
    PlacementProgress,
    ChatSession,
    ChatMessage,
)
from app.auth import hash_password


DEFAULT_SKILLS = [
    ("Python", "Programming", 72, 90),
    ("TypeScript / React", "Frontend", 65, 85),
    ("Data Structures & Algorithms", "Problem Solving", 58, 85),
    ("SQL & Databases", "Backend", 60, 80),
    ("System Design Basics", "Architecture", 40, 75),
    ("Communication & HR Prep", "Soft Skills", 75, 90),
]

DEFAULT_PLACEMENT_TOPICS = [
    ("dsa-arrays", "DSA", "Arrays, Two Pointers & Sliding Window", True),
    ("dsa-strings", "DSA", "Strings & Hashing", True),
    ("dsa-linkedlist", "DSA", "Linked Lists, Stacks & Queues", False),
    ("dsa-trees", "DSA", "Trees, BST & Heaps", False),
    ("dsa-graphs", "DSA", "Graphs (BFS, DFS, Shortest Path)", False),
    ("dsa-dp", "DSA", "Recursion & Dynamic Programming Basics", False),
    ("cs-oops", "Core CS", "Object-Oriented Programming (OOPs)", True),
    ("cs-dbms", "Core CS", "DBMS, Normalization & SQL Joins", False),
    ("cs-os", "Core CS", "Operating Systems & Concurrency", False),
    ("cs-cn", "Core CS", "Computer Networks & HTTP/REST", False),
    ("apt-quant", "Aptitude", "Quantitative Aptitude & Probability", True),
    ("apt-logic", "Aptitude", "Logical Reasoning & Puzzles", False),
    ("hr-intro", "HR", "Tell Me About Yourself & Career Goals", True),
    ("hr-star", "HR", "STAR Method Behavioral Stories", False),
]


def initialize_user_defaults(db: Session, user: User):
    if not db.query(SkillProgress).filter(SkillProgress.user_id == user.id).first():
        for name, cat, prof, target in DEFAULT_SKILLS:
            db.add(
                SkillProgress(
                    user_id=user.id,
                    skill_name=name,
                    category=cat,
                    proficiency=prof,
                    target_proficiency=target,
                )
            )
    if not db.query(PlacementProgress).filter(PlacementProgress.user_id == user.id).first():
        for topic_id, cat, title, completed in DEFAULT_PLACEMENT_TOPICS:
            db.add(
                PlacementProgress(
                    user_id=user.id,
                    topic_id=topic_id,
                    category=cat,
                    title=title,
                    completed=completed,
                )
            )
    db.commit()


def seed_demo_data(db: Session):
    demo_email = "demo@careerguide.ai"
    existing = db.query(User).filter(User.email == demo_email).first()
    if existing:
        return

    demo_user = User(
        email=demo_email,
        full_name="Aarav Sharma",
        hashed_password=hash_password("Demo@123"),
        education_level="Final Year B.Tech",
        field_of_study="Computer Science & Engineering",
        target_role="Full Stack Developer",
        bio="Final-year CS student passionate about building web applications, learning AI integration, and preparing for software engineering placements.",
        skills=["Python", "React", "TypeScript", "SQL", "Git"],
        interests=["Web Development", "Applied AI", "Product Engineering", "Open Source"],
    )
    db.add(demo_user)
    db.commit()
    db.refresh(demo_user)

    initialize_user_defaults(db, demo_user)

    # Sample Assessment
    assessment = CareerAssessment(
        user_id=demo_user.id,
        education="Final Year B.Tech (Computer Science)",
        interests=["Web Development", "Applied AI", "Problem Solving"],
        strengths=["Analytical Thinking", "Fast Learner", "Team Collaboration"],
        skills=["Python", "React", "TypeScript", "SQL", "Git"],
        work_preference="Hybrid / Product-focused",
        career_goal="Land a software engineering role building impactful web and AI products",
        summary="Your strong foundation in Python, React, and analytical problem-solving aligns closely with Full Stack and Applied AI Engineering roles.",
        recommendations=[
            {
                "title": "Full Stack Developer",
                "domain": "Software Engineering",
                "score": 92,
                "explanation": "Strong alignment with your React, TypeScript, and Python/SQL background.",
                "required_skills": ["TypeScript", "React", "FastAPI / Node.js", "PostgreSQL", "System Design"],
                "roles": ["Software Engineer I", "Full Stack Developer", "Product Engineer"],
            },
            {
                "title": "AI Application Engineer",
                "domain": "AI & Data Science",
                "score": 86,
                "explanation": "Combines your Python skills with growing interest in Applied AI and APIs.",
                "required_skills": ["Python", "Gemini / LLM APIs", "RAG & Vector DBs", "FastAPI", "Evaluation"],
                "roles": ["Junior AI Engineer", "Associate ML Engineer", "AI Product Intern"],
            },
            {
                "title": "Backend Engineer",
                "domain": "Software Engineering",
                "score": 82,
                "explanation": "Great fit for structured API design, databases, and scalable services.",
                "required_skills": ["Python / Go / Java", "SQL", "Redis", "Docker", "REST & GraphQL"],
                "roles": ["Backend Developer", "API Engineer", "Platform Associate"],
            },
        ],
    )
    db.add(assessment)

    # Sample Learning Roadmap
    roadmap = LearningRoadmap(
        user_id=demo_user.id,
        target_role="Full Stack Developer",
        current_level="Intermediate",
        timeframe_months=6,
        overview="A 6-month structured plan to strengthen DSA, master full-stack architecture, and become placement-ready.",
        languages_and_tools=["TypeScript", "React", "Python", "FastAPI", "PostgreSQL", "Docker", "Git"],
        certifications=[
            {"name": "Full Stack Open", "provider": "University of Helsinki", "cost": "Free"},
            {"name": "Algorithms & Data Structures", "provider": "freeCodeCamp", "cost": "Free"},
        ],
        projects=[
            {"title": "CareerGuide AI Portfolio App", "difficulty": "Intermediate", "description": "Full-stack React + FastAPI app with JWT auth and Gemini API."},
            {"title": "Real-time Collaborative Board", "difficulty": "Advanced", "description": "WebSocket-powered kanban board with PostgreSQL."},
        ],
        free_resources=[
            {"title": "Full Stack Open", "platform": "University of Helsinki", "url": "https://fullstackopen.com/en/"},
            {"title": "NeetCode 150", "platform": "NeetCode", "url": "https://neetcode.io/"},
            {"title": "FastAPI Official Docs", "platform": "FastAPI", "url": "https://fastapi.tiangolo.com/"},
        ],
        milestones=[
            {
                "id": "m1",
                "phase": "Month 1–2",
                "title": "TypeScript, React & State Management",
                "duration": "8 weeks",
                "topics": ["TypeScript generics", "React hooks & context", "Tailwind CSS", "Responsive UI"],
                "completed": True,
            },
            {
                "id": "m2",
                "phase": "Month 3–4",
                "title": "FastAPI, Databases & Authentication",
                "duration": "8 weeks",
                "topics": ["REST API best practices", "SQLAlchemy & migrations", "JWT Auth", "Pytest API testing"],
                "completed": False,
            },
            {
                "id": "m3",
                "phase": "Month 5",
                "title": "DSA & Core CS Revision",
                "duration": "4 weeks",
                "topics": ["Trees & Graphs", "DBMS & OS", "System design basics"],
                "completed": False,
            },
            {
                "id": "m4",
                "phase": "Month 6",
                "title": "Mock Interviews & Verified Applications",
                "duration": "4 weeks",
                "topics": ["4 mock interviews", "ATS resume polish", "Apply on trusted portals"],
                "completed": False,
            },
        ],
    )
    db.add(roadmap)

    # Sample Saved Opportunity
    db.add(
        SavedOpportunity(
            user_id=demo_user.id,
            opportunity_id="gsoc-open-source",
            title="Google Summer of Code (GSoC)",
            category="Internship / Open Source",
            platform="Google Open Source",
            url="https://summerofcode.withgoogle.com/",
            description="Global online program focused on bringing new contributors into open source software development.",
        )
    )

    # Sample Chat Session
    session = ChatSession(user_id=demo_user.id, title="6-Month Placement Plan Discussion")
    db.add(session)
    db.commit()
    db.refresh(session)

    db.add(
        ChatMessage(
            session_id=session.id,
            role="user",
            content="Hi! I am a final year CS student. How should I balance DSA and full-stack projects over the next 6 months?",
        )
    )
    db.add(
        ChatMessage(
            session_id=session.id,
            role="assistant",
            content=(
                "Hi Aarav! Balancing **DSA** and **Full-Stack Projects** is one of the smartest things you can do in your final year.\n\n"
                "**Recommended Weekly Split (Practical Suggestion):**\n"
                "- **60% DSA & Core CS:** Solve 2–3 curated problems daily (Arrays, Trees, Graphs) and revise OS/DBMS.\n"
                "- **40% Projects:** Spend weekends building and deploying 1–2 high-quality projects rather than 5 unfinished tutorials.\n\n"
                "Since you already know React and Python, building a full-stack project with clean authentication and database design will give you great talking points in interviews.\n\n"
                "Which DSA topic currently feels most challenging for you?"
            ),
        )
    )
    db.commit()
