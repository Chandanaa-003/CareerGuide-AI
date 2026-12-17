import json
import re
from typing import List, Dict, Any, Optional
from google import genai
from google.genai import types
from app.config import settings

SYSTEM_PROMPT = """You are CareerGuide AI, a warm, experienced, and realistic professional career counsellor for students and fresh graduates.

Your core principles:
1. Communicate in simple, friendly, encouraging English.
2. Give practical, personalized advice tailored to the student's education, skills, interests, and goals.
3. Ask thoughtful follow-up questions when the user's background or goal is unclear.
4. Always explain WHY a career path, skill, or resource is recommended.
5. Avoid unrealistic salary promises or hype. Mention that compensation varies widely by location, company, and skill depth.
6. Clearly distinguish verified facts (e.g., standard curriculum, official exam structures, official documentation/platforms) from general career suggestions.
7. Never pretend to guarantee employment or placement.
8. Cover technology, engineering, business, government exams/jobs, and higher education accurately.
9. Format responses cleanly with short paragraphs, bullet points, and bold headings where helpful."""


def _is_gemini_configured() -> bool:
    key = (settings.GEMINI_API_KEY or "").strip()
    return bool(key) and key != "your_gemini_api_key_here"


def _get_client() -> Optional[genai.Client]:
    if not _is_gemini_configured():
        return None
    return genai.Client(api_key=settings.GEMINI_API_KEY.strip())


def _extract_json(text: str) -> Optional[Any]:
    try:
        return json.loads(text)
    except Exception:
        pass
    match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if match:
        try:
            return json.loads(match.group(1).strip())
        except Exception:
            pass
    return None


def generate_chat_reply(
    user_profile: Dict[str, Any],
    history: List[Dict[str, str]],
    user_message: str,
) -> str:
    client = _get_client()
    profile_context = (
        f"Student Profile: Name={user_profile.get('full_name')}, "
        f"Education={user_profile.get('education_level')}, "
        f"Field={user_profile.get('field_of_study')}, "
        f"Target Role={user_profile.get('target_role')}, "
        f"Skills={', '.join(user_profile.get('skills') or []) or 'Not listed'}, "
        f"Interests={', '.join(user_profile.get('interests') or []) or 'Not listed'}."
    )

    if client:
        try:
            contents = []
            for msg in history[-12:]:
                role = "user" if msg["role"] == "user" else "model"
                contents.append(types.Content(role=role, parts=[types.Part.from_text(text=msg["content"])]))
            contents.append(types.Content(role="user", parts=[types.Part.from_text(text=user_message)]))

            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=f"{SYSTEM_PROMPT}\n\n{profile_context}",
                    temperature=0.7,
                ),
            )
            if response and response.text:
                return response.text.strip()
        except Exception:
            pass

    return _fallback_chat_reply(user_profile, user_message)


