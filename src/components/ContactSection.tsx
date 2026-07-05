import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, CheckCircle, Mail, MapPin, Globe } from "lucide-react";

export default function ContactSection() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    
    setSubmitting(true);
    // Simulate premium backend submission
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setForm({ name: "", email: "", message: "" });
    }, 1200);
  };

  return (
    <section id="contact" className="py-24 px-6 md:px-12 max-w-7xl mx-auto scroll-mt-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-white/[0.01] border border-white/5 rounded-3xl p-8 md:p-12 backdrop-blur-xl">
        
        {/* Left side: Information */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-8 text-left">
          <div className="space-y-6">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              TRANSMISSION LINK
            </span>
            <h3 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
              Connect with the <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500">Nova Lab</span>
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
              Have questions regarding custom API configurations, corporate licensing, or bespoke model fine-tuning? Deliver a frequency, and our neural response agents will match you instantly.
            </p>
          </div>

          <div className="space-y-4 text-xs text-gray-400">
            <div className="flex items-center gap-3">
              <Mail className="h-4.5 w-4.5 text-indigo-400" />
              <span>telemetry@nova-synapse.ai</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-4.5 w-4.5 text-indigo-400" />
              <span>Infinite Loop, Silicon Valley, CA</span>
            </div>
            <div className="flex items-center gap-3">
              <Globe className="h-4.5 w-4.5 text-indigo-400" />
              <span>https://nova-synapse.ai</span>
            </div>
          </div>
        </div>

        {/* Right side: Form */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {!submitted ? (
              <motion.form
                key="contact-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="space-y-5 text-left"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Identifier Name</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your name"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-indigo-500/50 rounded-xl px-4 py-3 text-xs text-white focus:outline-none transition-all placeholder-gray-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Communication Channel</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="Your email address"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-indigo-500/50 rounded-xl px-4 py-3 text-xs text-white focus:outline-none transition-all placeholder-gray-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Inquiry Package (Message)</label>
                  <textarea
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Enter details on your voice requirements..."
                    className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-indigo-500/50 rounded-xl px-4 py-3 text-xs text-white focus:outline-none transition-all placeholder-gray-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 disabled:opacity-50 text-white font-semibold rounded-xl text-xs tracking-wider uppercase shadow-lg shadow-indigo-600/10 cursor-pointer flex items-center justify-center gap-2 transition-all"
                >
                  {submitting ? "Processing Link..." : "Transmit Signal"}
                  <Send className="h-3.5 w-3.5" />
                </button>
              </motion.form>
            ) : (
              <motion.div
                key="success-message"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center p-8 border border-emerald-500/20 bg-emerald-500/5 rounded-2xl"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 animate-bounce">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <h4 className="text-white font-bold text-lg mb-2">Transmission Received</h4>
                <p className="text-gray-400 text-sm max-w-sm">
                  Your communication frequency has been recorded securely inside our telemetry deck. A neural response agent will reach back shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-6 px-5 py-2 text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 rounded-xl transition-colors cursor-pointer"
                >
                  Transmit New Message
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
