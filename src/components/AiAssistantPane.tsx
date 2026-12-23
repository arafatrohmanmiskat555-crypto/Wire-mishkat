import React, { useRef, useState } from 'react';
import { Send, Sparkles, Trash2 } from 'lucide-react';
import { apiRequest } from '../utils/api';

interface AiTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt: number;
}

const STARTERS = [
  'বাংলায় একটি সুন্দর শুভ সকালের মেসেজ লিখে দাও',
  'Summarize tips for saving mobile data on video calls',
  'Write a polite message to reschedule a meeting in Banglish',
  'Help me draft a group announcement for our weekend trip',
];

export function AiAssistantPane({ token }: { token: string }) {
  const [turns, setTurns] = useState<AiTurn[]>([]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  async function sendPrompt(textToSend: string) {
    const clean = textToSend.trim();
    if (!clean || loading) return;
    setError(null);

    const userTurn: AiTurn = {
      id: crypto.randomUUID(),
      role: 'user',
      text: clean,
      createdAt: Date.now(),
    };
    const nextTurns = [...turns, userTurn];
    setTurns(nextTurns);
    setPrompt('');
    setLoading(true);
    window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 30);

    try {
      const res = await apiRequest<{ reply: string }>('/api/ai/chat', {
        method: 'POST',
        token,
        body: {
          prompt: clean,
          history: turns.slice(-10).map((t) => ({ role: t.role, text: t.text })),
        },
      });
      setTurns((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'model',
          text: res.reply,
          createdAt: Date.now(),
        },
      ]);
      window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Wire AI could not respond.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="h-full flex flex-col mw-cosmic-bg text-slate-100 pb-20 lg:pb-0">
      <header className="h-16 px-5 bg-[#06091A]/90 backdrop-blur-xl border-b border-violet-500/25 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full mw-neon-btn text-white flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">Wire AI Assistant</h1>
            <p className="text-xs text-cyan-200/80">
              Ask questions, draft replies, summarize, or translate in Bengali, Banglish &amp; English
            </p>
          </div>
        </div>

        {turns.length > 0 && (
          <button
            type="button"
            onClick={() => setTurns([])}
            className="px-3 py-1.5 rounded-xl border border-white/15 bg-white/5 text-xs font-semibold text-slate-200 hover:bg-white/10 flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </header>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {turns.length === 0 ? (
          <div className="max-w-xl mx-auto py-10 space-y-6 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl mw-neon-card text-cyan-300 flex items-center justify-center">
              <Sparkles className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-white">
                Wire AI Smart Messaging Assistant
              </h2>
              <p className="text-sm text-slate-300">
                বাংলা, বাংলিশ অথবা ইংরেজিতে যেকোনো প্রশ্ন করুন বা মেসেজ ড্রাফট তৈরি করে নিন।
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendPrompt(s)}
                  className="p-3.5 rounded-xl mw-neon-card hover:brightness-110 text-xs font-medium text-slate-200 transition-all cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-3">
            {turns.map((turn) => (
              <div
                key={turn.id}
                className={`flex ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                    turn.role === 'user'
                      ? 'mw-neon-btn text-white rounded-br-sm'
                      : 'mw-neon-card text-slate-100 rounded-bl-sm'
                  }`}
                >
                  {turn.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="px-4 py-3 rounded-2xl mw-neon-card text-xs text-cyan-200">
                  Wire AI is thinking...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}

        {error && (
          <div className="max-w-3xl mx-auto p-3 rounded-xl bg-rose-500/15 border border-rose-400/50 text-xs text-rose-200">
            {error}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(prompt);
        }}
        className="p-4 bg-[#06091A]/90 backdrop-blur-xl border-t border-violet-500/25 flex items-center gap-2.5 shrink-0"
      >
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask Wire AI anything..."
          className="flex-1 px-4 py-2.5 rounded-full border border-violet-400/40 bg-black/40 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
        />
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="min-w-[44px] min-h-[44px] px-4 rounded-full mw-neon-btn disabled:opacity-50 text-white flex items-center justify-center cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
