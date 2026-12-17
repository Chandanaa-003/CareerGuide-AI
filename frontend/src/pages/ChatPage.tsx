import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Plus, Trash2, Sparkles, Bot, User as UserIcon } from 'lucide-react';
import { apiRequest } from '../api/client';
import { ChatMessage, ChatSession, ChatSessionSummary } from '../types';
import { FormattedText } from '../components/FormattedText';

const SUGGESTED_QUESTIONS = [
  'Which career is best for my skills?',
  'How can I become a Full Stack Developer?',
  'Create a 6-month placement preparation plan.',
  'What skills are required for an AI Engineer?',
  'Help me prepare for technical interviews.',
  'Suggest internships for freshers.',
];

export const ChatPage: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSessionSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadSessions = async () => {
    try {
      const list = await apiRequest<ChatSessionSummary[]>('/chat/sessions');
      setSessions(list);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const selectSession = async (id: number) => {
    setActiveSessionId(id);
    setError('');
    try {
      const detail = await apiRequest<ChatSession>(`/chat/sessions/${id}`);
      setMessages(detail.messages);
    } catch (err: any) {
      setError(err.message || 'Could not load session.');
    }
  };

  const handleNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setError('');
  };

  const handleDeleteSession = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    await apiRequest(`/chat/sessions/${id}`, { method: 'DELETE' });
    if (activeSessionId === id) {
      handleNewChat();
    }
    loadSessions();
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setError('');
    setInput('');
    setSending(true);

    const optimisticUser: ChatMessage = {
      id: Date.now(),
      session_id: activeSessionId || 0,
      role: 'user',
      content: trimmed,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);

    try {
      const res = await apiRequest<{
        session_id: number;
        title: string;
        user_message: ChatMessage;
        assistant_message: ChatMessage;
      }>('/chat/message', {
        method: 'POST',
        body: JSON.stringify({
          session_id: activeSessionId,
          message: trimmed,
        }),
      });
      setActiveSessionId(res.session_id);
      setMessages((prev) => [...prev.slice(0, -1), res.user_message, res.assistant_message]);
      loadSessions();
    } catch (err: any) {
      setError(err.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-1 lg:grid-cols-4 gap-5 h-[calc(100vh-8rem)] min-h-[560px]"
    >
      {/* Sessions Sidebar */}
      <div className="glass-card rounded-2xl p-4 flex flex-col overflow-hidden">
        <button
          onClick={handleNewChat}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 py-2.5 text-xs font-semibold text-white mb-4 shadow-md shadow-purple-600/20 transition"
        >
          <Plus className="h-4 w-4" />
          New Career Session
        </button>

        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1 mb-2">
          History
        </p>
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {sessions.length === 0 ? (
            <p className="text-xs text-slate-500 px-1">No previous conversations yet.</p>
          ) : (
            sessions.map((s) => (
              <div
                key={s.id}
                onClick={() => selectSession(s.id)}
                className={`group flex items-center justify-between rounded-xl px-3 py-2.5 cursor-pointer transition border ${
                  activeSessionId === s.id
                    ? 'bg-purple-600/20 border-purple-400/30 text-white'
                    : 'bg-white/5 border-transparent text-slate-300 hover:bg-white/10'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-medium truncate">{s.title}</p>
                </div>
                <button
                  onClick={(e) => handleDeleteSession(s.id, e)}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-400 transition"
                  title="Delete chat"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="lg:col-span-3 glass-card rounded-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-purple-500/20 border border-purple-400/30 flex items-center justify-center">
              <Bot className="h-4 w-4 text-purple-300" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">CareerGuide AI Mentor</h2>
              <p className="text-[11px] text-slate-400">
                Personalized advice on tech, engineering, business, govt jobs & higher ed
              </p>
            </div>
          </div>
        </div>

        {/* Messages or Welcome Screen */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto py-6">
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-purple-500/30 to-indigo-500/30 border border-purple-400/30 flex items-center justify-center mb-4">
                <Sparkles className="h-7 w-7 text-purple-300" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                How can I guide your career today?
              </h3>
              <p className="text-sm text-slate-400 mb-6">
                Ask me anything about choosing a career path, learning roadmaps, internships, placements, or higher studies.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="text-left rounded-xl bg-white/5 hover:bg-purple-600/20 border border-white/10 hover:border-purple-400/40 px-4 py-3 text-xs font-medium text-slate-200 transition"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' && (
                  <div className="h-8 w-8 rounded-lg bg-purple-600/25 border border-purple-400/30 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="h-4 w-4 text-purple-300" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm'
                      : 'bg-slate-950/60 border border-white/10 text-slate-200'
                  }`}
                >
                  {m.role === 'user' ? (
                    <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                  ) : (
                    <FormattedText content={m.content} />
                  )}
                </div>
                {m.role === 'user' && (
                  <div className="h-8 w-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0 mt-1">
                    <UserIcon className="h-4 w-4 text-indigo-300" />
                  </div>
                )}
              </div>
            ))
          )}

          {sending && (
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-purple-600/25 border border-purple-400/30 flex items-center justify-center">
                <Bot className="h-4 w-4 text-purple-300" />
              </div>
              <div className="rounded-2xl bg-slate-950/60 border border-white/10 px-4 py-3 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-purple-400 animate-bounce" />
                <span className="h-2 w-2 rounded-full bg-purple-400 animate-bounce [animation-delay:150ms]" />
                <span className="h-2 w-2 rounded-full bg-purple-400 animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && (
          <div className="mx-5 mb-2 rounded-xl bg-rose-500/15 border border-rose-500/30 px-3 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-white/10 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your career mentor anything..."
            className="flex-1 rounded-xl bg-slate-950/70 border border-white/10 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 transition"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </motion.div>
  );
};