def _fallback_chat_reply(user_profile: Dict[str, Any], message: str) -> str:
    q = message.lower()
    name = (user_profile.get("full_name") or "there").split()[0]
    skills = user_profile.get("skills") or []
    target = user_profile.get("target_role") or "Software / Tech"

    if "full stack" in q:
        return (
            f"Hi {name}! Becoming a **Full Stack Developer** is a great choice if you enjoy building complete products from the user interface down to the database.\n\n"
            "**Why this path works well:**\n"
            "- High demand across startups and product companies for engineers who understand both frontend and backend.\n"
            "- You can start building visible portfolio projects within your first few weeks.\n\n"
            "**Recommended Step-by-Step Path (General Suggestion):**\n"
            "1. **Frontend Foundations:** HTML5, CSS3, modern JavaScript (ES6+), TypeScript, and React.\n"
            "2. **Backend & APIs:** Python (FastAPI/Django) or Node.js (Express/NestJS), REST APIs, and JWT authentication.\n"
            "3. **Databases & Deployment:** PostgreSQL or SQLite, Git/GitHub, Docker basics, and deploying on Render/Vercel.\n"
            "4. **Portfolio Projects:** Build 2–3 real-world apps (e.g., an e-commerce store, a task manager with auth, or an AI-powered tool).\n\n"
            "**Note:** Avoid rushing through frameworks—strong JavaScript/Python fundamentals matter most in interviews.\n\n"
            "To tailor this for you: are you currently more comfortable with **Python** or **JavaScript**, and how many hours per week can you dedicate?"
        )

    if "ai engineer" in q or "artificial intelligence" in q or "machine learning" in q:
        return (
            f"Great question, {name}! Let's break down what it takes to become an **AI Engineer**.\n\n"
            "**Core Skills (Verified Industry Expectations):**\n"
            "- **Programming:** Strong Python, clean modular code, and Git.\n"
            "- **Math & ML Basics:** Linear algebra, probability, statistics, scikit-learn, and PyTorch or TensorFlow.\n"
            "- **Modern Applied AI:** Prompt engineering, LLM APIs (Gemini/OpenAI), Retrieval-Augmented Generation (RAG), vector databases, and evaluation.\n"
            "- **Backend Integration:** FastAPI/REST APIs so your models actually run inside real applications.\n\n"
            "**Practical Suggestion:** If you are a fresh graduate, focusing on **Applied AI + Backend Engineering** is often more accessible for entry-level roles than pure ML research.\n\n"
            "Have you already worked with Python or built any small ML/LLM projects yet?"
        )

    if "6-month" in q or "placement" in q:
        return (
            f"Here is a realistic **6-Month Placement Preparation Plan** tailored for a {user_profile.get('education_level', 'student')} aiming for **{target}**:\n\n"
            "- **Months 1–2 (Foundations & DSA):** Pick one language (Python, Java, or C++). Cover Arrays, Strings, Hashing, Linked Lists, Stacks/Queues, and Recursion. Solve 2–3 problems daily.\n"
            "- **Months 3–4 (Intermediate DSA + Core CS + 1 Strong Project):** Trees, Graphs, Dynamic Programming basics, plus OS, DBMS, Computer Networks, and OOPs. Build one full-stack or domain project you can explain deeply.\n"
            "- **Month 5 (Aptitude, Resume & System Basics):** Practice quantitative aptitude & logical reasoning, refine a 1-page ATS-friendly resume, and practice explaining your projects.\n"
            "- **Month 6 (Mock Interviews & Applications):** Do timed coding tests, 4–6 mock technical & HR interviews, and apply consistently through verified campus and off-campus portals.\n\n"
            "*Disclaimer: Consistent preparation strongly improves your readiness, though hiring outcomes also depend on market timing and company requirements.*\n\n"
            "Which area feels weakest right now—**DSA**, **Core CS subjects**, or **Projects**?"
        )

    if "internship" in q:
        return (
            f"Finding your first internship takes targeted effort, {name}. Here is a practical approach using **verified platforms** (never rely on unverified WhatsApp/Telegram job forwards):\n\n"
            "**Trusted Platforms to Check:**\n"
            "- **LinkedIn Jobs** & **Wellfound** (great for tech startups)\n"
            "- **Internshala** (widely used for student internships in India)\n"
            "- **Unstop** (hackathons + hiring challenges)\n"
            "- **Google Summer of Code (GSoC)** & **MLH Fellowship** (open-source programs)\n\n"
            "**Actionable Tips:**\n"
            "1. Keep 2 deployed projects with clean READMEs on GitHub.\n"
            "2. Tailor your resume to each role's required skills.\n"
            "3. Participate in 1–2 hackathons—many companies shortlist interns directly from them.\n\n"
            "You can also explore the **Career Opportunities** page in the sidebar to bookmark these trusted portals. What kind of internship role are you targeting?"
        )

    if "interview" in q:
        return (
            f"Let's sharpen your **Technical Interview** readiness, {name}!\n\n"
            "**What interviewers typically evaluate:**\n"
            "1. **Problem Solving (DSA):** Can you think aloud, start with a brute-force approach, and optimize time/space complexity?\n"
            "2. **Project Depth:** Why did you choose your tech stack, what challenges did you face, and how did you solve them?\n"
            "3. **CS Fundamentals:** OOPs, SQL queries/joins, HTTP/REST basics, and OS concepts.\n\n"
            "**Tip:** Try our **Placement Prep → Mock Interview Simulator** tab to practice answering real questions and get instant feedback!\n\n"
            "Would you like me to ask you a sample technical question right now for your target role (**" + target + "**)?"
        )

    if "which career" in q or "best for my skills" in q:
        skill_str = ", ".join(skills) if skills else "your current foundation"
        return (
            f"Based on your profile ({user_profile.get('field_of_study', 'your field')} and {skill_str}), here are three realistic directions to consider:\n\n"
            "1. **Full Stack Software Engineer** — Best if you enjoy building end-to-end web apps and seeing immediate visual + backend results.\n"
            "2. **AI / Data Engineer** — Best if you like Python, working with data/APIs, and building intelligent automation.\n"
            "3. **Product / Business Analyst** — Best if you enjoy combining technical understanding with user needs, metrics, and communication.\n\n"
            "To give you a personalized compatibility score and detailed breakdown, try the **Career Assessment** tool in the sidebar—or tell me what subjects or tasks you enjoy most!"
        )

    return (
        f"Thanks for sharing that, {name}! As your career mentor, I'd love to help you plan your next step toward **{target}**.\n\n"
        "**Here is how we can approach this:**\n"
        "- **Clarify your goal:** Focus on one primary role for the next 3–6 months so your learning stays structured.\n"
        "- **Build proof of skill:** Pair theory with 1–2 practical projects you can demonstrate.\n"
        "- **Prepare steadily:** Combine core skills, interview practice, and verified applications.\n\n"
        "Could you share a bit more about your current year/graduation status and the top 2–3 skills you already feel comfortable with?"
    )


