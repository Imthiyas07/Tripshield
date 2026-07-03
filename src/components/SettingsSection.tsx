import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Settings, Sun, Moon, MessageSquare, ShieldAlert, Wifi, Database, Info, 
  Map, Bell, RefreshCw, Check
} from 'lucide-react';

interface SettingsProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function SettingsSection({ darkMode, onToggleDarkMode }: SettingsProps) {
  // SOS custom message
  const [sosMessage, setSosMessage] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncDone, setSyncDone] = useState(false);
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('tripshield_sos_template');
    if (saved) {
      setSosMessage(saved);
    } else {
      const defaultTemplate = "EMERGENCY! This is an automated distress trigger from Trip Shield. I require assistance. Check my coordinates:";
      setSosMessage(defaultTemplate);
      localStorage.setItem('tripshield_sos_template', defaultTemplate);
    }
  }, []);

  const handleSaveMessage = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('tripshield_sos_template', sosMessage);
    alert('Custom SOS template successfully registered in LocalStorage.');
  };

  const handleManualSync = () => {
    setIsSyncing(true);
    setSyncDone(false);
    setTimeout(() => {
      setIsSyncing(false);
      setSyncDone(true);
      setTimeout(() => setSyncDone(false), 2500);
    }, 1800);
  };

  return (
    <div className="space-y-6">
      {/* Settings Header */}
      <div>
        <h2 className="text-2xl font-display font-semibold tracking-tight dark:text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-red-500" />
          Trip Settings Console
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Personalize emergency distress protocols, telemetry, and visual presets
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SOS Template Card */}
        <div className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <form onSubmit={handleSaveMessage} className="space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-white/5 pb-2.5">
              <div className="p-1.5 rounded-lg bg-red-500/10 text-red-500">
                <MessageSquare className="w-4 h-4" />
              </div>
              <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100">Distress SMS Template</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Define the customized distress broadcast message dispatched automatically to your emergency contacts during an active SOS long-press.
            </p>

            <textarea
              rows={4}
              value={sosMessage}
              onChange={(e) => setSosMessage(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#0F0F11] border border-slate-200 dark:border-white/5 rounded-xl p-3 text-xs leading-relaxed focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:text-white font-mono"
              placeholder="Type your emergency instructions here..."
              required
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-4.5 py-2 rounded-xl transition-all shadow-sm cursor-pointer"
              >
                Save Custom Template
              </button>
            </div>
          </form>
        </div>

        {/* Configurations column */}
        <div className="space-y-4">
          {/* Visual Theme & Notifications */}
          <div className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-white/5 pb-2.5">
              <div className="p-1.5 rounded-lg bg-red-500/10 text-red-500">
                <Sun className="w-4 h-4" />
              </div>
              <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100">Visuals & Warnings</h3>
            </div>

            {/* Toggle dark mode */}
            <div className="flex items-center justify-between py-1.5">
              <div>
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Dark Mode Visual Canvas</span>
                <span className="text-[10px] text-slate-400">Reduce retinal fatigue in night-time hazard zones</span>
              </div>
              <button
                onClick={onToggleDarkMode}
                className="bg-slate-100 dark:bg-[#0F0F11] border border-slate-200 dark:border-white/5 p-2.5 rounded-xl transition-all hover:bg-slate-200 dark:hover:bg-white/5 cursor-pointer"
                title="Toggle Theme Mode"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-700" />}
              </button>
            </div>

            {/* Toggle system alerts */}
            <div className="flex items-center justify-between border-t border-slate-50 dark:border-white/5 pt-3 py-1.5">
              <div>
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Mock Satellite Network Audio</span>
                <span className="text-[10px] text-slate-400">Emit warning audio cues during active SOS logs</span>
              </div>
              <button
                onClick={() => setNotifications(!notifications)}
                className={`py-1.5 px-3 text-xs rounded-lg font-bold transition-all border cursor-pointer ${notifications ? 'bg-red-50 border-red-250 text-red-500 dark:bg-red-950/20 dark:border-red-900 dark:text-red-400' : 'bg-slate-100 border-slate-200 text-slate-400 dark:bg-[#0F0F11] dark:border-white/5'}`}
              >
                {notifications ? 'ENABLED' : 'MUTED'}
              </button>
            </div>
          </div>

          {/* Service Worker dynamic cache */}
          <div className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-white/5 pb-2.5">
              <div className="p-1.5 rounded-lg bg-red-500/10 text-red-500">
                <Wifi className="w-4 h-4" />
              </div>
              <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100">Service Worker Map Diagnostics</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Trip Shield pre-caches safety guides, checklists, and vector coordinates locally via `sw.js` for offline independence.
            </p>

            <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0F0F11] p-3 rounded-xl border border-slate-100 dark:border-white/5">
              <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500">
                <Database className="w-4 h-4 text-red-500" />
                <span>CACHE SIZE: ~2.4MB</span>
              </div>
              
              <button
                onClick={handleManualSync}
                disabled={isSyncing}
                className="bg-white dark:bg-[#161618] hover:bg-slate-50 border border-slate-200 dark:border-white/5 font-bold text-[10px] px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer dark:text-white disabled:opacity-60"
              >
                {isSyncing ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin text-red-500" />
                    <span>Syncing...</span>
                  </>
                ) : syncDone ? (
                  <>
                    <Check className="w-3 h-3 text-green-500" />
                    <span className="text-green-500">Synced Offline</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3 h-3" />
                    <span>Force Cache Sync</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Security alert footnote */}
      <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-start gap-3 text-red-800 dark:text-red-400">
        <ShieldAlert className="w-5 h-5 flex-shrink-0 text-red-500 mt-0.5" />
        <div className="text-xs space-y-1">
          <p className="font-bold">Distress SMS Transmit Warning</p>
          <p className="leading-relaxed opacity-90">
            SMS triggers are dispatched through a mock satellite telemetry relay in the sandboxed developer window. In physical emergencies, leverage manual local emergency number cards or direct dialing services.
          </p>
        </div>
      </div>
    </div>
  );
}
