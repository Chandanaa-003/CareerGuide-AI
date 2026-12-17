import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, ShieldCheck, Compass, Map, Award } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthPage: React.FC = () => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [educationLevel, setEducationLevel] = useState('Undergraduate (B.Tech / B.Sc)');
  const [fieldOfStudy, setFieldOfStudy] = useState('Computer Science');
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({
          email,
          full_name: fullName,
          password,
          education_level: educationLevel,
          field_of_study: fieldOfStudy,
          target_role: targetRole,
        });
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await login('demo@careerguide.ai', 'Demo@123');
    } catch (err: any) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b19] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-purple-600/25 blur-[130px]" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-indigo-600/20 blur-[130px]" />
      </div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left Hero */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-200 text-xs font-medium">
            <Sparkles className="h-3.5 w-3.5 text-purple-300" />
            AI-Powered Career Counsellor for Students & Graduates
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Build Your Career with <span className="gradient-text">CareerGuide AI</span>
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            Get personalized career recommendations, beginner-to-advanced learning roadmaps, mock interviews, and
            curated internship portals—all in one intelligent platform.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {[
              { icon: Compass, title: 'Career Assessment', desc: 'Compatibility scores & role fit' },
              { icon: Map, title: 'Learning Roadmaps', desc: 'Weekly plans & free resources' },
              { icon: Award, title: 'Placement Prep', desc: 'DSA, mock interviews & ATS review' },
              { icon: ShieldCheck, title: 'Verified Portals', desc: 'Trusted internships & hackathons' },
            ].map((feat) => (
              <div key={feat.title} className="glass-card rounded-xl p-3.5 flex items-start gap-3">
                <feat.icon className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-white">{feat.title}</h3>
                  <p className="text-xs text-slate-400">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="glass-card rounded-2xl p-6 sm:p-8"
        >
          <div className="flex rounded-xl bg-slate-950/60 p-1 mb-6 border border-white/10">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${
                mode === 'login' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${
                mode === 'register' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-rose-500/15 border border-rose-500/30 px-4 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400"
              />
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Education</label>
                  <input
                    type="text"
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value)}
                    className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Role</label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-600/25 transition disabled:opacity-60"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-white/10">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={submitting}
              className="w-full rounded-xl bg-white/5 hover:bg-white/10 border border-purple-400/30 py-2.5 text-xs font-medium text-purple-200 transition"
            >
              Try Demo Student Account (demo@careerguide.ai)
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
