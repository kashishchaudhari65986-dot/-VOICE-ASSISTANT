import React from "react";
import { motion } from "motion/react";
import { Shield, Zap, RefreshCw, Layers } from "lucide-react";

export default function BenefitsSection() {
  const benefits = [
    {
      title: "Bank-Grade Encryption",
      description: "All voice data packets are anonymized, synthesized on-the-fly, and secured using custom end-to-end TLS tunnels.",
      icon: Shield,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Sub-Millisecond Execution",
      description: "Engineered with optimized pipeline routing to return responses instantly, mimicking the natural flow of real face-to-face interaction.",
      icon: Zap,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
    {
      title: "Cross-Device State Sync",
      description: "Synchronize conversations, custom notes, and local reminders securely without losing context, across all web-enabled viewports.",
      icon: RefreshCw,
      color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    },
    {
      title: "Custom Synapse Architecture",
      description: "Nova adapts seamlessly. Deep neural layers model conversational tone, learning optimal vocabulary based on your speech patterns.",
      icon: Layers,
      color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    },
  ];

  return (
    <section id="benefits" className="py-24 px-6 md:px-12 max-w-7xl mx-auto scroll-mt-10">
      <div className="text-center mb-16">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-pink-500/10 text-pink-400 border border-pink-500/20">
            SYSTEM ADVANTAGES
          </span>
          <h2 className="mt-4 text-3xl md:text-5xl font-bold text-white tracking-tight">
            Why choose <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500">Nova Intelligence</span>
          </h2>
          <p className="mt-4 text-gray-400 max-w-2xl mx-auto text-sm md:text-base">
            Designed for high performance, maximum safety, and delightful user experiences, Nova outperforms standard interfaces in every category.
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {benefits.map((b, idx) => {
          const Icon = b.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="p-8 bg-white/[0.02] border border-white/5 rounded-3xl flex gap-6 items-start hover:bg-white/[0.04] hover:border-white/10 transition-all duration-300 group"
            >
              <div className={`p-4 rounded-2xl border shrink-0 ${b.color} group-hover:scale-105 transition-transform duration-300`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-white font-bold text-lg mb-2">{b.title}</h4>
                <p className="text-gray-400 text-sm leading-relaxed">{b.description}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
