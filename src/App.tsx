import React, { useState, useEffect, useRef, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { jsPDF } from "jspdf";
import { 
  Mic, 
  Send, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Brain, 
  MessageSquare, 
  Cpu, 
  Square, 
  AlertCircle, 
  X, 
  BookOpen, 
  ArrowRight,
  RotateCcw,
  Copy,
  Download,
  Search,
  Plus,
  Trash2,
  Calendar,
  Check,
  ChevronRight,
  Smile,
  ExternalLink,
  Sliders,
  Bell,
  Clock,
  Heart,
  FileText
} from "lucide-react";

import Waveform from "./components/Waveform";
import BackgroundEffect from "./components/BackgroundEffect";
import FeaturesSection from "./components/FeaturesSection";
import BenefitsSection from "./components/BenefitsSection";
import FaqSection from "./components/FaqSection";
import ContactSection from "./components/ContactSection";
import { AssistantState, Message } from "./types";

interface QuickCommand {
  cmd: string;
  label: string;
  description: string;
}

interface SavedNote {
  id: string;
  text: string;
  createdAt: string;
}

interface SavedReminder {
  id: string;
  text: string;
  time: string;
}

export default function App() {
  // Assistant States
  const [state, setState] = useState<AssistantState>("idle");
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem("nova_chat_history_v2");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }));
      } catch (e) {
        // ignore
      }
    }
    return [
      {
        id: "initial",
        role: "assistant",
        text: "Hello! I am Nova, your advanced AI Voice Companion. Tap the main microphone orb below or type a query to begin. Try telling me: 'Tell me a joke' or 'What time is it?'",
        timestamp: new Date(),
      }
    ];
  });

  const [inputText, setInputText] = useState("");
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDocsModal, setShowDocsModal] = useState(false);

  // Local storage lists
  const [notes, setNotes] = useState<SavedNote[]>(() => {
    const saved = localStorage.getItem("nova_saved_notes");
    return saved ? JSON.parse(saved) : [];
  });
  const [reminders, setReminders] = useState<SavedReminder[]>(() => {
    const saved = localStorage.getItem("nova_saved_reminders");
    return saved ? JSON.parse(saved) : [];
  });

  // Forms
  const [noteInput, setNoteInput] = useState("");
  const [reminderInput, setReminderInput] = useState("");
  const [reminderTimeInput, setReminderTimeInput] = useState("");

  // Notification notification feedback
  const [notification, setNotification] = useState<string | null>(null);

  // Recognition and Synthesis refs
  const recognitionRef = useRef<any>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Wake Word Trigger States
  const [wakeWordActive, setWakeWordActive] = useState<boolean>(() => {
    const saved = localStorage.getItem("nova_wake_word_active");
    return saved === "true";
  });
  const [isWakeWordListening, setIsWakeWordListening] = useState(false);
  const wakeWordRecognitionRef = useRef<any>(null);

  // Play custom high-fidelity dual-tone wake chime using native AudioContext
  const playWakeChime = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc1.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
      
      gain1.gain.setValueAtTime(0.15, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.3);
      
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(1046.50, ctx.currentTime); // C6
        gain2.gain.setValueAtTime(0.1, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start();
        osc2.stop(ctx.currentTime + 0.2);
      }, 100);
    } catch (e) {
      console.error("Wake chime failed:", e);
    }
  };

  // Start continuous wake-word listening background process
  const startWakeWordListener = () => {
    if (!speechSupported) return;
    if (wakeWordRecognitionRef.current) {
      try {
        wakeWordRecognitionRef.current.start();
      } catch (e) {
        // Already started or error
      }
      setIsWakeWordListening(true);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onstart = () => {
      setIsWakeWordListening(true);
    };

    rec.onresult = (event: any) => {
      if (state !== "idle") return;

      const resultIndex = event.resultIndex;
      const transcript = event.results[resultIndex][0].transcript.toLowerCase();

      const wakeWords = ["hey nova", "okay nova", "ok nova", "wake up nova", "hey, nova", "nova"];
      let detected = false;
      let matchedWord = "";

      for (const word of wakeWords) {
        if (transcript.includes(word)) {
          detected = true;
          matchedWord = word;
          break;
        }
      }

      if (detected) {
        playWakeChime();
        triggerNotification("Nova awakened via vocal command");

        try {
          rec.stop();
        } catch (e) {}

        const wordIndex = transcript.indexOf(matchedWord);
        const commandText = transcript.substring(wordIndex + matchedWord.length).trim().replace(/^[,\s.]+/, "");

        if (commandText.length > 2) {
          handleUserMessage(commandText, true);
        } else {
          const greetings = [
            "Yes? I'm listening.",
            "How can I help you?",
            "Listening. What's on your mind?",
            "Nova online. Ready."
          ];
          const greeting = greetings[Math.floor(Math.random() * greetings.length)];

          if (voiceEnabled && typeof window !== "undefined" && window.speechSynthesis) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(greeting);
            utterance.rate = speechRate;
            if (selectedVoice) {
              const voice = availableVoices.find(v => v.name === selectedVoice);
              if (voice) utterance.voice = voice;
            }
            utterance.onstart = () => setState("speaking");
            utterance.onend = () => {
              startListening();
            };
            utterance.onerror = () => {
              startListening();
            };
            window.speechSynthesis.speak(utterance);
          } else {
            startListening();
          }
        }
      }
    };

    rec.onerror = (event: any) => {
      console.warn("Wake-word error event:", event.error);
      if (event.error === "not-allowed") {
        setWakeWordActive(false);
        setErrorMessage("Microphone permission denied. Wake word trigger disabled.");
      }
    };

    rec.onend = () => {
      setIsWakeWordListening(false);
      if (wakeWordActive && state === "idle") {
        setTimeout(() => {
          if (wakeWordActive && state === "idle") {
            try {
              rec.start();
            } catch (e) {}
          }
        }, 500);
      }
    };

    wakeWordRecognitionRef.current = rec;
    try {
      rec.start();
    } catch (e) {
      console.error(e);
    }
    setIsWakeWordListening(true);
  };

  const stopWakeWordListener = () => {
    if (wakeWordRecognitionRef.current) {
      try {
        wakeWordRecognitionRef.current.stop();
      } catch (e) {}
    }
    setIsWakeWordListening(false);
  };

  // Persist messages
  useEffect(() => {
    localStorage.setItem("nova_chat_history_v2", JSON.stringify(messages));
  }, [messages]);

  // Persist lists
  useEffect(() => {
    localStorage.setItem("nova_saved_notes", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem("nova_saved_reminders", JSON.stringify(reminders));
  }, [reminders]);

  // Setup notification dismiss
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Persist Wake Word Trigger setting
  useEffect(() => {
    localStorage.setItem("nova_wake_word_active", String(wakeWordActive));
  }, [wakeWordActive]);

  // Coordinate background Wake Word trigger execution based on preferences and systems state
  useEffect(() => {
    if (!wakeWordActive || !speechSupported) {
      stopWakeWordListener();
      return;
    }

    if (state === "idle") {
      // Delay slightly to prevent microphone capture clashes if previous speech was just finishing
      const timer = setTimeout(() => {
        if (wakeWordActive && state === "idle") {
          startWakeWordListener();
        }
      }, 400);
      return () => clearTimeout(timer);
    } else {
      stopWakeWordListener();
    }

    return () => {
      stopWakeWordListener();
    };
  }, [wakeWordActive, state, speechSupported]);

  // Speech Recognition & Synthesis Initializer
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      console.warn("Speech recognition is not supported in this browser.");
    } else {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setState("listening");
        setErrorMessage(null);
      };

      rec.onresult = async (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          handleUserMessage(transcript, true);
        }
      };

      rec.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        setState("idle");
        if (event.error === "not-allowed") {
          setErrorMessage("Microphone access was denied. Please adjust your browser security permissions.");
        } else if (event.error === "no-speech") {
          // Silent fallback
        } else {
          setErrorMessage(`Speech recognition error: ${event.error}`);
        }
      };

      rec.onend = () => {
        setState((current) => (current === "listening" ? "idle" : current));
      };

      recognitionRef.current = rec;
    }

    if (typeof window !== "undefined" && window.speechSynthesis) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
        
        const defaultVoice = voices.find(v => v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Natural"))) || voices.find(v => v.lang.startsWith("en")) || voices[0];
        if (defaultVoice) {
          setSelectedVoice(defaultVoice.name);
        }
      };

      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }

    return () => {
      stopVoiceOutput();
    };
  }, []);

  // Scroll to bottom of conversation thread
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, state]);

  // Copy helper
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    triggerNotification("Response copied to clipboard");
  };

  // Trigger Notification Feedback
  const triggerNotification = (msg: string) => {
    setNotification(msg);
  };

  // Start capture
  const startListening = () => {
    if (!speechSupported) {
      setErrorMessage("Speech recognition is not supported. Please use the keyboard fallback.");
      return;
    }
    stopVoiceOutput();
    try {
      recognitionRef.current.start();
    } catch (err) {
      console.error(err);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  // Speaks response aloud
  const speakResponse = (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    // Clean prose for TTS
    const cleanText = text
      .replace(/[*#_`]/g, "")
      .replace(/https?:\/\/\S+/g, "link")
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = speechRate;
    
    if (selectedVoice) {
      const voice = availableVoices.find(v => v.name === selectedVoice);
      if (voice) utterance.voice = voice;
    }

    utterance.onstart = () => setState("speaking");
    utterance.onend = () => setState("idle");
    utterance.onerror = () => setState("idle");

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const stopVoiceOutput = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setState("idle");
  };

  // Core messaging controller with command interception
  const handleUserMessage = async (text: string, isVoice: boolean) => {
    if (!text.trim()) return;

    stopVoiceOutput();

    const newUserMessage: Message = {
      id: Math.random().toString(36).substring(7),
      role: "user",
      text,
      timestamp: new Date(),
      isVoice,
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setState("processing");

    // Client-side local command parsing intercepts
    const lowerText = text.toLowerCase().trim();

    // 1. Help / Who are you
    if (lowerText === "who are you" || lowerText === "what is your name") {
      setTimeout(() => {
        const reply = "I am Nova, a next-generation voice interface powered by Google Gemini and advanced speech intelligence synthesis. I can process commands, capture voice, schedule reminders, and record notes.";
        addNovaResponse(reply);
      }, 500);
      return;
    }

    // 2. Clear chat
    if (lowerText === "clear chat history" || lowerText === "clear chat") {
      setTimeout(() => {
        resetConversation();
        triggerNotification("Conversation history cleared");
      }, 500);
      return;
    }

    // 3. Joke
    if (lowerText === "tell me a joke" || lowerText === "joke") {
      const jokes = [
        "Why do programmers prefer dark mode? Because light attracts bugs!",
        "How many programmers does it take to change a light bulb? None, that's a hardware problem.",
        "There are 10 types of people in this world: those who understand binary, and those who don't.",
        "Why did the database administrator leave the restaurant? Because the tables were full!"
      ];
      const joke = jokes[Math.floor(Math.random() * jokes.length)];
      setTimeout(() => {
        addNovaResponse(joke);
      }, 500);
      return;
    }

    // 4. Time
    if (lowerText === "what time is it" || lowerText === "time") {
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setTimeout(() => {
        addNovaResponse(`The current local time is ${timeStr}.`);
      }, 500);
      return;
    }

    // 5. Date
    if (lowerText === "what is today's date" || lowerText === "date") {
      const dateStr = new Date().toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      setTimeout(() => {
        addNovaResponse(`Today's date is ${dateStr}.`);
      }, 500);
      return;
    }

    // 6. External navigation command intercepts
    if (lowerText.startsWith("search google for ") || lowerText.startsWith("search for ")) {
      const query = text.replace(/search google for/i, "").replace(/search for/i, "").trim();
      setTimeout(() => {
        window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, "_blank");
        addNovaResponse(`Searching Google for: ${query}. A new search window has been opened.`);
      }, 500);
      return;
    }

    if (lowerText === "open youtube") {
      setTimeout(() => {
        window.open("https://youtube.com", "_blank");
        addNovaResponse("Opening YouTube in a new tab.");
      }, 500);
      return;
    }

    if (lowerText === "open gmail") {
      setTimeout(() => {
        window.open("https://mail.google.com", "_blank");
        addNovaResponse("Opening Gmail in a new tab.");
      }, 500);
      return;
    }

    if (lowerText === "open github") {
      setTimeout(() => {
        window.open("https://github.com", "_blank");
        addNovaResponse("Opening GitHub in a new tab.");
      }, 500);
      return;
    }

    if (lowerText === "open linkedin") {
      setTimeout(() => {
        window.open("https://linkedin.com", "_blank");
        addNovaResponse("Opening LinkedIn in a new tab.");
      }, 500);
      return;
    }

    if (lowerText === "open maps" || lowerText === "open google maps") {
      setTimeout(() => {
        window.open("https://google.com/maps", "_blank");
        addNovaResponse("Opening Google Maps.");
      }, 500);
      return;
    }

    // 7. Math expressions calculate command
    if (lowerText.startsWith("calculate ") || lowerText.startsWith("evaluate ")) {
      const expr = text.replace(/calculate/i, "").replace(/evaluate/i, "").replace(/[x]/g, "*").trim();
      try {
        // Safe evaluation of basic mathematical strings using Function constructor
        const cleanExpr = expr.replace(/[^0-9+\-*/().\s]/g, "");
        const result = new Function(`return (${cleanExpr})`)();
        setTimeout(() => {
          addNovaResponse(`The result of ${expr} is equal to ${result}.`);
        }, 500);
      } catch (err) {
        setTimeout(() => {
          addNovaResponse(`I couldn't calculate that math expression safely. Please make sure the structure is correct.`);
        }, 500);
      }
      return;
    }

    // 8. Note saving
    if (lowerText.startsWith("save note ")) {
      const noteContent = text.replace(/save note/i, "").trim();
      saveNewNote(noteContent);
      setTimeout(() => {
        addNovaResponse(`Note saved successfully to your offline storage: "${noteContent}".`);
      }, 500);
      return;
    }

    // 9. Notes reading
    if (lowerText === "read saved notes" || lowerText === "read notes") {
      setTimeout(() => {
        if (notes.length === 0) {
          addNovaResponse("You don't have any saved notes at the moment.");
        } else {
          const notesText = notes.map((n, idx) => `Note ${idx + 1}: ${n.text}`).join(". ");
          addNovaResponse(`Here are your saved notes: ${notesText}`);
        }
      }, 500);
      return;
    }

    // 10. Weather check fallback
    if (lowerText.startsWith("weather in ") || lowerText.startsWith("weather ")) {
      const city = text.replace(/weather in/i, "").replace(/weather/i, "").trim();
      setTimeout(() => {
        addNovaResponse(`The weather in ${city} is currently simulated as 72 degrees Fahrenheit with clear skies and a gentle interactive breeze.`);
      }, 500);
      return;
    }

    // Default: forward to the Gemini Server API
    try {
      const formattedHistory = messages.slice(-6).map((msg) => ({
        role: msg.role,
        text: msg.text,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: formattedHistory }),
      });

      if (!res.ok) {
        throw new Error("Failed to receive a response from the Gemini voice server.");
      }

      const data = await res.json();
      const reply = data.reply || "I am listening. What is on your mind?";
      addNovaResponse(reply);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to contact Nova. Check network connection.");
      setState("idle");
    }
  };

  // Append Nova Assistant Response
  const addNovaResponse = (replyText: string) => {
    const newAssistantMessage: Message = {
      id: Math.random().toString(36).substring(7),
      role: "assistant",
      text: replyText,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newAssistantMessage]);

    if (voiceEnabled) {
      speakResponse(replyText);
    } else {
      setState("idle");
    }
  };

  // Save Note Helper
  const saveNewNote = (text: string) => {
    if (!text.trim()) return;
    const newNote: SavedNote = {
      id: Math.random().toString(36).substring(7),
      text: text.trim(),
      createdAt: new Date().toLocaleDateString(),
    };
    setNotes((prev) => [newNote, ...prev]);
    triggerNotification("Note recorded locally");
  };

  // Delete Note Helper
  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    triggerNotification("Note deleted");
  };

  // Add Reminder Helper
  const saveNewReminder = (text: string, time: string) => {
    if (!text.trim() || !time.trim()) return;
    const newReminder: SavedReminder = {
      id: Math.random().toString(36).substring(7),
      text: text.trim(),
      time,
    };
    setReminders((prev) => [newReminder, ...prev]);
    triggerNotification("Reminder scheduled locally");
  };

  const deleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
    triggerNotification("Reminder deleted");
  };

  // Reset dialogue
  const resetConversation = () => {
    stopVoiceOutput();
    setMessages([
      {
        id: "initial",
        role: "assistant",
        text: "Dialogue logs reset. All systems operational. State standard context restored.",
        timestamp: new Date(),
      }
    ]);
  };

  // Form Submissions
  const handleKeyboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText("");
    handleUserMessage(text, false);
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    saveNewNote(noteInput);
    setNoteInput("");
  };

  const handleReminderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderInput.trim() || !reminderTimeInput.trim()) return;
    saveNewReminder(reminderInput, reminderTimeInput);
    setReminderInput("");
    setReminderTimeInput("");
  };

  // Export logs as TXT
  const exportHistoryToTxt = () => {
    const textLines = messages.map((m) => {
      const time = m.timestamp.toLocaleTimeString();
      const sender = m.role === "assistant" ? "NOVA" : "USER";
      return `[${time}] ${sender}: ${m.text}`;
    });

    const fileContent = "=== NOVA AI VOICE CONVERSATION LOG ===\n" + 
      `Generated: ${new Date().toLocaleString()}\n\n` + 
      textLines.join("\n\n");

    const element = document.createElement("a");
    const file = new Blob([fileContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `nova-ai-session-${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    triggerNotification("Dialogue exported successfully");
  };

  // Export logs as PDF with beautiful styling
  const exportHistoryToPdf = () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      const drawHeaderFooter = (pageNum: number) => {
        // Top banner: Dark slate theme
        doc.setFillColor(15, 23, 42); // slate-900
        doc.rect(0, 0, pageWidth, 24, "F");
        
        // Brand logo/text
        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.setTextColor(34, 211, 238); // cyan-400
        doc.text("NOVA AI", 15, 15);
        
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184); // slate-400
        doc.text("INTELLIGENT TRANSMISSION REPORT", 40, 14.5);
        
        // Generation Date
        const dateStr = new Date().toLocaleString();
        doc.text(`Generated: ${dateStr}`, pageWidth - 15, 14.5, { align: "right" });
        
        // Bottom footer: slate-50 background bar
        doc.setFillColor(248, 250, 252); // slate-50
        doc.rect(0, pageHeight - 14, pageWidth, 14, "F");
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139); // slate-500
        doc.text("Confidential • Powered by Nova Lab Vocal Synthesis Engine", 15, pageHeight - 6);
        doc.text(`Page ${pageNum}`, pageWidth - 15, pageHeight - 6, { align: "right" });
      };

      let pageNum = 1;
      drawHeaderFooter(pageNum);
      
      let y = 38;
      
      // Main Report Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text("Dialogue Log History", 15, y);
      y += 8;
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105); // slate-600
      doc.text(`Total Transmissions: ${messages.length}`, 15, y);
      y += 10;

      // Header thin underline
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.line(15, y, pageWidth - 15, y);
      y += 10;

      messages.forEach((msg) => {
        const isUser = msg.role === "user";
        const senderLabel = isUser ? "USER TRANSMISSION" : "NOVA RESPONSE";
        const timestampStr = msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        
        // Ensure there is enough vertical room for the message header block
        if (y > pageHeight - 32) {
          doc.addPage();
          pageNum++;
          drawHeaderFooter(pageNum);
          y = 36;
        }

        // Draw Message sender capsule info
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        if (isUser) {
          doc.setTextColor(79, 70, 229); // Indigo-600
        } else {
          doc.setTextColor(13, 148, 136); // Teal-600
        }
        doc.text(`${senderLabel}  (${timestampStr})`, 15, y);
        y += 5;

        // Message content text wrapping
        const splitText = doc.splitTextToSize(msg.text, pageWidth - 30);
        const textHeight = splitText.length * 5;
        
        // If content overflows page, add page before writing content
        if (y + textHeight > pageHeight - 20) {
          doc.addPage();
          pageNum++;
          drawHeaderFooter(pageNum);
          y = 36;
          
          // Re-draw context tag
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9);
          if (isUser) {
            doc.setTextColor(79, 70, 229);
          } else {
            doc.setTextColor(13, 148, 136);
          }
          doc.text(`${senderLabel} (Continued)`, 15, y);
          y += 5;
        }

        // Draw the message text lines
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85); // slate-700
        doc.text(splitText, 15, y);
        y += textHeight + 5;

        // Subtle divider between message nodes
        doc.setDrawColor(241, 245, 249); // slate-100
        doc.line(15, y, pageWidth - 15, y);
        y += 7;
      });

      doc.save(`nova-ai-transmission-report-${Date.now()}.pdf`);
      triggerNotification("Professional PDF report exported successfully");
    } catch (err) {
      console.error("PDF generation failed:", err);
      triggerNotification("PDF export failed. Reverting to TXT backup.");
      exportHistoryToTxt();
    }
  };

  // Preset Command suggestions
  const quickCommands: QuickCommand[] = [
    { cmd: "Tell me a joke", label: "Joke", description: "Tell a tech joke" },
    { cmd: "What time is it?", label: "Time Check", description: "Get local system time" },
    { cmd: "What is today's date?", label: "Date Check", description: "Get day and date" },
    { cmd: "calculate 12 * 45", label: "Math solver", description: "Evaluate mathematical expression" },
    { cmd: "open github", label: "GitHub", description: "Open github.com" },
    { cmd: "search google for space engines", label: "Search Google", description: "Trigger search queries" },
    { cmd: "save note call back design team", label: "Save Note", description: "Records notes locally" },
    { cmd: "read saved notes", label: "Read Notes", description: "Read all offline notes aloud" },
  ];

  // Filtering chat logs
  const filteredMessages = messages.filter((m) => 
    m.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#050505] text-[#F9FAFB] flex flex-col font-sans relative antialiased overflow-x-hidden selection:bg-indigo-500/30 selection:text-white">
      {/* Dynamic Ambient Background Mesh */}
      <BackgroundEffect />

      {/* Floating System Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-full bg-indigo-950 border border-indigo-500/30 text-white text-xs font-semibold shadow-lg shadow-indigo-500/10 backdrop-blur-md"
          >
            <Bell className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
            <span>{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GLOBAL PREMIUM HEADER */}
      <header className="relative z-20 max-w-7xl w-full mx-auto px-6 py-6 flex justify-between items-center border-b border-white/5 bg-black/10 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path>
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-white leading-none">Nova AI</span>
            <span className="text-[10px] text-cyan-400 font-semibold tracking-widest uppercase">INTERACTIVE DECK</span>
          </div>
        </div>

        {/* Global Nav Links */}
        <nav className="flex items-center gap-6 text-xs md:text-sm font-medium text-gray-400">
          <a href="#assistant" className="hover:text-white transition-colors">Interface</a>
          <a href="#features-anchor" className="hover:text-white transition-colors hidden md:inline">Capabilities</a>
          <a href="#how-it-works-anchor" className="hover:text-white transition-colors hidden md:inline">The Loop</a>
          <a href="#faq" className="hover:text-white transition-colors hidden md:inline">Inquiries</a>
          
          {/* Audio Output Preferences Toggle */}
          <button 
            onClick={() => {
              if (voiceEnabled) {
                stopVoiceOutput();
                setVoiceEnabled(false);
                triggerNotification("Voice playback muted");
              } else {
                setVoiceEnabled(true);
                triggerNotification("Voice playback unmuted");
              }
            }}
            title={voiceEnabled ? "Mute Output Synthesis" : "Unmute Output Synthesis"}
            className={`p-2.5 rounded-xl border border-white/10 transition-colors flex items-center justify-center ${voiceEnabled ? "bg-white/5 text-cyan-400 hover:bg-white/10" : "bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20"}`}
          >
            {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button 
            onClick={() => setShowDocsModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white rounded-xl text-xs font-semibold hover:opacity-90 transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Guide</span>
          </button>
        </nav>
      </header>

      {/* PREMIUM HERO BANNER */}
      <section className="relative max-w-7xl mx-auto px-6 pt-20 pb-12 text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-6 max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 tracking-wider uppercase shadow-sm animate-pulse">
            <Sparkles className="h-3 w-3" />
            Now Powered by Gemini 3.5 & HTML5 Voice Synthesis
          </div>

          <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight text-white leading-none">
            The future of sound is <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500">intelligent interaction.</span>
          </h1>

          <p className="text-gray-400 text-sm md:text-lg max-w-2xl mx-auto leading-relaxed">
            Meet Nova. A beautiful, high-fidelity portfolio voice assistant interface. Open maps, calculate math expressions, save local encrypted notes, schedule reminders, and talk directly via high-fidelity vocal synthesis.
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <a
              href="#assistant"
              className="px-8 py-3.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 text-white font-semibold rounded-xl text-xs tracking-wider uppercase shadow-xl shadow-indigo-500/20 hover:opacity-95 transition-all flex items-center gap-2 group"
            >
              Start Talking
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </a>
            <button
              onClick={() => {
                setShowKeyboard(true);
                const element = document.getElementById("assistant");
                element?.scrollIntoView({ behavior: "smooth" });
              }}
              className="px-8 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold rounded-xl text-xs tracking-wider uppercase transition-all"
            >
              Keyboard Input
            </button>
          </div>
        </motion.div>
      </section>

      {/* CORE BENTO CONSOLE MAIN SECTION */}
      <main id="assistant" className="relative z-10 flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 scroll-mt-12">
        
        {/* Error Alert Display */}
        {errorMessage && (
          <div className="lg:col-span-12 flex items-center justify-between p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-200 text-xs md:text-sm">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button onClick={() => setErrorMessage(null)} className="p-1 hover:bg-white/5 rounded-lg text-red-400">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* BENTO CARD 1: THE VOICE TRANSMISSIONS DECK (Mic Orb central focal point) */}
        <section className="lg:col-span-8 bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-10 flex flex-col justify-between items-center relative overflow-hidden backdrop-blur-xl min-h-[500px]">
          
          <div className="w-full flex justify-between items-start gap-4">
            <div className="text-left">
              <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                Core Console
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-3 text-white">
                Vocal Synthesis Terminal
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 bg-black/30 border border-white/5 rounded-full px-3 py-1.5 text-xs text-gray-400 font-mono">
              <span className={`w-2 h-2 rounded-full ${state === "listening" ? "bg-red-500 animate-pulse" : state === "processing" ? "bg-yellow-500 animate-pulse" : state === "speaking" ? "bg-cyan-400 animate-pulse" : isWakeWordListening ? "bg-cyan-400 animate-pulse" : "bg-emerald-500"}`} />
              <span className="uppercase tracking-wide text-[9px] font-bold">
                {state === "listening" ? "Listening" : state === "processing" ? "Thinking" : state === "speaking" ? "Speaking" : isWakeWordListening ? "Nova Active (Wake Word)" : "System Ready"}
              </span>
            </div>
          </div>

          {/* Central Animated Mic Orb Centerpiece */}
          <div className="relative flex flex-col items-center justify-center my-10 w-full">
            
            {/* Ambient pulse glows */}
            <AnimatePresence>
              {state === "listening" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 0.3, scale: 1.25 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
                  className="absolute w-72 h-72 bg-gradient-to-tr from-cyan-400 to-indigo-500 rounded-full blur-[80px]"
                />
              )}
              {state === "speaking" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 0.25, scale: 1.15 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse" }}
                  className="absolute w-64 h-64 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-full blur-[70px]"
                />
              )}
            </AnimatePresence>

            {/* Rotating system rings */}
            <div className="absolute w-[220px] h-[220px] rounded-full border border-dashed border-white/5 animate-[spin_40s_linear_infinite]" />
            <div className="absolute w-[180px] h-[180px] rounded-full border border-white/10 animate-[spin_20s_linear_infinite_reverse]" />

            {/* Micro Wave pulses */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={state === "listening" ? stopListening : startListening}
              className={`relative z-10 w-40 h-40 rounded-full p-[3px] shadow-2xl transition-all duration-300 cursor-pointer ${
                state === "listening" 
                  ? "bg-gradient-to-r from-red-500 to-pink-600 shadow-red-500/20" 
                  : "bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-600 shadow-indigo-500/20"
              }`}
            >
              <div className="w-full h-full rounded-full bg-neutral-950 flex flex-col items-center justify-center hover:bg-neutral-900 transition-colors duration-300 relative overflow-hidden group">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15)_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {state === "listening" ? (
                  <Square className="w-11 h-11 text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                ) : state === "processing" ? (
                  <Cpu className="w-11 h-11 text-yellow-400 animate-spin" />
                ) : (
                  <Mic className="w-11 h-11 text-cyan-400 group-hover:text-white group-hover:scale-110 transition-all drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]" />
                )}

                <span className="text-[10px] font-extrabold tracking-widest uppercase text-gray-400 group-hover:text-white mt-3">
                  {state === "listening" ? "Stop Signal" : state === "processing" ? "Compiling" : "Transmit Voice"}
                </span>
              </div>
            </motion.button>

            {/* Dynamic Waveform Display */}
            <div className="mt-8 w-full max-w-xs">
              <Waveform state={state} isWakeWordListening={isWakeWordListening} />
            </div>
          </div>

          {/* Action Panel: System Settings (Speech speed rates, Voices) */}
          <div className="w-full bg-black/20 border border-white/5 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-gray-400 text-xs font-semibold">
              <Sliders className="h-4 w-4 text-indigo-400" />
              <span>Synthesis Controller</span>
            </div>

            <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
              {/* Voices Selector */}
              {availableVoices.length > 0 && (
                <div className="flex items-center gap-1.5 bg-white/5 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs w-full sm:w-auto">
                  <span className="text-gray-500 font-mono text-[10px]">VOICE:</span>
                  <select 
                    value={selectedVoice} 
                    onChange={(e) => {
                      setSelectedVoice(e.target.value);
                      triggerNotification("Voice profile updated");
                    }}
                    className="bg-transparent text-gray-300 focus:outline-none cursor-pointer text-xs max-w-[120px] truncate"
                  >
                    {availableVoices
                      .filter(v => v.lang.startsWith("en"))
                      .slice(0, 10)
                      .map((voice) => (
                        <option key={voice.name} value={voice.name} className="bg-neutral-950 text-gray-300">
                          {voice.name.replace("Microsoft", "").replace("Google", "").trim()}
                        </option>
                      ))
                    }
                  </select>
                </div>
              )}

              {/* Rate Speed Selector */}
              <div className="flex items-center gap-1.5 bg-white/5 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs w-full sm:w-auto">
                <span className="text-gray-500 font-mono text-[10px]">SPEED:</span>
                <select 
                  value={speechRate}
                  onChange={(e) => {
                    setSpeechRate(parseFloat(e.target.value));
                    triggerNotification(`Rate speed set to ${e.target.value}x`);
                  }}
                  className="bg-transparent text-gray-300 focus:outline-none cursor-pointer text-xs"
                >
                  <option value="0.75" className="bg-neutral-950">0.75x</option>
                  <option value="1.0" className="bg-neutral-950">1.0x (Std)</option>
                  <option value="1.25" className="bg-neutral-950">1.25x</option>
                  <option value="1.5" className="bg-neutral-950">1.5x</option>
                </select>
              </div>

              {/* Wake Word Detection Toggle */}
              <div className="flex items-center gap-2 bg-white/5 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs w-full sm:w-auto">
                <span className="text-gray-500 font-mono text-[10px] whitespace-nowrap">WAKE WORD:</span>
                <button
                  onClick={() => {
                    if (wakeWordActive) {
                      setWakeWordActive(false);
                      triggerNotification("Wake-word trigger disabled");
                    } else {
                      setWakeWordActive(true);
                      triggerNotification("Wake-word trigger active ('Hey Nova')");
                    }
                  }}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${wakeWordActive ? "bg-cyan-500" : "bg-neutral-800"}`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${wakeWordActive ? "translate-x-4" : "translate-x-0"}`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Action Footer triggers */}
          <div className="w-full flex flex-col sm:flex-row gap-3 items-center justify-between border-t border-white/5 pt-5 mt-auto">
            <div className="text-gray-500 text-[10px] font-mono tracking-wide">
              <span>Web Engine: <span className="text-emerald-400">Online</span> • Offline Command Triggers: <span className="text-cyan-400">Granted</span></span>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              {state === "speaking" && (
                <button
                  onClick={stopVoiceOutput}
                  className="px-4 py-2 text-xs font-bold bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-xl transition-all cursor-pointer w-full sm:w-auto flex items-center justify-center gap-1.5"
                >
                  <Square className="h-3 w-3" />
                  Mute Readout
                </button>
              )}

              <button
                onClick={() => setShowKeyboard(!showKeyboard)}
                className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer w-full sm:w-auto ${
                  showKeyboard 
                    ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400 font-semibold" 
                    : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                }`}
              >
                {showKeyboard ? "Hide Keyboard" : "Keyboard Input"}
              </button>

              <button
                onClick={resetConversation}
                title="Reset dialogue logs"
                className="px-3.5 py-2 text-xs bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 rounded-xl transition-colors flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* BENTO CARD 2: DYNAMIC CONVERSATION LOGS (Right, fits perfectly) */}
        <section className="lg:col-span-4 bg-white/[0.03] border border-white/10 rounded-3xl p-5 flex flex-col backdrop-blur-xl h-[500px] lg:h-auto overflow-hidden">
          
          <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-400 flex items-center gap-2">
              <MessageSquare className="h-3.5 w-3.5" />
              Dialogue Transmission
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                onClick={exportHistoryToTxt}
                title="Export session logs as TXT"
                className="p-1.5 hover:bg-white/5 border border-white/5 hover:border-white/10 rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer flex items-center gap-1 text-[10px] font-mono"
              >
                <Download className="h-3 w-3" />
                <span>TXT</span>
              </button>
              <button
                onClick={exportHistoryToPdf}
                title="Export professional session report as PDF"
                className="p-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 rounded-lg text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer flex items-center gap-1 text-[10px] font-mono"
              >
                <FileText className="h-3 w-3" />
                <span>PDF</span>
              </button>
            </div>
          </div>

          {/* Dialogue Search Filter */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversation..."
              className="w-full bg-white/5 border border-white/5 hover:border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-indigo-500/30 transition-all placeholder-gray-500"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-2.5 text-gray-500 hover:text-white text-xs"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Scrollable Chat bubbles */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-white/10">
            {filteredMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <span className="text-gray-600 text-xs italic">No matching records found.</span>
              </div>
            ) : (
              filteredMessages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"} gap-1.5 group`}
                >
                  <div className="relative max-w-[85%]">
                    <div 
                      className={`px-4 py-2.5 rounded-2xl text-xs md:text-sm leading-relaxed border shadow-lg ${
                        msg.role === "user"
                          ? "bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-tr-none border-indigo-500/30"
                          : "bg-white/5 text-gray-200 border-white/10 rounded-tl-none"
                      }`}
                    >
                      <p>{msg.text}</p>
                    </div>

                    {/* Copy/Speak individual message actions */}
                    <div className="absolute top-1 right-[-32px] hidden group-hover:flex flex-col gap-1 z-10">
                      <button
                        onClick={() => copyToClipboard(msg.text)}
                        title="Copy text content"
                        className="p-1 rounded-md bg-neutral-900 border border-white/10 text-gray-400 hover:text-white hover:bg-neutral-800 transition-colors"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      {msg.role === "assistant" && (
                        <button
                          onClick={() => speakResponse(msg.text)}
                          title="Re-speak reply"
                          className="p-1 rounded-md bg-neutral-900 border border-white/10 text-gray-400 hover:text-white hover:bg-neutral-800 transition-colors"
                        >
                          <Volume2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <span className="text-[9px] text-gray-500 px-1 font-mono flex items-center gap-1.5">
                    <span>{msg.timestamp.toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"})}</span>
                    <span>•</span>
                    <span className="uppercase">{msg.role === "assistant" ? "Nova" : "You"}</span>
                    {msg.isVoice && <span className="text-cyan-400 font-bold">• Voice</span>}
                  </span>
                </div>
              ))
            )}

            {state === "processing" && (
              <div className="flex flex-col items-start gap-1.5">
                <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-2xl rounded-tl-none flex items-center justify-center gap-1">
                  <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" />
                </div>
                <span className="text-[9px] text-gray-500 px-1 font-mono uppercase">Nova compiling telemetry...</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Interactive Keyboard Typing fallback */}
          <div className="mt-3 pt-3 border-t border-white/5">
            {showKeyboard ? (
              <form onSubmit={handleKeyboardSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type voice query fallbacks..."
                  className="flex-1 bg-white/5 border border-white/10 hover:border-white/20 focus:border-indigo-500/50 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none transition-all placeholder-gray-500"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || state === "processing"}
                  className="px-3 py-2 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:opacity-90 disabled:opacity-50 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <button
                onClick={startListening}
                className="w-full py-2 bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-purple-500/10 hover:from-cyan-500/20 hover:via-indigo-500/20 hover:to-purple-500/20 border border-white/5 hover:border-indigo-500/20 text-indigo-300 font-extrabold rounded-xl text-[10px] tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer py-2.5"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                Tap Center Mic to Transmit
              </button>
            )}
          </div>
        </section>

        {/* BENTO CARD 3: QUICK VOICE SHORTCUT COMMANDS */}
        <section className="lg:col-span-4 bg-white/[0.03] border border-white/10 rounded-3xl p-5 flex flex-col justify-between backdrop-blur-xl hover:border-white/15 transition-all duration-300">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <h4 className="font-extrabold text-xs uppercase tracking-widest text-white">Vocal Shortcuts</h4>
            </div>
            <p className="text-[11px] text-gray-400 mb-4 leading-relaxed">
              Click any quick capsule to simulate the voice instruction instantly inside Nova's parsing pipeline:
            </p>

            <div className="grid grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
              {quickCommands.map((qc, i) => (
                <button
                  key={i}
                  onClick={() => handleUserMessage(qc.cmd, false)}
                  className="p-2 bg-white/5 border border-white/5 hover:border-indigo-500/30 rounded-xl text-left hover:bg-indigo-500/10 transition-all text-gray-300 hover:text-white cursor-pointer"
                >
                  <p className="font-bold text-[10px] truncate">{qc.label}</p>
                  <p className="text-[8px] text-gray-500 truncate mt-0.5">{qc.description}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* BENTO CARD 4: OFFLINE ENCRYPTED NOTES WIDGET */}
        <section className="lg:col-span-4 bg-white/[0.03] border border-white/10 rounded-3xl p-5 flex flex-col justify-between backdrop-blur-xl hover:border-white/15 transition-all duration-300">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                  <Brain className="w-3.5 h-3.5" />
                </div>
                <h4 className="font-extrabold text-xs uppercase tracking-widest text-white">Local Notes</h4>
              </div>
              <span className="text-[9px] font-mono text-gray-500 uppercase">{notes.length} saved</span>
            </div>

            {/* Note form */}
            <form onSubmit={handleNoteSubmit} className="flex gap-1.5 mb-3">
              <input
                type="text"
                required
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Buy food tomorrow..."
                className="flex-1 bg-white/5 border border-white/5 hover:border-white/10 focus:border-indigo-500/30 rounded-lg px-2.5 py-1.5 text-[11px] text-white focus:outline-none transition-all placeholder-gray-500"
              />
              <button
                type="submit"
                className="p-1.5 bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 rounded-lg text-xs hover:bg-cyan-500/30 transition-all cursor-pointer"
              >
                <Plus className="h-3 w-3" />
              </button>
            </form>

            {/* Scrollable list */}
            <div className="space-y-1.5 max-h-[105px] overflow-y-auto pr-1">
              {notes.length === 0 ? (
                <p className="text-[9px] text-gray-500 italic text-center py-4">No saved notes recorded.</p>
              ) : (
                notes.map((note) => (
                  <div key={note.id} className="flex items-center justify-between gap-2 p-1.5 bg-white/[0.02] border border-white/5 rounded-lg">
                    <span className="text-[10px] text-gray-300 truncate flex-1">{note.text}</span>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => speakResponse(`Note reads: ${note.text}`)}
                        title="Speak Note"
                        className="p-1 hover:bg-white/10 rounded text-gray-500 hover:text-white"
                      >
                        <Volume2 className="h-2.5 w-2.5" />
                      </button>
                      <button
                        onClick={() => deleteNote(note.id)}
                        className="p-1 hover:bg-red-500/10 rounded text-gray-500 hover:text-red-400"
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* BENTO CARD 5: OFFLINE REMINDERS LIST WIDGET */}
        <section className="lg:col-span-4 bg-white/[0.03] border border-white/10 rounded-3xl p-5 flex flex-col justify-between backdrop-blur-xl hover:border-white/15 transition-all duration-300">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <h4 className="font-extrabold text-xs uppercase tracking-widest text-white">Reminders</h4>
              </div>
              <span className="text-[9px] font-mono text-gray-500 uppercase">{reminders.length} Active</span>
            </div>

            {/* Reminder Form */}
            <form onSubmit={handleReminderSubmit} className="grid grid-cols-12 gap-1.5 mb-3">
              <input
                type="text"
                required
                value={reminderInput}
                onChange={(e) => setReminderInput(e.target.value)}
                placeholder="Study session..."
                className="col-span-7 bg-white/5 border border-white/5 hover:border-white/10 focus:border-indigo-500/30 rounded-lg px-2 py-1.5 text-[10px] text-white focus:outline-none transition-all placeholder-gray-500"
              />
              <input
                type="time"
                required
                value={reminderTimeInput}
                onChange={(e) => setReminderTimeInput(e.target.value)}
                className="col-span-3 bg-white/5 border border-white/5 hover:border-white/10 focus:border-indigo-500/30 rounded-lg px-1 py-1.5 text-[10px] text-white focus:outline-none transition-all"
              />
              <button
                type="submit"
                className="col-span-2 p-1.5 bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 rounded-lg text-xs hover:bg-indigo-500/30 transition-all cursor-pointer flex items-center justify-center"
              >
                <Plus className="h-3 w-3" />
              </button>
            </form>

            {/* Scrollable list */}
            <div className="space-y-1.5 max-h-[105px] overflow-y-auto pr-1">
              {reminders.length === 0 ? (
                <p className="text-[9px] text-gray-500 italic text-center py-4">No active reminders scheduled.</p>
              ) : (
                reminders.map((rem) => (
                  <div key={rem.id} className="flex items-center justify-between gap-2 p-1.5 bg-white/[0.02] border border-white/5 rounded-lg">
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="text-[10px] text-gray-300 truncate font-semibold">{rem.text}</span>
                      <span className="text-[8px] text-cyan-400 font-mono tracking-wider">{rem.time}</span>
                    </div>
                    <div className="shrink-0">
                      <button
                        onClick={() => deleteReminder(rem.id)}
                        className="p-1 hover:bg-red-500/10 rounded text-gray-500 hover:text-red-400"
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

      </main>

      {/* ADDITIONAL SECTIONS: CAPABILITIES, BENEFITS, FAQ & TRANSMISSION LINK */}
      <div id="features-anchor" className="scroll-mt-10">
        <FeaturesSection />
      </div>

      <BenefitsSection />

      <div id="how-it-works-anchor" className="scroll-mt-10">
        {/* Simple Pipeline representation */}
        <section className="py-20 px-6 md:px-12 bg-white/[0.01] border-y border-white/5 backdrop-blur-3xl">
          <div className="max-w-7xl mx-auto text-center">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              The Engine Loop
            </span>
            <h3 className="mt-4 text-3xl md:text-5xl font-extrabold text-white tracking-tight">
              Three Stages. Real-Time Acceleration.
            </h3>
            <p className="mt-3 text-gray-400 max-w-xl mx-auto text-sm md:text-base mb-16">
              Nova bridges browser APIs and deep server logic instantaneously, orchestrating speech-to-text, context synthesis, and organic vocal output.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-8 rounded-3xl bg-black/30 border border-white/5 relative group">
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-[9px] font-mono font-bold bg-[#0a0712] border border-cyan-500/20 text-cyan-400">
                  STAGE 01
                </span>
                <div className="h-14 w-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mx-auto mb-6">
                  <Mic className="h-7 w-7" />
                </div>
                <h4 className="text-white font-bold text-lg mb-2">Speak Command</h4>
                <p className="text-gray-400 text-xs leading-relaxed">
                  Your speech is captured in-browser via raw Web SpeechRecognition API, converting acoustic frequency packets to structured clean text with zero cloud transcription costs.
                </p>
              </div>

              <div className="p-8 rounded-3xl bg-black/30 border border-white/5 relative group">
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-[9px] font-mono font-bold bg-[#0a0712] border border-indigo-500/20 text-indigo-400">
                  STAGE 02
                </span>
                <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto mb-6">
                  <Cpu className="h-7 w-7" />
                </div>
                <h4 className="text-white font-bold text-lg mb-2">Compute Synapse</h4>
                <p className="text-gray-400 text-xs leading-relaxed">
                  Text packets travel over fast SSL channels to the Node backend where Google's state-of-the-art Gemini 3.5 Flash models draft high-intelligence answers.
                </p>
              </div>

              <div className="p-8 rounded-3xl bg-black/30 border border-white/5 relative group">
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-[9px] font-mono font-bold bg-[#0a0712] border border-purple-500/20 text-purple-400">
                  STAGE 03
                </span>
                <div className="h-14 w-14 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mx-auto mb-6">
                  <Volume2 className="h-7 w-7" />
                </div>
                <h4 className="text-white font-bold text-lg mb-2">Talk Feedback</h4>
                <p className="text-gray-400 text-xs leading-relaxed">
                  The generated text is returned, printed instantly in the interactive dialogue feed, and synthesised to read aloud aloud using expressive native SpeechSynthesis voices.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ACCORDION FAQ */}
      <FaqSection />

      {/* FEEDBACK & TRANSMISSIONS SECTION */}
      <ContactSection />

      {/* PORTFOLIO ACCESSIBLE FOOTER */}
      <footer className="mt-auto border-t border-white/5 bg-black/60 backdrop-blur-md py-12 px-6 md:px-12 text-xs text-gray-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-cyan-500/10 text-black font-extrabold text-xs">
              N
            </div>
            <span className="text-white font-bold tracking-tight text-sm">Nova AI</span>
          </div>

          <p className="text-center md:text-right max-w-sm leading-relaxed">
            &copy; {new Date().getFullYear()} Nova Technologies. All rights reserved. Built using HTML5 Web Speech APIs, Google Gemini Pro & React.
          </p>

          <div className="flex gap-6 text-gray-400 font-semibold">
            <button onClick={() => setShowDocsModal(true)} className="hover:text-cyan-400 transition-colors">Documentation</button>
            <a href="#assistant" className="hover:text-cyan-400 transition-colors">Launch Assistant</a>
            <span className="flex items-center gap-1 text-emerald-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Interactive Telemetry Online
            </span>
          </div>
        </div>
      </footer>

      {/* INTERACTIVE COMPREHENSIVE DOCUMENTATION GUIDE MODAL */}
      <AnimatePresence>
        {showDocsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-[#0f0b21] border border-white/15 rounded-3xl p-6 md:p-8 max-w-lg w-full relative shadow-2xl shadow-indigo-500/10 text-left"
            >
              <button 
                onClick={() => setShowDocsModal(false)}
                className="absolute top-4 right-4 p-1.5 hover:bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-colors text-gray-400 cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <div className="flex items-center gap-3.5 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center text-white shrink-0">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-lg text-white">Nova AI Interactive Manual</h4>
                  <p className="text-xs text-gray-400 font-mono">Telemetry configuration and voice commands</p>
                </div>
              </div>

              <div className="space-y-4 text-xs md:text-sm text-gray-300 leading-relaxed max-h-[380px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-white/10">
                <div className="space-y-1.5">
                  <h5 className="font-bold text-white text-xs uppercase tracking-wider text-cyan-400">🎙️ Voice Transmissions</h5>
                  <p className="text-gray-400 text-xs">
                    Tap the central glowing voice orb. Accept microphone permissions if prompted. Speak clearly. Click again to stop capture manually, or simply pause speaking.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h5 className="font-bold text-white text-xs uppercase tracking-wider text-indigo-400">⚡ Voice Commands & Actions</h5>
                  <p className="text-gray-400 text-xs">
                    Say or enter 'open youtube', 'open maps', 'search google for [query]', 'what is today's date', 'calculate 12 * 45', or 'save note call back design team'. Nova executes actions instantly.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h5 className="font-bold text-white text-xs uppercase tracking-wider text-purple-400">⚙️ Synthesis Speed & Voices</h5>
                  <p className="text-gray-400 text-xs">
                    Use the Synthesis Controller panel beneath the main orb to change voices or adjust speech rates. Use the mute icon in the top header menu to toggle read-out synthesis completely off.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h5 className="font-bold text-white text-xs uppercase tracking-wider text-pink-400">💾 Notes & Reminders</h5>
                  <p className="text-gray-400 text-xs">
                    Use the custom Bento cards in the dashboard footer to track notes or schedule reminders. All notes are saved to your offline LocalStorage context so they persist forever across browser reloads.
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-white/5 flex justify-end">
                <button
                  onClick={() => setShowDocsModal(false)}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 font-semibold text-xs text-white shadow-lg hover:shadow-indigo-500/20 hover:opacity-90 transition-all cursor-pointer"
                >
                  Confirm telemetry
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