def generate_assessment(data: Dict[str, Any]) -> Dict[str, Any]:
    client = _get_client()
    if client:
        prompt = f"""Analyze this student's profile and return ONLY valid JSON (no markdown outside JSON) with keys:
- "summary": string (2-3 friendly sentences explaining their overall profile)
- "recommendations": array of 4 objects, each with:
  - "title": string (career path name)
  - "domain": string (e.g., "Software Engineering", "AI & Data", "Product & Business", "Cloud & DevOps", "Government / Higher Ed")
  - "score": integer (60 to 96, realistic compatibility percentage)
  - "explanation": string (why this fits their interests, strengths, and skills)
  - "required_skills": array of 5 strings
  - "roles": array of 3 entry-level job titles

Student Data:
Education: {data.get('education')}
Interests: {data.get('interests')}
Strengths: {data.get('strengths')}
Skills: {data.get('skills')}
Work Preference: {data.get('work_preference')}
Career Goal: {data.get('career_goal')}"""
        try:
            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT,
                    temperature=0.5,
                ),
            )
            parsed = _extract_json(response.text or "")
            if parsed and isinstance(parsed, dict) and "recommendations" in parsed:
                return parsed
        except Exception:
            pass

    return _fallback_assessment(data)


def _fallback_assessment(data: Dict[str, Any]) -> Dict[str, Any]:
    interests_text = " ".join(data.get("interests", []) + data.get("skills", []) + [data.get("career_goal", "")]).lower()

    candidates = [
        {
            "title": "Full Stack Developer",
            "domain": "Software Engineering",
            "score": 88 if any(k in interests_text for k in ["web", "react", "javascript", "frontend", "backend", "coding"]) else 78,
            "explanation": "Matches your interest in building complete software products and combines logical problem-solving with user-facing design.",
            "required_skills": ["TypeScript / JavaScript", "React", "Python / Node.js", "SQL & Databases", "Git & REST APIs"],
            "roles": ["Junior Full Stack Developer", "Software Engineer I", "Frontend / Backend Associate"],
        },
        {
            "title": "AI & Machine Learning Engineer",
            "domain": "AI & Data Science",
            "score": 90 if any(k in interests_text for k in ["ai", "ml", "python", "data", "math", "research"]) else 76,
            "explanation": "Ideal if you enjoy Python, analytical thinking, and building intelligent applications using modern ML and LLM APIs.",
            "required_skills": ["Python", "Statistics & Linear Algebra", "PyTorch / scikit-learn", "LLM APIs & RAG", "FastAPI"],
            "roles": ["Junior AI Engineer", "Associate ML Engineer", "Data Science Intern"],
        },
        {
            "title": "Cloud & DevOps Engineer",
            "domain": "Infrastructure & Cloud",
            "score": 82 if any(k in interests_text for k in ["cloud", "linux", "docker", "devops", "system"]) else 71,
            "explanation": "Fits structured thinkers who like automation, reliability, and understanding how applications run at scale.",
            "required_skills": ["Linux & Networking", "Docker & Containers", "CI/CD Pipelines", "AWS / GCP Basics", "Python / Bash"],
            "roles": ["Junior DevOps Engineer", "Cloud Support Associate", "Site Reliability Intern"],
        },
        {
            "title": "Product / Business Analyst",
            "domain": "Product & Business",
            "score": 84 if any(k in interests_text for k in ["business", "product", "communication", "analytics", "management"]) else 72,
            "explanation": "Great bridge between technology and business decisions, leveraging communication, structured thinking, and data analysis.",
            "required_skills": ["SQL", "Excel / Sheets", "Data Visualization", "Product Thinking", "Stakeholder Communication"],
            "roles": ["Associate Product Analyst", "Business Analyst", "Junior Product Manager"],
        },
    ]
    candidates.sort(key=lambda x: x["score"], reverse=True)
    return {
        "summary": (
            f"Based on your background in {data.get('education', 'your studies')} and your strengths in "
            f"{', '.join(data.get('strengths', ['problem solving'])[:3])}, you show strong potential in structured, "
            f"skill-driven roles. Focus on your top 1–2 matches and build 2 solid portfolio projects."
        ),
        "recommendations": candidates,
    }


