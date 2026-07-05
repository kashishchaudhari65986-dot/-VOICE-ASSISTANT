export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/5 bg-black/40 backdrop-blur-md py-12 px-6 md:px-12">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-cyan-400 to-indigo-500 p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/10">
            <span className="text-black font-extrabold text-xs">N</span>
          </div>
          <span className="text-white font-bold tracking-tight text-lg">Nova AI</span>
        </div>

        <p className="text-gray-500 text-xs text-center md:text-right">
          &copy; {currentYear} Nova AI. All rights reserved. Powered by the Web Speech API and Gemini 3.5.
        </p>

        <div className="flex gap-6 text-xs text-gray-400">
          <a href="#features" className="hover:text-cyan-400 transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-cyan-400 transition-colors">Engine</a>
          <a href="#assistant" className="hover:text-cyan-400 transition-colors">Launch App</a>
        </div>
      </div>
    </footer>
  );
}
