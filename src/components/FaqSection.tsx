import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDown, HelpCircle } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs: FaqItem[] = [
    {
      question: "How does the Real-Time voice recognition work?",
      answer: "Nova leverages the native HTML5 Web Speech API (specifically SpeechRecognition) directly in the browser. When you click the microphone orb, voice packets are converted into highly accurate text strings on-the-fly and processed locally, requiring zero external server bandwidth for transcription.",
    },
    {
      question: "Is my microphone data secure or recorded?",
      answer: "We treat privacy as a fundamental human right. Raw voice audio never leaves your device. It is translated to text inside your local browser memory. The text transcriptions are sent over secure encrypted HTTPS connections to process reasoning inside Gemini models, but are never recorded or stored.",
    },
    {
      question: "What voice command shortcuts are supported?",
      answer: "Nova supports powerful native shortcuts! Try saying 'search google for [query]', 'open youtube', 'open maps', 'what time is it', 'weather in Chicago', 'calculate 25 * 40', 'save note buy milk', or 'read saved notes'. All notes and reminders are stored securely in your LocalStorage.",
    },
    {
      question: "Can I adjust Nova's voice or turn off voice playback entirely?",
      answer: "Absolutely! Use the settings menu in the navigation bar to select from your operating system's custom installed text-to-speech voices. You can also adjust speech playback speeds, or click the mute icon in the header to turn off text-to-speech completely and use Nova as a silent keyboard assistant.",
    },
    {
      question: "Why do I get a permission error on my microphone?",
      answer: "Microphone permissions must be authorized to let the browser convert speech to text. If denied, look for the little camera/mic icon inside your browser address bar to reset permissions for this website, or use the convenient keyboard typing fallback.",
    },
  ];

  return (
    <section id="faq" className="py-24 px-6 md:px-12 max-w-4xl mx-auto scroll-mt-10">
      <div className="text-center mb-16">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            COMMON INQUIRIES
          </span>
          <h2 className="mt-4 text-3xl md:text-4xl font-bold text-white tracking-tight">
            Frequently Asked <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500">Questions</span>
          </h2>
          <p className="mt-3 text-gray-400 text-sm md:text-base">
            Everything you need to know to harness the true potential of the Nova AI interactive interface.
          </p>
        </motion.div>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="border border-white/5 bg-white/[0.01] hover:bg-white/[0.02] rounded-2xl overflow-hidden transition-all duration-200"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-6 py-5 flex justify-between items-center text-left text-white font-semibold text-sm md:text-base hover:text-cyan-400 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <HelpCircle className="h-4.5 w-4.5 text-indigo-400 shrink-0" />
                  <span>{faq.question}</span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${isOpen ? "rotate-180 text-cyan-400" : ""}`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                  >
                    <div className="px-6 pb-6 pt-1 border-t border-white/5 text-gray-400 text-xs md:text-sm leading-relaxed">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