def generate_roadmap(target_role: str, current_level: str, timeframe_months: int) -> Dict[str, Any]:
    client = _get_client()
    if client:
        prompt = f"""Create a practical {timeframe_months}-month learning roadmap for someone at a "{current_level}" level aiming to become a "{target_role}".
Return ONLY valid JSON with these exact keys:
- "overview": string (2-3 sentences)
- "languages_and_tools": array of 6-8 strings
- "certifications": array of 3 objects: {{"name": string, "provider": string, "cost": "Free" or "Paid (Optional)"}}
- "projects": array of 3 objects: {{"title": string, "difficulty": string, "description": string}}
- "free_resources": array of 4 objects: {{"title": string, "platform": string, "url": string}}
- "milestones": array of 4 to 6 objects: {{"id": string, "phase": string, "title": string, "duration": string, "topics": array of strings, "completed": false}}"""
        try:
            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT,
                    temperature=0.5,
                ),
            )
            parsed = _extract_json(response.text or "")
            if parsed and isinstance(parsed, dict) and "milestones" in parsed:
                return parsed
        except Exception:
            pass

    return _fallback_roadmap(target_role, current_level, timeframe_months)


def _fallback_roadmap(target_role: str, current_level: str, timeframe_months: int) -> Dict[str, Any]:
    weeks_per_phase = max(2, (timeframe_months * 4) // 4)
    return {
        "overview": (
            f"A structured {timeframe_months}-month roadmap to transition from {current_level} to job-ready {target_role}. "
            "Each phase combines core concepts, hands-on practice, and real portfolio building."
        ),
        "languages_and_tools": [
            "Python / TypeScript",
            "Git & GitHub",
            "SQL (PostgreSQL / SQLite)",
            "REST APIs & FastAPI / Node",
            "React & Tailwind CSS",
            "Docker Basics",
        ],
        "certifications": [
            {"name": "Responsive Web Design & JS Algorithms", "provider": "freeCodeCamp", "cost": "Free"},
            {"name": "CS50's Introduction to Computer Science", "provider": "Harvard / edX", "cost": "Free"},
            {"name": "Google Cloud / AWS Cloud Practitioner", "provider": "Google / AWS", "cost": "Paid (Optional)"},
        ],
        "projects": [
            {
                "title": f"{target_role} Starter Portfolio",
                "difficulty": "Beginner",
                "description": "Clean responsive web app with structured documentation and live deployment.",
            },
            {
                "title": "Full-Stack Task & Analytics Tracker",
                "difficulty": "Intermediate",
                "description": "Authenticated CRUD application with database persistence, filtering, and charts.",
            },
            {
                "title": "AI-Powered Capstone Project",
                "difficulty": "Advanced",
                "description": "End-to-end production-style app integrating an external AI API, error handling, and tests.",
            },
        ],
        "free_resources": [
            {"title": "freeCodeCamp Full Curriculum", "platform": "freeCodeCamp", "url": "https://www.freecodecamp.org/"},
            {"title": "MDN Web Docs", "platform": "Mozilla", "url": "https://developer.mozilla.org/"},
            {"title": "CS50x OpenCourseWare", "platform": "Harvard CS50", "url": "https://cs50.harvard.edu/x/"},
            {"title": "NeetCode DSA Roadmap", "platform": "NeetCode", "url": "https://neetcode.io/roadmap"},
        ],
        "milestones": [
            {
                "id": "m1",
                "phase": f"Weeks 1–{weeks_per_phase}",
                "title": "Core Language & Problem Solving Foundations",
                "duration": f"{weeks_per_phase} weeks",
                "topics": ["Syntax & Data Structures", "Git & GitHub workflow", "Clean coding habits", "30 basic coding problems"],
                "completed": False,
            },
            {
                "id": "m2",
                "phase": f"Weeks {weeks_per_phase + 1}–{weeks_per_phase * 2}",
                "title": f"{target_role} Core Stack & Databases",
                "duration": f"{weeks_per_phase} weeks",
                "topics": ["Core framework fundamentals", "SQL & schema design", "REST API design", "Authentication & validation"],
                "completed": False,
            },
            {
                "id": "m3",
                "phase": f"Weeks {weeks_per_phase * 2 + 1}–{weeks_per_phase * 3}",
                "title": "Real-World Projects & Deployment",
                "duration": f"{weeks_per_phase} weeks",
                "topics": ["Build 2 portfolio projects", "Write unit/API tests", "Deploy to cloud", "Document architecture in README"],
                "completed": False,
            },
            {
                "id": "m4",
                "phase": f"Weeks {weeks_per_phase * 3 + 1}–{timeframe_months * 4}",
                "title": "Interview Prep, Resume & Applications",
                "duration": f"{weeks_per_phase} weeks",
                "topics": ["DSA revision", "Mock technical & HR interviews", "1-page ATS resume", "Apply via verified portals"],
                "completed": False,
            },
        ],
    }


def evaluate_mock_interview(role: str, interview_type: str, question: Optional[str], user_answer: Optional[str]) -> Dict[str, Any]:
    client = _get_client()
    if not question or not user_answer:
        # Generate a fresh interview question
        if client:
            try:
                resp = client.models.generate_content(
                    model=settings.GEMINI_MODEL,
                    contents=f"Generate 1 realistic {interview_type} interview question for an entry-level {role}. Return ONLY the question text.",
                    config=types.GenerateContentConfig(system_instruction=SYSTEM_PROMPT, temperature=0.7),
                )
                if resp and resp.text:
                    return {"question": resp.text.strip(), "feedback": None}
            except Exception:
                pass
        questions_map = {
            "Technical": f"For a {role} role: Explain the difference between authentication and authorization, and how you would secure a REST API.",
            "HR": "Tell me about a challenging project or team situation you faced, what actions you took, and what you learned from it.",
            "System Design": f"How would you design a simple URL shortener or rate-limited API for a {role} interview?",
        }
        return {"question": questions_map.get(interview_type, questions_map["Technical"]), "feedback": None}

    if client:
        try:
            prompt = f"""Evaluate this candidate's {interview_type} interview answer for a {role} role.
Question: {question}
Candidate Answer: {user_answer}

Return ONLY valid JSON with keys:
- "score": integer (1 to 10)
- "strengths": array of 2-3 strings
- "improvements": array of 2-3 strings
- "sample_better_answer": string (concise, natural example answer)"""
            resp = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(system_instruction=SYSTEM_PROMPT, temperature=0.5),
            )
            parsed = _extract_json(resp.text or "")
            if parsed and isinstance(parsed, dict) and "score" in parsed:
                return {"question": question, "feedback": parsed}
        except Exception:
            pass

    word_count = len(user_answer.split())
    score = 8 if word_count >= 45 else (6 if word_count >= 20 else 4)
    return {
        "question": question,
        "feedback": {
            "score": score,
            "strengths": [
                "Clear attempt to address the core question directly.",
                "Good foundational phrasing—keep structuring your thoughts step by step.",
            ],
            "improvements": [
                "Add a concrete example or project experience to make your answer memorable.",
                "Mention edge cases, trade-offs, or measurable outcomes (STAR method for HR).",
            ],
            "sample_better_answer": (
                "Start with a 1-sentence direct definition, explain how it works in practice with 2–3 key points, "
                "and finish with a brief real example from a project you built."
            ),
        },
    }


