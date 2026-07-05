import React from "react";
import { motion } from "motion/react";
import { MessageSquare, Volume2, Sparkles, Brain } from "lucide-react";

interface Feature {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
}

export default function FeaturesSection() {
  const features: Feature[] = [
    {
      title: "Natural Conversation",
      description: "Speak freely and contextually. Nova understands phrasing, nuances, and follow-ups without needing specific commands.",
      icon: MessageSquare,
      gradient: "from-blue-500/20 to-cyan-500/20",
    },
    {
      title: "Instant Voice Replies",
      description: "No more waiting. Experience zero-latency voice synthesis modeled to feel like real-time dynamic human speech.",
      icon: Volume2,
      gradient: "from-indigo-500/20 to-purple-500/20",
    },
    {
      title: "Smart Answers",
      description: "Powered by Gemini 3.5 Flash for state-of-the-art reasoning, creative brainstorming, coding aid, and direct knowledge.",
      icon: Sparkles,
      gradient: "from-purple-500/20 to-pink-500/20",
    },
    {
      title: "Always Learning",
      description: "Adapts to your feedback, conversational context, and preferences to build a highly optimized companion over time.",
      icon: Brain,
      gradient: "from-pink-500/20 to-blue-500/20",
    },
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const cardVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  return (
    <section id="features" className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 tracking-wider uppercase">
            Capabilities
          </span>
          <h2 className="mt-4 text-3xl md:text-5xl font-bold text-white tracking-tight">
            Designed for the <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500">Next Generation</span>
          </h2>
          <p className="mt-4 text-gray-400 max-w-2xl mx-auto text-base md:text-lg">
            Nova AI leverages state-of-the-art Web Speech processing and Google's powerful Gemini model to build an immersive conversational ecosystem.
          </p>
        </motion.div>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
      >
        {features.map((feature, idx) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={idx}
              variants={cardVariants}
              whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
              className="relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.03] p-8 backdrop-blur-md transition-shadow hover:shadow-[0_0_30px_rgba(99,102,241,0.15)] hover:border-white/10 group"
            >
              {/* Highlight backdrop */}
              <div className={`absolute -right-20 -top-20 w-40 h-40 rounded-full bg-gradient-to-br ${feature.gradient} blur-3xl opacity-50 group-hover:opacity-100 transition-opacity duration-500`} />

              <div className="relative z-10">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-indigo-400 group-hover:text-cyan-400 group-hover:bg-indigo-500/10 transition-colors duration-300">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
