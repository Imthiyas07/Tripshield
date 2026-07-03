import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, ShieldCheck, HeartPulse, ShieldAlert, BookOpen, AlertTriangle, 
  HelpCircle, Search, Info, Flame, CheckCircle, MapPin, Compass
} from 'lucide-react';
import { SafetyTip } from '../types';

const OFFLINE_TIPS: SafetyTip[] = [
  {
    id: 't1',
    category: 'scam',
    title: 'The Spilled Drink Distraction',
    description: 'A stranger spills coffee, ketchup, or mustard on your jacket or bag. As they profusely apologize and clean it up, an accomplice picks your pocket.',
    steps: [
      'Gently but firmly pull away from the helper immediately.',
      'Hold onto your pockets and bag strap.',
      'Politely declare that you will handle cleaning it yourself.',
      'Walk immediately into a well-lit, busy business or shop to check your gear.'
    ]
  },
  {
    id: 't2',
    category: 'disaster',
    title: 'Active Earthquake Response',
    description: 'Ground shaking begins inside a modern structural building or hotel.',
    steps: [
      'Drop, Cover, and Hold On beneath a heavy desk or structural table.',
      'Stay away from glass windows, mirrors, or heavy hanging lights.',
      'Do NOT use elevators. High-rise elevators auto-shutdown immediately.',
      'Wait for shaking to fully stop before checking marked stairways for blockages.'
    ]
  },
  {
    id: 't3',
    category: 'medical',
    title: 'Foreign Clinical Verification',
    description: 'You require medical assistance but are unsure of local hospital safety ratings.',
    steps: [
      'Access local embassy directories—they maintain updated lists of vetted English-speaking clinics.',
      'Contact your international insurance provider—they often coordinate care directly with reliable hubs.',
      'Never give up your passport to a clinic as collateral. Offer photocopy packets instead.',
      'Keep copies of all medical invoices, prescriptions, and physician notes for claims.'
    ]
  },
  {
    id: 't4',
    category: 'security',
    title: 'Post-Theft Account Safeguard',
    description: 'Your passport, credit card, or smartphone is stolen or lost during transit.',
    steps: [
      'Lock all bank cards immediately via your online banking app.',
      'File a formal report with local police to get a written report number (required for insurance/embassy).',
      'Contact the nearest consulate to request an Emergency Travel Document.',
      'Change passwords for critical accounts if your smartphone was unlocked during the theft.'
    ]
  }
];

interface AISafetyResult {
  destination: string;
  isAI: boolean;
  safetyLevel: string;
  localScams: string[];
  disasters: string[];
  numbers: {
    police: string;
    ambulance: string;
    fire: string;
  };
  emergencyChecklist: string[];
  generalAdvice: string;
}

