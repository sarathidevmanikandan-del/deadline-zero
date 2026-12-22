import React, { useState } from 'react';
import { X, Send, Cpu } from 'lucide-react';

const QUICK_PROMPTS = [
  'Who are you, ZERO?',
  'What is the Red-Eye Anomaly?',
  'How do I escape this place?',
];

export default function ZeroCommsModal({
  open,
  onClose,
  chapter,
  timeRemaining,
  objective,
  onSpeakReply,
}) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([
    {
      role: 'zero',
      text: 'ZERO AI: Neural link open, Alex. Ask your question—time is finite.',
    },
  ]);

  if (!open) return null;

  const sendMessage = async (msgText) => {
    const trimmed = msgText.trim();
    if (!trimmed || loading) return;

    setHistory((prev) => [...prev, { role: 'alex', text: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/zero-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          chapter,
          timeRemaining,
          objective,
        }),
      });
      const data = await res.json();
      const reply = data.reply || 'ZERO AI: Signal interference detected. Stay on objective.';
      setHistory((prev) => [...prev, { role: 'zero', text: reply }]);
      onSpeakReply?.(reply.replace(/^ZERO AI:\s*/i, ''), 'ZERO AI');
    } catch {
      const fallback = 'ZERO AI: Local neural buffer active. Proceed to your next objective, Alex.';
      setHistory((prev) => [...prev, { role: 'zero', text: fallback }]);
      onSpeakReply?.(fallback.replace(/^ZERO AI:\s*/i, ''), 'ZERO AI');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl border border-cyan-500/40 bg-slate-950/95 shadow-2xl shadow-cyan-950/50">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2 font-mono text-sm text-cyan-400">
            <Cpu className="h-4 w-4" />
            <span>ZERO AI // CONTEXTUAL INTERFACE</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-64 space-y-2.5 overflow-y-auto p-4 text-sm">
          {history.map((item, idx) => (
            <div
              key={idx}
              className={`rounded-lg px-3 py-2 ${
                item.role === 'alex'
                  ? 'ml-8 bg-slate-800 text-slate-100'
                  : 'mr-8 border border-cyan-500/30 bg-cyan-950/40 text-cyan-200'
              }`}
            >
              {item.text}
            </div>
          ))}
          {loading && <div className="font-mono text-xs text-cyan-400 animate-pulse">ZERO AI is processing...</div>}
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-slate-800/80 px-4 pt-2.5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-500/50 hover:text-cyan-300 transition"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2 p-4"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask ZERO AI..."
            className="flex-1 rounded border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded bg-cyan-600 px-3.5 py-2 text-white hover:bg-cyan-500 disabled:opacity-50 transition"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
