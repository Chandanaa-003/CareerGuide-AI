import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, CheckCircle2, Circle, Code2, FileText, MessageCircle, BrainCircuit, Sparkles } from 'lucide-react';
import { apiRequest } from '../api/client';
import { PlacementOverview } from '../types';

type SubTab = 'checklist' | 'mock' | 'resume' | 'qa';

export const PlacementPage: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTab>('checklist');
  const [overview, setOverview] = useState<PlacementOverview | null>(null);

  // Mock Interview state
  const [role, setRole] = useState('Full Stack Developer');
  const [interviewType, setInterviewType] = useState('Technical');
  const [question, setQuestion] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [mockFeedback, setMockFeedback] = useState<any>(null);
  const [mockLoading, setMockLoading] = useState(false);

  // Resume Review state
  const [resumeRole, setResumeRole] = useState('Software Engineer');
  const [resumeText, setResumeText] = useState('');
  const [resumeResult, setResumeResult] = useState<any>(null);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeError, setResumeError] = useState('');

  const loadOverview = async () => {
    const res = await apiRequest<PlacementOverview>('/placement/overview');
    setOverview(res);
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const toggleItem = async (id: number) => {
    await apiRequest(`/placement/checklist/${id}`, { method: 'PATCH' });
    loadOverview();
  };

  const fetchMockQuestion = async () => {
    setMockLoading(true);
    setMockFeedback(null);
    setUserAnswer('');
    try {
      const res = await apiRequest<{ question: string; feedback: any }>('/placement/mock-interview', {
        method: 'POST',
        body: JSON.stringify({ role, interview_type: interviewType }),
      });
      setQuestion(res.question);
    } finally {
      setMockLoading(false);
    }
  };

  const submitMockAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question || !userAnswer.trim()) return;
    setMockLoading(true);
    try {
      const res = await apiRequest<{ question: string; feedback: any }>('/placement/mock-interview', {
        method: 'POST',
        body: JSON.stringify({
          role,
          interview_type: interviewType,
          question,
          user_answer: userAnswer,
        }),
      });
      setMockFeedback(res.feedback);
    } finally {
      setMockLoading(false);
    }
  };

  const handleResumeReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setResumeError('');
    setResumeLoading(true);
    try {
      const res = await apiRequest('/placement/resume-review', {
        method: 'POST',
        body: JSON.stringify({ target_role: resumeRole, resume_text: resumeText }),
      });
      setResumeResult(res);
    } catch (err: any) {
      setResumeError(err.message || 'Please paste at least 30 characters of resume text.');
    } finally {
      setResumeLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-purple-300 mb-1">
            <Award className="h-4 w-4" />
            Placement Preparation Suite
          </div>
          <h2 className="text-2xl font-bold text-white">DSA, Interviews, Resume & Aptitude</h2>
        </div>
        {overview && (
          <div className="rounded-xl bg-purple-500/15 border border-purple-400/30 px-4 py-2.5 text-center">
            <p className="text-xs text-purple-200">Readiness Progress</p>
            <p className="text-xl font-bold text-white">{overview.stats.percentage}%</p>
          </div>
        )}
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'checklist' as SubTab, label: 'DSA & Core CS Roadmap', icon: Code2 },
          { id: 'mock' as SubTab, label: 'Mock Interview Simulator', icon: MessageCircle },
          { id: 'resume' as SubTab, label: 'Resume Improvement', icon: FileText },
          { id: 'qa' as SubTab, label: 'Tech, HR & Aptitude Guide', icon: BrainCircuit },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold border transition ${
              subTab === t.id
                ? 'bg-purple-600 text-white border-purple-400 shadow-lg shadow-purple-600/20'
                : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'checklist' && overview && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {['DSA', 'Core CS', 'Aptitude', 'HR'].map((cat) => {
            const items = overview.checklist.filter((i) => i.category === cat);
            return (
              <div key={cat} className="glass-card rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-purple-300 uppercase tracking-wider">{cat}</h3>
                <div className="space-y-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => toggleItem(item.id)}
                      className={`flex items-center gap-3 rounded-xl p-3 border cursor-pointer transition ${
                        item.completed
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-slate-300'
                          : 'bg-white/5 border-white/10 hover:border-purple-400/30 text-white'
                      }`}
                    >
                      {item.completed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                      <span className={`text-xs font-medium ${item.completed ? 'line-through text-slate-400' : ''}`}>
                        {item.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subTab === 'mock' && (
        <div className="glass-card rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Target Role</label>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Interview Type</label>
              <select
                value={interviewType}
                onChange={(e) => setInterviewType(e.target.value)}
                className="w-full rounded-xl bg-slate-950/80 border border-white/10 px-3 py-2 text-sm text-white"
              >
                <option>Technical</option>
                <option>HR</option>
                <option>System Design</option>
              </select>
            </div>
            <button
              onClick={fetchMockQuestion}
              disabled={mockLoading}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-2.5 px-4 text-xs font-semibold text-white"
            >
              <Sparkles className="h-4 w-4" />
              {mockLoading ? 'Loading...' : 'Get Interview Question'}
            </button>
          </div>

          {question && (
            <form onSubmit={submitMockAnswer} className="space-y-4 pt-2 border-t border-white/10">
              <div className="rounded-xl bg-purple-500/10 border border-purple-400/25 p-4">
                <p className="text-xs font-semibold text-purple-300 mb-1">Interviewer Question:</p>
                <p className="text-sm text-white font-medium">{question}</p>
              </div>
              <textarea
                rows={4}
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Type your answer as you would speak in a real interview..."
                className="w-full rounded-xl bg-slate-950/60 border border-white/10 p-3.5 text-sm text-white focus:outline-none focus:border-purple-400"
              />
              <button
                type="submit"
                disabled={mockLoading || !userAnswer.trim()}
                className="rounded-xl bg-purple-600 hover:bg-purple-500 px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                {mockLoading ? 'Evaluating...' : 'Submit Answer for AI Feedback'}
              </button>
            </form>
          )}

          {mockFeedback && (
            <div className="rounded-xl bg-slate-950/60 border border-white/10 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white">AI Evaluation</h4>
                <span className="rounded-full bg-purple-500/20 px-3 py-1 text-xs font-bold text-purple-200">
                  Score: {mockFeedback.score}/10
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-300 mb-1">Strengths</p>
                <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1">
                  {mockFeedback.strengths?.map((s: string, idx: number) => <li key={idx}>{s}</li>)}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-300 mb-1">How to Improve</p>
                <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1">
                  {mockFeedback.improvements?.map((s: string, idx: number) => <li key={idx}>{s}</li>)}
                </ul>
              </div>
              <div className="rounded-lg bg-white/5 p-3">
                <p className="text-xs font-semibold text-purple-300 mb-1">Sample Better Structure</p>
                <p className="text-xs text-slate-200">{mockFeedback.sample_better_answer}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'resume' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleResumeReview} className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-semibold text-white">Resume Improvement Analyzer</h3>
            {resumeError && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 p-3 text-xs text-rose-200">
                {resumeError}
              </div>
            )}
            <div>
              <label className="block text-xs text-slate-300 mb-1">Target Role</label>
              <input
                value={resumeRole}
                onChange={(e) => setResumeRole(e.target.value)}
                className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Paste Your Resume Content</label>
              <textarea
                rows={8}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your education, skills, projects, and experience bullets..."
                className="w-full rounded-xl bg-slate-950/60 border border-white/10 p-3 text-xs text-white focus:outline-none focus:border-purple-400"
              />
            </div>
            <button
              type="submit"
              disabled={resumeLoading}
              className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-2.5 text-sm font-semibold text-white"
            >
              {resumeLoading ? 'Analyzing Resume...' : 'Analyze Resume'}
            </button>
          </form>

          <div className="glass-card rounded-2xl p-5 space-y-4">
            {!resumeResult ? (
              <p className="text-sm text-slate-400">
                Paste your resume on the left to receive an ATS readiness score, strengths, gaps, and concrete bullet improvements.
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-white">Resume Feedback</h4>
                  <span className="rounded-full bg-cyan-500/20 border border-cyan-400/30 px-3 py-1 text-xs font-bold text-cyan-200">
                    ATS Score: {resumeResult.ats_score}/100
                  </span>
                </div>
                <p className="text-xs text-slate-300">{resumeResult.summary}</p>
                <div>
                  <p className="text-xs font-semibold text-emerald-300 mb-1">Strengths</p>
                  <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1">
                    {resumeResult.strengths?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-300 mb-1">Gaps to Address</p>
                  <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1">
                    {resumeResult.gaps?.map((g: string, i: number) => <li key={i}>{g}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-purple-300 mb-1">Action Items</p>
                  <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1">
                    {resumeResult.action_items?.map((a: string, i: number) => <li key={i}>{a}</li>)}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {subTab === 'qa' && overview && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h3 className="text-base font-semibold text-white">Top Technical Interview Questions</h3>
            {overview.technical_qa.map((qa, idx) => (
              <div key={idx} className="rounded-xl bg-white/5 p-3.5 border border-white/5 space-y-1.5">
                <span className="text-[11px] font-semibold text-purple-300">{qa.topic}</span>
                <p className="text-xs font-semibold text-white">{qa.question}</p>
                <ul className="list-disc pl-4 text-xs text-slate-300 space-y-0.5">
                  {qa.key_points.map((pt, i) => <li key={i}>{pt}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="text-base font-semibold text-white">HR Interview Guide</h3>
              {overview.hr_qa.map((qa, idx) => (
                <div key={idx} className="rounded-xl bg-white/5 p-3.5 border border-white/5 space-y-1">
                  <p className="text-xs font-semibold text-white">{qa.question}</p>
                  <p className="text-xs text-slate-300">{qa.tip}</p>
                </div>
              ))}
            </div>
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="text-base font-semibold text-white">Aptitude & Coding Focus</h3>
              {overview.aptitude_topics.map((ap, idx) => (
                <div key={idx} className="rounded-xl bg-white/5 p-3 border border-white/5 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-white">{ap.title}</p>
                    <p className="text-[11px] text-slate-400">{ap.focus}</p>
                  </div>
                  <span className="text-[11px] text-cyan-300 shrink-0">{ap.resource}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