export default function TipsSection() {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  
  // AI advice states
  const [destination, setDestination] = useState('');
  const [aiResult, setAiResult] = useState<AISafetyResult | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const filteredTips = OFFLINE_TIPS.filter(tip => 
    activeCategory === 'all' ? true : tip.category === activeCategory
  );

  const handleGenerateAIAdvice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;

    setIsLoadingAI(true);
    setAiError(null);
    setAiResult(null);

    try {
      const response = await fetch('/api/generate-tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination: destination.trim() }),
      });

      if (!response.ok) {
        throw new Error('Failed to request safety recommendations from Server.');
      }

      const data = await response.json();
      setAiResult(data);
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Server timeout or connection breakdown.');
    } finally {
      setIsLoadingAI(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div>
        <h2 className="text-2xl font-display font-semibold tracking-tight dark:text-white flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-red-500" />
          Safety Manual & AI Advisor
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Smart Gemini-powered security reviews paired with preloaded tactical emergency guides
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: AI Advisor Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-gradient-to-br from-red-500/10 via-red-500/5 to-transparent border border-red-500/20 rounded-2xl p-5 shadow-xs">
            <span className="text-[9px] font-mono bg-red-500/10 text-red-500 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 w-fit mb-3">
              <Sparkles className="w-3 h-3 text-red-500" />
              Gemini AI Integration
            </span>
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mb-1.5">Destination Security Review</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
              Enter any global city or country to instantly compile a smart localized danger rating, common scams matrix, disaster checklists, and phone numbers.
            </p>

            <form onSubmit={handleGenerateAIAdvice} className="space-y-3">
              <div className="relative">
                <input 
                  type="text"
                  placeholder="e.g. Rome, Thailand, Nairobi..."
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full bg-white dark:bg-[#161618] border border-slate-200 dark:border-white/5 rounded-xl py-2.5 pl-9 pr-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:text-white"
                  required
                />
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              </div>

              <button
                type="submit"
                disabled={isLoadingAI}
                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white font-medium text-xs py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1 cursor-pointer"
              >
                {isLoadingAI ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Consulting Gemini Core...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 fill-white" />
                    <span>Generate Smart Guard Advice</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* AI Result Card */}
          {aiError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 p-4 rounded-xl text-xs">
              <ShieldAlert className="w-4 h-4 text-red-500 inline mr-1" />
              <span>Could not generate advice. Error: {aiError}</span>
            </div>
          )}

          {aiResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-[#161618] border border-slate-250 dark:border-white/5 rounded-2xl p-5 shadow-xs space-y-4"
            >
              {/* Header result */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3">
                <div>
                  <h4 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100">{aiResult.destination}</h4>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                    <Compass className="w-3 h-3 text-red-500" />
                    {aiResult.isAI ? 'Gemini 3.5 Generated' : 'Trip Shield Database Advisor'}
                  </span>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                  aiResult.safetyLevel.toLowerCase().includes('safe') 
                    ? 'bg-green-500/20 text-green-500' 
                    : aiResult.safetyLevel.toLowerCase().includes('high') 
                    ? 'bg-red-500/20 text-red-500'
                    : 'bg-amber-500/20 text-amber-500'
                }`}>
                  {aiResult.safetyLevel}
                </span>
              </div>

              {/* Scams */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-red-500 flex items-center gap-1.5 uppercase tracking-wider">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                  Local Scam Warnings:
                </span>
                <ul className="text-xs space-y-1 text-slate-600 dark:text-slate-400 list-disc pl-4.5 leading-relaxed">
                  {aiResult.localScams.map((scam, i) => <li key={i}>{scam}</li>)}
                </ul>
              </div>

              {/* Hazards */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-amber-500 flex items-center gap-1.5 uppercase tracking-wider">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  Disaster & Environmental Tips:
                </span>
                <ul className="text-xs space-y-1 text-slate-600 dark:text-slate-400 list-disc pl-4.5 leading-relaxed">
                  {aiResult.disasters.map((dis, i) => <li key={i}>{dis}</li>)}
                </ul>
              </div>

              {/* Checklist */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-red-500 flex items-center gap-1.5 uppercase tracking-wider">
                  <CheckCircle className="w-3.5 h-3.5 text-red-500" />
                  Pre-departure Action Checklist:
                </span>
                <ul className="text-xs space-y-1 text-slate-600 dark:text-slate-400 list-decimal pl-4.5 leading-relaxed">
                  {aiResult.emergencyChecklist.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </div>

              {/* Local emergency numbers */}
              <div className="bg-slate-50 dark:bg-[#0F0F11] p-3 rounded-xl border border-slate-100 dark:border-white/5 grid grid-cols-3 gap-2 text-center text-[11px] font-mono text-slate-500">
                <div>
                  <span className="block text-[9px] font-bold text-slate-400">POLICE</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{aiResult.numbers.police}</span>
                </div>
                <div className="border-x border-slate-150 dark:border-white/5">
                  <span className="block text-[9px] font-bold text-slate-400">MEDICAL</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{aiResult.numbers.ambulance}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400">FIRE</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{aiResult.numbers.fire}</span>
                </div>
              </div>

              {/* General Advice text */}
              <p className="text-[11px] text-slate-400 italic leading-relaxed border-t border-slate-100 dark:border-white/5 pt-3">
                "{aiResult.generalAdvice}"
              </p>

              {/* Warning about mock */}
              {!aiResult.isAI && (
                <div className="text-[9px] text-slate-400 bg-amber-500/5 p-2 rounded border border-amber-500/10">
                  **Notice:** Displaying preloaded offline safety parameters. Configure `GEMINI_API_KEY` to load live contextual summaries.
                </div>
              )}
            </motion.div>
          )}
        </div>

        {/* Right Column: Preloaded Safety Manual */}
        <div className="lg:col-span-7 space-y-4">
          {/* Tabs header */}
          <div className="flex bg-slate-100 dark:bg-[#0F0F11] p-1 rounded-xl border border-slate-200 dark:border-white/5">
            {[
              { id: 'all', label: '📖 All Guides' },
              { id: 'scam', label: '💳 Scams' },
              { id: 'disaster', label: '🌪️ Hazards' },
              { id: 'medical', label: '🏥 Medical' },
              { id: 'security', label: '🛡️ Security' },
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-1 py-1.5 text-[11px] font-medium rounded-lg transition-all cursor-pointer ${activeCategory === cat.id ? 'bg-white dark:bg-[#161618] text-red-500 dark:text-red-500 shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Safety Manual Cards */}
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {filteredTips.map((tip, idx) => (
              <motion.div
                key={tip.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-2">
                  <span className="font-display font-bold text-sm text-slate-800 dark:text-slate-100">{tip.title}</span>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                    tip.category === 'scam' ? 'bg-red-500/10 text-red-500' :
                    tip.category === 'disaster' ? 'bg-amber-500/10 text-amber-500' :
                    tip.category === 'medical' ? 'bg-green-500/10 text-green-500' :
                    'bg-red-500/10 text-red-500'
                  }`}>
                    {tip.category}
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {tip.description}
                </p>

                {/* Steps checklist */}
                <div className="space-y-2 bg-slate-50 dark:bg-[#0F0F11] p-4 rounded-xl border border-slate-100 dark:border-white/5">
                  <span className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-1">Defense Protocol Checklist</span>
                  <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-350">
                    {tip.steps.map((step, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <span className="w-4.5 h-4.5 bg-red-500/10 text-red-500 text-[10px] font-mono rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
