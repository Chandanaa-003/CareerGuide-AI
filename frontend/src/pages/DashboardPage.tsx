import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Sparkles,
  Target,
  TrendingUp,
  Bookmark,
  MessageSquare,
  Plus,
  ExternalLink,
  CheckCircle2,
  Edit3,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { DashboardSummary } from '../types';
import { NavTab } from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export const DashboardPage: React.FC<{ onNavigate: (tab: NavTab) => void }> = ({ onNavigate }) => {
  const { refreshUser } = useAuth();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add/Update skill modal/inline form
  const [skillName, setSkillName] = useState('');
  const [skillProf, setSkillProf] = useState(60);
  const [savingSkill, setSavingSkill] = useState(false);

  // Edit profile state
  const [editingProfile, setEditingProfile] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [educationLevel, setEducationLevel] = useState('');

  const loadDashboard = async () => {
    try {
      const res = await apiRequest<DashboardSummary>('/dashboard/summary');
      setData(res);
      setTargetRole(res.user.target_role);
      setEducationLevel(res.user.education_level);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    setSavingSkill(true);
    try {
      await apiRequest('/dashboard/skills', {
        method: 'POST',
        body: JSON.stringify({
          skill_name: skillName.trim(),
          category: 'Technical',
          proficiency: skillProf,
          target_proficiency: 90,
        }),
      });
      setSkillName('');
      await loadDashboard();
    } finally {
      setSavingSkill(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/auth/me', {
      method: 'PUT',
      body: JSON.stringify({ target_role: targetRole, education_level: educationLevel }),
    });
    setEditingProfile(false);
    await refreshUser();
    await loadDashboard();
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-400 border-t-transparent" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="glass-card rounded-2xl p-6 text-rose-300">
        {error || 'Unable to load dashboard.'}
      </div>
    );
  }

  const completedMilestones =
    data.latest_roadmap?.milestones.filter((m) => m.completed).length ?? 0;
  const totalMilestones = data.latest_roadmap?.milestones.length ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header / Profile Banner */}
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-purple-300 mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            Student Career Command Center
          </div>
          <h2 className="text-2xl font-bold text-white">Welcome back, {data.user.full_name}</h2>
          <p className="text-sm text-slate-300 mt-1">
            {data.user.education_level} • {data.user.field_of_study} • Target:{' '}
            <span className="text-purple-300 font-medium">{data.user.target_role}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setEditingProfile(!editingProfile)}
            className="flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-2 text-xs font-medium text-slate-200 transition"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit Goal
          </button>
          <button
            onClick={() => onNavigate('chat')}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-purple-600/25 transition"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Ask AI Mentor
          </button>
        </div>
      </div>

      {editingProfile && (
        <form
          onSubmit={handleSaveProfile}
          className="glass-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
        >
          <div>
            <label className="block text-xs text-slate-300 mb-1">Target Role</label>
            <input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Education Level</label>
            <input
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-purple-600 hover:bg-purple-500 px-4 py-2 text-sm font-semibold text-white"
          >
            Save Profile
          </button>
        </form>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Avg Skill Score',
            value: `${data.metrics.average_skill_score}%`,
            icon: TrendingUp,
            color: 'text-purple-400',
          },
          {
            label: 'Placement Readiness',
            value: `${data.metrics.placement_readiness}%`,
            icon: Target,
            color: 'text-cyan-400',
          },
          {
            label: 'Saved Opportunities',
            value: data.metrics.saved_opportunities_count,
            icon: Bookmark,
            color: 'text-indigo-400',
          },
          {
            label: 'Mentor Sessions',
            value: data.metrics.chat_sessions_count,
            icon: MessageSquare,
            color: 'text-emerald-400',
          },
        ].map((kpi) => (
          <div key={kpi.label} className="glass-card rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400">{kpi.label}</span>
              <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
            </div>
            <p className="text-2xl font-bold text-white">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Main Grid: Skill Chart + Recommended Careers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-white">Skill Progress Tracker</h3>
              <p className="text-xs text-slate-400">Current proficiency vs target readiness</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.skills} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="skill_name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid rgba(139,92,246,0.3)',
                    borderRadius: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="proficiency" name="Current %" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="target_proficiency" name="Target %" fill="#334155" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <form onSubmit={handleSaveSkill} className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
            <input
              type="text"
              placeholder="Add or update skill (e.g. Docker)"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              className="flex-1 min-w-[160px] rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
            />
            <div className="flex items-center gap-2 px-2">
              <span className="text-xs text-slate-400">{skillProf}%</span>
              <input
                type="range"
                min={10}
                max={100}
                value={skillProf}
                onChange={(e) => setSkillProf(Number(e.target.value))}
                className="w-24 accent-purple-500"
              />
            </div>
            <button
              type="submit"
              disabled={savingSkill}
              className="flex items-center gap-1 rounded-xl bg-purple-600 hover:bg-purple-500 px-3.5 py-2 text-xs font-semibold text-white transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Save Skill
            </button>
          </form>
        </div>

        {/* Recommended Careers */}
        <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-white">Recommended Paths</h3>
              <button
                onClick={() => onNavigate('assessment')}
                className="text-xs text-purple-300 hover:text-purple-200"
              >
                Retake
              </button>
            </div>
            {data.recommended_careers.length === 0 ? (
              <p className="text-xs text-slate-400">
                Complete the Career Assessment to unlock personalized compatibility scores.
              </p>
            ) : (
              <div className="space-y-3">
                {data.recommended_careers.slice(0, 3).map((rec) => (
                  <div key={rec.title} className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-white">{rec.title}</span>
                      <span className="text-xs font-bold text-purple-300">{rec.score}% Match</span>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2">{rec.explanation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={() => onNavigate('assessment')}
            className="w-full rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 py-2 text-xs font-medium text-slate-200 transition"
          >
            View Full Assessment
          </button>
        </div>
      </div>

      {/* Bottom Grid: Active Roadmap, Saved Opportunities, Recent Chats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Learning Roadmap</h3>
            <button onClick={() => onNavigate('roadmap')} className="text-xs text-purple-300">
              Open
            </button>
          </div>
          {data.latest_roadmap ? (
            <>
              <p className="text-xs text-slate-300">
                {data.latest_roadmap.target_role} ({data.latest_roadmap.timeframe_months} months)
              </p>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-cyan-400"
                  style={{
                    width: `${totalMilestones ? Math.round((completedMilestones / totalMilestones) * 100) : 0}%`,
                  }}
                />
              </div>
              <p className="text-xs text-slate-400">
                {completedMilestones} of {totalMilestones} milestones completed
              </p>
              <div className="space-y-1.5 pt-1">
                {data.latest_roadmap.milestones.slice(0, 3).map((m) => (
                  <div key={m.id} className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${m.completed ? 'text-emerald-400' : 'text-slate-600'}`}
                    />
                    <span className="truncate">{m.title}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-400">No roadmap yet. Generate one in Learning Roadmap.</p>
          )}
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Saved Opportunities</h3>
            <button onClick={() => onNavigate('opportunities')} className="text-xs text-purple-300">
              Browse
            </button>
          </div>
          {data.saved_opportunities.length === 0 ? (
            <p className="text-xs text-slate-400">Bookmark trusted portals and hackathons to track them here.</p>
          ) : (
            <div className="space-y-2.5">
              {data.saved_opportunities.slice(0, 3).map((opp) => (
                <a
                  key={opp.opportunity_id}
                  href={opp.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl bg-white/5 hover:bg-white/10 p-2.5 border border-white/5 transition"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{opp.title}</p>
                    <p className="text-[11px] text-slate-400">{opp.platform}</p>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-purple-300 shrink-0" />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Recent Chat History</h3>
            <button onClick={() => onNavigate('chat')} className="text-xs text-purple-300">
              Chat
            </button>
          </div>
          {data.recent_chats.length === 0 ? (
            <p className="text-xs text-slate-400">Start a conversation with CareerGuide AI.</p>
          ) : (
            <div className="space-y-2">
              {data.recent_chats.slice(0, 3).map((c) => (
                <button
                  key={c.id}
                  onClick={() => onNavigate('chat')}
                  className="w-full text-left rounded-xl bg-white/5 hover:bg-white/10 p-2.5 border border-white/5 transition"
                >
                  <p className="text-xs font-medium text-white truncate">{c.title}</p>
                  {c.last_message && <p className="text-[11px] text-slate-400 truncate mt-0.5">{c.last_message}</p>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
