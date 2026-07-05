import { motion } from "motion/react";
import { Mic, ArrowRight } from "lucide-react";

interface HeroSectionProps {
  onStartTalking: () => void;
}

export default function HeroSection({ onStartTalking }: HeroSectionProps) {
  const scrollToAssistant = () => {
    onStartTalking();
    const element = document.getElementById("assistant");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative min-h-[90vh] flex flex-col lg:flex-row items-center justify-between px-6 md:px-12 lg:px-24 max-w-7xl mx-auto gap-12 pt-28 pb-16">
      {/* Text column */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex-1 text-left space-y-8 max-w-xl"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 tracking-wide uppercase shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          Next-Gen Conversational Intelligence
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.1]">
          Meet <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500">Nova AI</span>
        </h1>

        <p className="text-gray-400 text-lg md:text-xl leading-relaxed font-light">
          An ultra-smooth, futuristic voice companion. Experience responsive, organic conversation powered by the Web Speech API and Google Gemini. Whisper, speak, or type.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={scrollToAssistant}
            className="flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 text-white font-semibold shadow-[0_4px_20px_rgba(99,102,241,0.3)] hover:shadow-[0_4px_30px_rgba(99,102,241,0.5)] transition-all cursor-pointer group"
          >
            Start Talking
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </motion.button>

          <a
            href="#features"
            className="flex items-center justify-center px-8 py-4 rounded-xl border border-white/10 bg-white/5 text-gray-300 font-semibold hover:bg-white/10 hover:border-white/20 transition-all text-center"
          >
            Explore Features
          </a>
        </div>
      </motion.div>

      {/* Floating Glowing Orb column */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="flex-1 flex items-center justify-center relative w-full max-w-[450px] lg:max-w-none aspect-square lg:h-[500px]"
      >
        {/* Layer 1: Ambient soft shadow pulse */}
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute w-[280px] h-[280px] md:w-[350px] md:h-[350px] rounded-full bg-gradient-to-tr from-cyan-500 to-purple-600 blur-[80px]"
        />

        {/* Layer 2: Glowing outer ring */}
        <motion.div
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute w-[240px] h-[240px] md:w-[300px] md:h-[300px] rounded-full border border-dashed border-indigo-500/20"
        />

        {/* Layer 3: Secondary rotating ring */}
        <motion.div
          animate={{
            rotate: -360,
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute w-[200px] h-[200px] md:w-[250px] md:h-[250px] rounded-full border border-double border-cyan-400/10"
        />

        {/* Layer 4: Interactive Orb Core */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          onClick={scrollToAssistant}
          className="absolute w-[160px] h-[160px] md:w-[200px] md:h-[200px] rounded-full bg-gradient-to-tr from-[#120e2e] to-[#25184a] border border-white/10 flex items-center justify-center shadow-[inset_0_0_40px_rgba(99,102,241,0.2),0_10px_40px_rgba(0,0,0,0.5)] cursor-pointer group overflow-hidden"
        >
          {/* Internal rotating mesh */}
          <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 via-transparent to-purple-500/20 mix-blend-overlay opacity-80" />

          {/* Core glow */}
          <motion.div
            animate={{
              scale: [0.95, 1.08, 0.95],
              opacity: [0.7, 1, 0.7],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute inset-4 rounded-full bg-gradient-to-tr from-cyan-500/10 via-indigo-500/20 to-purple-500/10 blur-xl"
          />

          {/* Central Mic Icon */}
          <div className="relative z-10 flex flex-col items-center justify-center text-indigo-300 group-hover:text-cyan-300 transition-colors">
            <motion.div
              animate={{
                y: [0, -4, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Mic className="h-10 w-10 md:h-12 md:w-12 drop-shadow-[0_0_12px_rgba(99,102,241,0.5)]" />
            </motion.div>
            <span className="text-[10px] md:text-xs font-semibold tracking-widest uppercase text-gray-400 group-hover:text-white mt-2 transition-colors">
              TAP TO TALK
            </span>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
