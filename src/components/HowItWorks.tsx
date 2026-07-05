import React from "react";
import { motion } from "motion/react";
import { Mic, Cpu, MessageSquareText } from "lucide-react";

interface Step {
  number: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  shadow: string;
}

export default function HowItWorks() {
  const steps: Step[] = [
    {
      number: "01",
      title: "Speak",
      description: "Press the animated mic button to begin listening. Voice input is parsed instantly in your browser via SpeechRecognition.",
      icon: Mic,
      color: "text-blue-400 bg-blue-500/10 border-blue-500/20",
      shadow: "shadow-blue-500/10",
    },
    {
      number: "02",
      title: "Process",
      description: "Transcribed text is processed on the server-side with Gemini 3.5 Flash to generate a natural, contextual reply.",
      icon: Cpu,
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
      shadow: "shadow-indigo-500/10",
    },
    {
      number: "03",
      title: "Respond",
      description: "Nova synthesizes the text into an organic, natural-sounding voice while printing the responses in the interactive panel.",
      icon: MessageSquareText,
      color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
      shadow: "shadow-purple-500/10",
    },
  ];

  return (
    <section id="how-it-works" className="py-24 px-6 md:px-12 bg-white/[0.01] border-y border-white/5 backdrop-blur-3xl">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 tracking-wider uppercase">
              The Engine
            </span>
            <h2 className="mt-4 text-3xl md:text-5xl font-bold text-white tracking-tight">
              Simple. Instant. <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500">Intelligent.</span>
            </h2>
            <p className="mt-4 text-gray-400 max-w-2xl mx-auto text-base">
              Nova streamlines voice interactions in three synchronized stages, delivering low-latency real-time voice intelligence.
            </p>
          </motion.div>
        </div>

        <div className="relative">
          {/* Connecting line for desktop */}
          <div className="hidden lg:block absolute top-[30%] left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-blue-500/30 via-indigo-500/30 to-purple-500/30 -z-10" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 relative z-10">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, delay: idx * 0.2 }}
                  className="relative group flex flex-col items-center text-center p-8 rounded-2xl border border-white/5 bg-black/20 hover:border-white/10 transition-colors"
                >
                  {/* Step Number Badge */}
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 flex items-center justify-center px-4 py-1.5 rounded-full text-xs font-bold font-mono tracking-widest bg-gray-950 border border-white/10 text-gray-400 group-hover:text-cyan-400 group-hover:border-cyan-500/30 transition-colors shadow-lg">
                    STAGE {step.number}
                  </span>

                  <div className={`mt-4 mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border ${step.color} ${step.shadow} shadow-lg transition-transform duration-300 group-hover:scale-110`}>
                    <Icon className="h-8 w-8" />
                  </div>

                  <h3 className="text-2xl font-semibold text-white mb-4">
                    {step.title}
                  </h3>

                  <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
