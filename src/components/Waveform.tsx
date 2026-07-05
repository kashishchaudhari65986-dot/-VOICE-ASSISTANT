import { motion } from "motion/react";

interface WaveformProps {
  state: "idle" | "listening" | "processing" | "speaking";
  isWakeWordListening?: boolean;
}

export default function Waveform({ state, isWakeWordListening }: WaveformProps) {
  // Define bar counts for different modes
  const barCount = 15;

  if (state === "listening") {
    return (
      <div className="flex items-center justify-center gap-[4px] h-16 px-4">
        {[...Array(barCount)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              scaleY: [0.3, 1.2, 0.4, 1.5, 0.3],
            }}
            transition={{
              duration: 1.2 + (i % 3) * 0.2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.05,
            }}
            className="w-[3px] h-12 bg-gradient-to-t from-cyan-400 via-indigo-500 to-purple-500 rounded-full origin-center shadow-[0_0_10px_rgba(34,211,238,0.5)]"
          />
        ))}
      </div>
    );
  }

  if (state === "processing") {
    return (
      <div className="flex items-center justify-center gap-2 h-16">
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [-10, 10, -10],
              opacity: [0.4, 1, 0.4],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.2,
            }}
            className="w-4 h-4 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.6)]"
          />
        ))}
      </div>
    );
  }

  if (state === "speaking") {
    return (
      <div className="flex items-center justify-center gap-1.5 h-16">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              scaleY: [0.4, 1.1, 0.4],
            }}
            transition={{
              duration: 0.8 + (i % 2) * 0.15,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.08,
            }}
            className="w-1.5 h-8 bg-gradient-to-t from-indigo-500 to-purple-500 rounded-full origin-center shadow-[0_0_8px_rgba(168,85,247,0.4)]"
          />
        ))}
      </div>
    );
  }

  if (state === "idle" && isWakeWordListening) {
    return (
      <div className="flex items-center justify-center gap-1.5 h-16">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              scaleY: [1, 2.5, 1],
              opacity: [0.4, 0.9, 0.4]
            }}
            transition={{
              duration: 2.0,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.15,
            }}
            className="w-[3px] h-2 bg-cyan-400/60 rounded-full origin-center shadow-[0_0_6px_rgba(34,211,238,0.3)]"
          />
        ))}
      </div>
    );
  }

  // Idle fallback representation
  return (
    <div className="flex items-center justify-center h-16">
      <div className="flex items-center gap-1.5">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="w-[3px] h-1.5 bg-white/30 rounded-full"
          />
        ))}
      </div>
    </div>
  );
}
