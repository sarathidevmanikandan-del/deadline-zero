import { motion } from 'framer-motion';

export default function BackgroundFX({ reducedMotion = false }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {/* Base deep gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#0f1b3d_0%,_#050814_55%,_#02040a_100%)]" />

      {/* Cyber grid */}
      <div className="absolute inset-0 grid-bg opacity-55" />

      {/* Animated electric blue orb */}
      <motion.div
        animate={
          reducedMotion
            ? undefined
            : { x: [0, 40, -20, 0], y: [0, -30, 20, 0], scale: [1, 1.08, 0.96, 1] }
        }
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-cyan-500/15 blur-[110px]"
      />

      {/* Animated neon purple orb */}
      <motion.div
        animate={
          reducedMotion
            ? undefined
            : { x: [0, -45, 25, 0], y: [0, 35, -25, 0], scale: [1, 0.94, 1.1, 1] }
        }
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-32 -right-24 h-[28rem] w-[28rem] rounded-full bg-purple-600/18 blur-[120px]"
      />
    </div>
  );
}