def analyze_resume(target_role: str, resume_text: str) -> Dict[str, Any]:
    client = _get_client()
    if client:
        try:
            prompt = f"""Review this resume text for an entry-level "{target_role}" position.
Return ONLY valid JSON with keys:
- "ats_score": integer (40 to 95)
- "strengths": array of 3 strings
- "gaps": array of 3 strings
- "action_items": array of 4 concrete improvements
- "summary": string (2 encouraging sentences)

Resume:
{resume_text[:6000]}"""
            resp = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(system_instruction=SYSTEM_PROMPT, temperature=0.4),
            )
            parsed = _extract_json(resp.text or "")
            if parsed and isinstance(parsed, dict) and "ats_score" in parsed:
                return parsed
        except Exception:
            pass

    text_lower = resume_text.lower()
    has_metrics = any(ch.isdigit() for ch in resume_text)
    has_links = "github" in text_lower or "linkedin" in text_lower
    has_projects = "project" in text_lower
    score = 55 + (12 if has_metrics else 0) + (10 if has_links else 0) + (12 if has_projects else 0)
    return {
        "ats_score": min(score, 92),
        "strengths": [
            "Readable text structure that can be parsed by Applicant Tracking Systems.",
            "Includes relevant technical/academic background." if len(resume_text) > 200 else "Concise overview.",
            "Includes project experience." if has_projects else "Shows initiative in preparing a structured resume.",
        ],
        "gaps": [
            "Add quantifiable impact (numbers, latency, users, or test coverage)." if not has_metrics else "Consider highlighting more specific technical outcomes.",
            "Include clickable GitHub, portfolio, and LinkedIn links." if not has_links else "Ensure project links point to live demos or clean READMEs.",
            f"Tailor keywords specifically for {target_role} job descriptions.",
        ],
        "action_items": [
            "Use strong action verbs (Built, Designed, Optimized, Implemented) at the start of every bullet.",
            "Keep your resume to 1 clean page as a student or fresh graduate.",
            "List 2–3 projects with tech stack, problem solved, and your specific contribution.",
            "Proofread for consistent formatting, dates, and zero typos.",
        ],
        "summary": f"Your resume has a solid starting foundation for {target_role}. Adding measurable results and clearer project impact will make it stand out to recruiters.",
    }
