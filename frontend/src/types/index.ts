export interface User {
  id: number;
  email: string;
  full_name: string;
  education_level: string;
  field_of_study: string;
  target_role: string;
  bio: string;
  skills: string[];
  interests: string[];
  created_at: string;
}

export interface ChatMessage {
  id: number;
  session_id: number;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface ChatSessionSummary {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  last_message?: string | null;
}

export interface ChatSession {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  messages: ChatMessage[];
}

export interface CareerRecommendation {
  title: string;
  domain: string;
  score: number;
  explanation: string;
  required_skills: string[];
  roles: string[];
}

export interface CareerAssessment {
  id: number;
  education: string;
  interests: string[];
  strengths: string[];
  skills: string[];
  work_preference: string;
  career_goal: string;
  recommendations: CareerRecommendation[];
  summary: string;
  created_at: string;
}

export interface RoadmapMilestone {
  id: string;
  phase: string;
  title: string;
  duration: string;
  topics: string[];
  completed: boolean;
}

export interface LearningRoadmap {
  id: number;
  target_role: string;
  current_level: string;
  timeframe_months: number;
  overview: string;
  languages_and_tools: string[];
  certifications: { name: string; provider: string; cost: string }[];
  projects: { title: string; difficulty: string; description: string }[];
  free_resources: { title: string; platform: string; url: string }[];
  milestones: RoadmapMilestone[];
  created_at: string;
}

export interface SkillProgress {
  id: number;
  skill_name: string;
  category: string;
  proficiency: number;
  target_proficiency: number;
}

export interface OpportunityItem {
  opportunity_id: string;
  title: string;
  category: string;
  platform: string;
  url: string;
  description: string;
  tags?: string[];
  is_saved?: boolean;
}

export interface DashboardSummary {
  user: User;
  metrics: {
    average_skill_score: number;
    placement_readiness: number;
    saved_opportunities_count: number;
    chat_sessions_count: number;
  };
  skills: SkillProgress[];
  recommended_careers: CareerRecommendation[];
  latest_roadmap: {
    id: number;
    target_role: string;
    timeframe_months: number;
    milestones: RoadmapMilestone[];
  } | null;
  saved_opportunities: OpportunityItem[];
  recent_chats: ChatSessionSummary[];
}

export interface PlacementChecklistItem {
  id: number;
  topic_id: string;
  category: string;
  title: string;
  completed: boolean;
}

export interface PlacementOverview {
  checklist: PlacementChecklistItem[];
  stats: {
    total: number;
    completed: number;
    percentage: number;
  };
  technical_qa: { topic: string; question: string; key_points: string[] }[];
  hr_qa: { question: string; tip: string }[];
  aptitude_topics: { title: string; focus: string; resource: string }[];
}
