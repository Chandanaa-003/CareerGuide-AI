import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Search, Bookmark, BookmarkCheck, ExternalLink, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../api/client';
import { OpportunityItem } from '../types';

const CATEGORIES = [
  'All',
  'Job & Internship Portal',
  'Hackathon',
  'Internship / Open Source',
  'Certification',
  'Government & Public Sector',
];

export const OpportunitiesPage: React.FC = () => {
  const [items, setItems] = useState<OpportunityItem[]>([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOpportunities = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category);
      if (search.trim()) params.set('search', search.trim());
      const res = await apiRequest<OpportunityItem[]>(`/opportunities?${params.toString()}`);
      setItems(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOpportunities();
  }, [category]);

  const toggleSave = async (opp: OpportunityItem) => {
    if (opp.is_saved) {
      await apiRequest(`/opportunities/saved/${opp.opportunity_id}`, { method: 'DELETE' });
    } else {
      await apiRequest('/opportunities/save', {
        method: 'POST',
        body: JSON.stringify({
          opportunity_id: opp.opportunity_id,
          title: opp.title,
          category: opp.category,
          platform: opp.platform,
          url: opp.url,
          description: opp.description,
        }),
      });
    }
    setItems((prev) =>
      prev.map((i) => (i.opportunity_id === opp.opportunity_id ? { ...i, is_saved: !i.is_saved } : i))
    );
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-purple-300 mb-1">
            <Briefcase className="h-4 w-4" />
            Verified Career Opportunities
          </div>
          <h2 className="text-2xl font-bold text-white">Trusted Job Portals, Hackathons & Certifications</h2>
          <p className="text-sm text-slate-300 mt-1 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            We only link to verified official platforms—never fabricated job listings.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition ${
                category === cat
                  ? 'bg-purple-600 text-white border-purple-400'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadOpportunities();
          }}
          className="flex items-center gap-2"
        >
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search platforms..."
              className="rounded-xl bg-slate-950/60 border border-white/10 pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-white/10 hover:bg-white/15 px-3 py-2 text-xs font-medium text-white"
          >
            Filter
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-purple-400 border-t-transparent" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((opp) => (
            <div key={opp.opportunity_id} className="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-lg bg-purple-500/15 border border-purple-400/25 px-2.5 py-1 text-[11px] font-medium text-purple-200">
                    {opp.category}
                  </span>
                  <button
                    onClick={() => toggleSave(opp)}
                    className={`rounded-lg p-1.5 transition ${
                      opp.is_saved
                        ? 'bg-purple-500/20 text-purple-300'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                    title={opp.is_saved ? 'Remove bookmark' : 'Save to dashboard'}
                  >
                    {opp.is_saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                </div>
                <h3 className="text-base font-bold text-white">{opp.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{opp.description}</p>
                {opp.tags && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {opp.tags.map((t) => (
                      <span key={t} className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-slate-400">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <a
                href={opp.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600/80 to-indigo-600/80 hover:from-purple-500 hover:to-indigo-500 py-2 text-xs font-semibold text-white transition"
              >
                Visit {opp.platform}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};
