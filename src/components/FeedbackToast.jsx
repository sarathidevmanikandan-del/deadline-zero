import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

const STYLE_MAP = {
  success: {
    border: 'border-emerald-400/40',
    bg: 'bg-emerald-950/75',
    text: 'text-emerald-200',
    Icon: CheckCircle2,
  },
  warning: {
    border: 'border-amber-400/45',
    bg: 'bg-amber-950/75',
    text: 'text-amber-200',
    Icon: AlertTriangle,
  },
  error: {
    border: 'border-rose-500/50',
    bg: 'bg-rose-950/80',
    text: 'text-rose-200',
    Icon: XCircle,
  },
  info: {
    border: 'border-cyan-400/40',
    bg: 'bg-slate-900/85',
    text: 'text-cyan-100',
    Icon: Info,
  },
};

export default function FeedbackToast({ feedback }) {
  if (!feedback?.message) return null;
  const cfg = STYLE_MAP[feedback.type] || STYLE_MAP.info;
  const Icon = cfg.Icon;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={feedback.id}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2 }}
        className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm backdrop-blur-md shadow-lg ${cfg.border} ${cfg.bg} ${cfg.text}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="font-medium tracking-wide">{feedback.message}</span>
      </motion.div>
    </AnimatePresence>
  );
}
