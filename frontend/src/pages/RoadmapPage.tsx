import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Map, Sparkles, CheckCircle2, Circle, ExternalLink, BookOpen, Wrench, Award, FolderGit2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { LearningRoadmap } from '../types';

export const RoadmapPage: React.FC = () => {
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [currentLevel, setCurrentLevel] = useState('Beginner');
  const [timeframeMonths, setTimeframeMonths] = useState(6);
  const [roadmaps, setRoadmaps] = useState<LearningRoadmap[]>([]);
  const [activeRoadmap, setActiveRoadmap] = useState<LearningRoadmap | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const loadRoadmaps = async () => {
    try {
      const list = await apiRequest<LearningRoadmap[]>('/roadmap/list');
      setRoadmaps(list);
      if (list.length > 0 && !activeRoadmap) {
        setActiveRoadmap(list[0]);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadRoadmaps();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setError('');
    try {
      const created = await apiRequest<LearningRoadmap>('/roadmap/generate', {
        method: 'POST',
        body: JSON.stringify({
          target_role: targetRole,
          current_level: currentLevel,
          timeframe_months: timeframeMonths,
        }),
      });
      setRoadmaps((prev) => [created, ...prev]);
      setActiveRoadmap(created);
    } catch (err: any) {
      setError(err.message || 'Failed to generate roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  const toggleMilestone = async (milestoneId: string) => {
    if (!activeRoadmap) return;
    const updated = await apiRequest<LearningRoadmap>(
      `/roadmap/${activeRoadmap.id}/milestones/${milestoneId}`,
      { method: 'PATCH' }
    );
    setActiveRoadmap(updated);
    setRoadmaps((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const completedCount = activeRoadmap?.milestones.filter((m) => m.completed).length ?? 0;
  const totalCount = activeRoadmap?.milestones.length ?? 0;
  const progressPct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 text-xs font-medium text-purple-300 mb-1">
          <Map className="h-4 w-4" />
          Learning Roadmap Generator
        </div>
        <h2 className="text-2xl font-bold text-white">Beginner-to-Advanced Career Roadmaps</h2>
        <p className="text-sm text-slate-300 mt-1">
          Generate structured weekly & monthly plans with tools, certifications, hands-on projects, and free resources.
        </p>
      </div>

      {/* Generator Form */}
      <form onSubmit={handleGenerate} className="glass-card rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Role</label>
          <input
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            required
            placeholder="e.g., AI Engineer, Data Analyst"
            className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Current Level</label>
          <select
            value={currentLevel}
            onChange={(e) => setCurrentLevel(e.target.value)}
            className="w-full rounded-xl bg-slate-950/80 border border-white/10 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
          >
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Duration (Months)</label>
          <select
            value={timeframeMonths}
            onChange={(e) => setTimeframeMonths(Number(e.target.value))}
            className="w-full rounded-xl bg-slate-950/80 border border-white/10 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
          >
            <option value={3}>3 Months</option>
            <option value={6}>6 Months</option>
            <option value={9}>9 Months</option>
            <option value={12}>12 Months</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={generating}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 py-2.5 px-4 text-sm font-semibold text-white shadow-lg shadow-purple-600/25 disabled:opacity-60 transition"
        >
          <Sparkles className="h-4 w-4" />
          {generating ? 'Generating...' : 'Generate Roadmap'}
        </button>
      </form>

      {error && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 p-3 text-xs text-rose-200">{error}</div>
      )}

      {/* Saved Roadmap Tabs */}
      {roadmaps.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {roadmaps.map((r) => (
            <button
              key={r.id}
              onClick={() => setActiveRoadmap(r)}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium border transition ${
                activeRoadmap?.id === r.id
                  ? 'bg-purple-600/25 border-purple-400 text-white'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              {r.target_role} ({r.timeframe_months}m)
            </button>
          ))}
        </div>
      )}

      {activeRoadmap && (
        <div className="space-y-6">
          {/* Overview & Progress */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xl font-bold text-white">
                  {activeRoadmap.target_role} — {activeRoadmap.timeframe_months}-Month Plan
                </h3>
                <p className="text-sm text-slate-300 mt-1">{activeRoadmap.overview}</p>
              </div>
              <span className="text-sm font-bold text-purple-300 shrink-0">{progressPct}% Complete</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Milestones */}
            <div className="space-y-3 pt-2">
              {activeRoadmap.milestones.map((m) => (
                <div
                  key={m.id}
                  onClick={() => toggleMilestone(m.id)}
                  className={`rounded-xl p-4 border cursor-pointer transition flex items-start gap-3 ${
                    m.completed
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : 'bg-white/5 border-white/10 hover:border-purple-400/30'
                  }`}
                >
                  {m.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-purple-300">
                        {m.phase} ({m.duration})
                      </span>
                    </div>
                    <h4 className={`text-sm font-semibold mt-0.5 ${m.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                      {m.title}
                    </h4>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {m.topics.map((t) => (
                        <span key={t} className="rounded-md bg-slate-950/60 px-2 py-0.5 text-[11px] text-slate-300">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tools, Projects, Certs, Free Resources */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Wrench className="h-4 w-4 text-purple-400" />
                Languages & Tools
              </div>
              <div className="flex flex-wrap gap-2">
                {activeRoadmap.languages_and_tools.map((tool) => (
                  <span key={tool} className="rounded-lg bg-purple-500/15 border border-purple-400/25 px-3 py-1 text-xs text-purple-200">
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Award className="h-4 w-4 text-cyan-400" />
                Recommended Certifications
              </div>
              <div className="space-y-2">
                {activeRoadmap.certifications.map((c, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs">
                    <div>
                      <p className="font-medium text-white">{c.name}</p>
                      <p className="text-slate-400">{c.provider}</p>
                    </div>
                    <span className="rounded-md bg-cyan-500/15 text-cyan-300 px-2 py-0.5 text-[11px]">{c.cost}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <FolderGit2 className="h-4 w-4 text-indigo-400" />
                Portfolio Projects
              </div>
              <div className="space-y-2.5">
                {activeRoadmap.projects.map((p, idx) => (
                  <div key={idx} className="rounded-xl bg-white/5 p-3 border border-white/5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-white">{p.title}</span>
                      <span className="text-[11px] text-purple-300">{p.difficulty}</span>
                    </div>
                    <p className="text-xs text-slate-400">{p.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <BookOpen className="h-4 w-4 text-emerald-400" />
                Free Learning Resources
              </div>
              <div className="space-y-2">
                {activeRoadmap.free_resources.map((res, idx) => (
                  <a
                    key={idx}
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl bg-white/5 hover:bg-white/10 px-3 py-2.5 text-xs transition"
                  >
                    <div>
                      <p className="font-medium text-white">{res.title}</p>
                      <p className="text-slate-400">{res.platform}</p>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-purple-300" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
