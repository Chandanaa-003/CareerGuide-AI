import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Compass, Sparkles, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { CareerAssessment } from '../types';

const INTEREST_OPTIONS = [
  'Web Development',
  'AI & Machine Learning',
  'Data Science',
  'Cloud & DevOps',
  'Product Management',
  'Cybersecurity',
  'Government / Civil Services',
  'Higher Education / Research',
];

const STRENGTH_OPTIONS = [
  'Analytical Thinking',
  'Problem Solving',
  'Communication',
  'Creativity & Design',
  'Leadership',
  'Fast Learner',
  'Attention to Detail',
];

export const AssessmentPage: React.FC = () => {
  const [education, setEducation] = useState('B.Tech Computer Science');
  const [interests, setInterests] = useState<string[]>(['Web Development', 'AI & Machine Learning']);
  const [strengths, setStrengths] = useState<string[]>(['Problem Solving', 'Fast Learner']);
  const [skillsInput, setSkillsInput] = useState('Python, JavaScript, React, SQL');
  const [workPref, setWorkPref] = useState('Hybrid / Collaborative');
  const [careerGoal, setCareerGoal] = useState('Build impactful software products and grow as an engineer');
  const [result, setResult] = useState<CareerAssessment | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<CareerAssessment | null>('/assessment/latest')
      .then((res) => {
        if (res) setResult(res);
      })
      .catch(() => {});
  }, []);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const skills = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await apiRequest<CareerAssessment>('/assessment/submit', {
        method: 'POST',
        body: JSON.stringify({
          education,
          interests,
          strengths,
          skills,
          work_preference: workPref,
          career_goal: careerGoal,
        }),
      });
      setResult(res);
    } catch (err: any) {
      setError(err.message || 'Assessment failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 text-xs font-medium text-purple-300 mb-1">
          <Compass className="h-4 w-4" />
          Personalized Career Assessment
        </div>
        <h2 className="text-2xl font-bold text-white">Discover Your Best-Fit Career Paths</h2>
        <p className="text-sm text-slate-300 mt-1">
          Share your education, interests, strengths, and skills to get AI-powered compatibility scores and explanations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 glass-card rounded-2xl p-5 sm:p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 p-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Education & Major</label>
            <input
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              required
              className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Interests</label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((item) => {
                const active = interests.includes(item);
                return (
                  <button
                    type="button"
                    key={item}
                    onClick={() => toggleItem(interests, setInterests, item)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium border transition ${
                      active
                        ? 'bg-purple-600/30 border-purple-400 text-purple-100'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Strengths</label>
            <div className="flex flex-wrap gap-2">
              {STRENGTH_OPTIONS.map((item) => {
                const active = strengths.includes(item);
                return (
                  <button
                    type="button"
                    key={item}
                    onClick={() => toggleItem(strengths, setStrengths, item)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium border transition ${
                      active
                        ? 'bg-indigo-600/30 border-indigo-400 text-indigo-100'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Current Skills (comma separated)</label>
            <input
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Work Preference</label>
            <select
              value={workPref}
              onChange={(e) => setWorkPref(e.target.value)}
              className="w-full rounded-xl bg-slate-950/80 border border-white/10 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
            >
              <option>Hybrid / Collaborative</option>
              <option>Remote / Independent</option>
              <option>Research & Academic</option>
              <option>Fast-Paced Startup</option>
              <option>Structured Corporate / Public Sector</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Career Goal</label>
            <textarea
              rows={2}
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-600/25 disabled:opacity-60 transition"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? 'Analyzing Profile...' : 'Generate Career Matches'}
          </button>
        </form>

        {/* Results */}
        <div className="lg:col-span-3 space-y-5">
          {!result ? (
            <div className="glass-card rounded-2xl p-8 text-center text-slate-400">
              Fill out your profile on the left and click <strong>Generate Career Matches</strong> to see your
              personalized compatibility scores.
            </div>
          ) : (
            <>
              <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
                <h3 className="text-base font-semibold text-white">Career Compatibility Scores</h3>
                <p className="text-sm text-slate-300">{result.summary}</p>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.recommendations} layout="vertical" margin={{ left: 20, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis type="number" domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <YAxis dataKey="title" type="category" width={140} tick={{ fill: '#e2e8f0', fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid rgba(139,92,246,0.3)',
                          borderRadius: '12px',
                        }}
                      />
                      <Bar dataKey="score" name="Compatibility %" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="space-y-3">
                {result.recommendations.map((rec) => (
                  <div key={rec.title} className="glass-card rounded-2xl p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-medium uppercase tracking-wider text-purple-300">
                          {rec.domain}
                        </span>
                        <h4 className="text-lg font-bold text-white">{rec.title}</h4>
                      </div>
                      <span className="rounded-full bg-purple-500/20 border border-purple-400/30 px-3 py-1 text-xs font-bold text-purple-200">
                        {rec.score}% Match
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">{rec.explanation}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {rec.required_skills.map((s) => (
                        <span
                          key={s}
                          className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-xs text-slate-200"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>Entry Roles: {rec.roles.join(' • ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};
