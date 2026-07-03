import { motion } from 'motion/react';
import { Shield, Server, Terminal, Smartphone, Sparkles, Code2 } from 'lucide-react';

export default function AboutSection() {
  return (
    <div className="space-y-6">
      {/* About Header */}
      <div>
        <h2 className="text-2xl font-display font-semibold tracking-tight dark:text-white flex items-center gap-2">
          <Shield className="w-6 h-6 text-red-500" />
          About Trip Shield
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          The structural design, technologies, and specifications behind your Smart Emergency Travel Assistant
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Concept Card */}
        <div className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Sparkles className="w-4.5 h-4.5 text-red-500" />
            Empowering Offline Safety
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Trip Shield is engineered as an offline-first Smart Emergency Travel Assistant, bridging the gap between high-end AI contextual security planning and the absolute, raw reliability required in zero-connectivity hazard zones.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            By combining standard browser progressive caching (using modern Service Workers) with a durable, localized client visual coordinate mapper, travelers can locate safety shelters, call embassy support, and review disaster procedures even during a complete network blackout.
          </p>
          <div className="bg-slate-50 dark:bg-[#0F0F11] p-4 rounded-xl border border-slate-100 dark:border-white/5 space-y-2">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Core Architecture Pillars</span>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-400 font-mono">
              <div className="bg-white dark:bg-[#161618] p-2 rounded border border-slate-150 dark:border-white/5 text-center">
                ⚡ Glassmorphism
              </div>
              <div className="bg-white dark:bg-[#161618] p-2 rounded border border-slate-150 dark:border-white/5 text-center">
                📶 Offline PWA
              </div>
              <div className="bg-white dark:bg-[#161618] p-2 rounded border border-slate-150 dark:border-white/5 text-center">
                🧬 Spring-Boot API
              </div>
              <div className="bg-white dark:bg-[#161618] p-2 rounded border border-slate-150 dark:border-white/5 text-center">
                🤖 Gemini AI
              </div>
            </div>
          </div>
        </div>

        {/* Tech Stack Specs */}
        <div className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Code2 className="w-4.5 h-4.5 text-red-500" />
            Technical Specifications
          </h3>

          <div className="space-y-3 font-mono text-xs">
            {/* Frontend Row */}
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0F0F11] border border-slate-100 dark:border-white/5">
              <Smartphone className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <span className="block font-bold text-slate-700 dark:text-slate-300 font-mono">FRONTEND INTERFACE:</span>
                <span className="text-[10px] text-slate-400 leading-relaxed block mt-0.5">
                  React 19, TypeScript, Tailwind CSS, Motion (V6 Layouts), Lucide Icons, LocalStorage Persistence.
                </span>
              </div>
            </div>

            {/* Backend Row */}
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0F0F11] border border-slate-100 dark:border-white/5">
              <Server className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <span className="block font-bold text-slate-700 dark:text-slate-300 font-mono">BACKEND REST SERVICES:</span>
                <span className="text-[10px] text-slate-400 leading-relaxed block mt-0.5">
                  Express API proxying a Java-style REST architecture with full in-memory collection handlers for contacts and alerts.
                </span>
              </div>
            </div>

            {/* AI intelligence Row */}
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0F0F11] border border-slate-100 dark:border-white/5">
              <Terminal className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <span className="block font-bold text-slate-700 dark:text-slate-300 font-mono">INTELLIGENCE LAYER:</span>
                <span className="text-[10px] text-slate-400 leading-relaxed block mt-0.5">
                  Google GenAI TypeScript SDK (gemini-2.5-flash) providing strict JSON schematized location safety analyses.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
