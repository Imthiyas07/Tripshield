import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldAlert, ShieldCheck, Radio, Signal, MapPin, PhoneCall, 
  Clock, Server, Users, Landmark, FileText, CheckCircle2 
} from 'lucide-react';
import { SOSLog } from '../types';

interface DashboardProps {
  onNavigate: (section: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [sosLogs, setSosLogs] = useState<SOSLog[]>([]);
  const [gpsAddress, setGpsAddress] = useState('Paris, France (Simulated Lock)');
  const [systemUptime, setSystemUptime] = useState('99.98%');
  const [signalBars, setSignalBars] = useState(4);
  const [battery, setBattery] = useState(94);
  
  // Contacts and checklist quick indicators count
  const [contactsCount, setContactsCount] = useState(0);
  const [checklistProgress, setChecklistProgress] = useState(0);

  // Fetch recent SOS logs from Express server and merge with local history
  const fetchSOSHistory = async () => {
    let serverLogs: any[] = [];
    try {
      const response = await fetch('/api/sos');
      if (response.ok) {
        serverLogs = await response.json();
      }
    } catch (e) {
      console.warn('Backend SOS log fetch offline fallback:', e);
    }

    // Load local history from LocalStorage
    let localLogs: any[] = [];
    const storedHistory = localStorage.getItem('tripshield_local_sos_history');
    if (storedHistory) {
      try {
        localLogs = JSON.parse(storedHistory);
      } catch (e) {
        console.error('Failed to parse local history on dashboard', e);
      }
    }

    // Merge logs, avoiding duplicate IDs
    const mergedLogsMap = new Map<string, any>();
    
    // Add local logs first (so we preserve any queued status)
    localLogs.forEach((log) => {
      if (log && log.id) {
        mergedLogsMap.set(log.id, log);
      }
    });

    // Add server logs
    serverLogs.forEach((log) => {
      if (log && log.id) {
        const existing = mergedLogsMap.get(log.id);
        mergedLogsMap.set(log.id, {
          ...log,
          status: existing?.status || log.status || 'sent'
        });
      }
    });

    // Sort chronologically (newest first)
    const sorted = Array.from(mergedLogsMap.values()).sort((a, b) => {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });

    setSosLogs(sorted);
  };

  // Fetch count of contact cards and check localStorage
  const checkStateParams = async () => {
    try {
      const response = await fetch('/api/contacts');
      if (response.ok) {
        const data = await response.json();
        setContactsCount(data.length);
      }
    } catch (e) {}

    const savedChecklist = localStorage.getItem('tripshield_checklist');
    if (savedChecklist) {
      try {
        const items = JSON.parse(savedChecklist);
        const completed = items.filter((i: any) => i.completed).length;
        setChecklistProgress(items.length > 0 ? Math.round((completed / items.length) * 100) : 0);
      } catch (e) {}
    } else {
      setChecklistProgress(0);
    }
  };

  useEffect(() => {
    fetchSOSHistory();
    checkStateParams();
    
    // Periodically fluctuate indicators slightly for extreme simulation quality
    const interval = setInterval(() => {
      setSignalBars(prev => Math.max(2, Math.min(5, prev + (Math.random() > 0.6 ? 1 : Math.random() > 0.6 ? -1 : 0))));
      setBattery(prev => Math.max(10, prev - 1));
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Dynamic Status bar banner */}
      <div className="bg-white dark:bg-[#0F0F11] border border-slate-150 dark:border-white/5 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm relative overflow-hidden">
        {/* Abstract background graphics */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-xl pointer-events-none"></div>

        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 dark:bg-red-500/20 flex items-center justify-center text-red-500 relative">
            <Radio className="w-6 h-6 animate-pulse" />
            <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
          </div>
          <div>
            <span className="text-[10px] tracking-widest font-mono text-slate-500 font-bold uppercase">ACTIVE GUARD ACTIVE</span>
            <h2 className="text-lg font-display font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              Trip Shield Sentinel Operational
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button 
            onClick={() => onNavigate('sos')}
            className="bg-red-600 hover:bg-red-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md shadow-red-500/15"
          >
            ACTIVATE SOS CHANNELS
          </button>
          <button 
            onClick={fetchSOSHistory}
            className="bg-slate-100 dark:bg-[#161618] hover:bg-slate-200 dark:hover:bg-[#0F0F11] text-slate-600 dark:text-slate-300 font-semibold text-xs px-4 py-2.5 rounded-xl transition-all border border-slate-200 dark:border-white/5 flex items-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5 text-red-500" />
            Check Feeds
          </button>
        </div>
      </div>

      {/* Main Grid Bento */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Bento 1: Georeferenced Location lock details */}
        <div className="md:col-span-8 bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-5 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <span className="text-[9px] font-mono font-bold tracking-widest text-red-500 uppercase bg-red-500/10 px-2 py-0.5 rounded">GPS Telemetry Status</span>
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mt-2 mb-1.5">Geolocated Satellite Coordinates</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Your real-time coordinates are persistently synchronized below. During an SOS, these parameters are packaged and broadcasted over offline satellite relays.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-[#0F0F11] p-4 rounded-xl border border-slate-100 dark:border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 font-mono text-xs">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/10 rounded-lg text-red-500">
                <MapPin className="w-4 h-4 animate-bounce" />
              </div>
              <div>
                <span className="block font-bold text-slate-700 dark:text-slate-300">GEO-LOCK:</span>
                <span className="text-[11px] text-slate-400">48.8566° N, 2.3522° E (Paris Zone)</span>
              </div>
            </div>
            
            <button 
              onClick={() => onNavigate('map')}
              className="text-xs font-bold text-red-500 hover:underline flex items-center gap-1"
            >
              View Offline Vector Map →
            </button>
          </div>
        </div>

        {/* Bento 2: Diagnostics overview */}
        <div className="md:col-span-4 bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="border-b border-slate-100 dark:border-white/5 pb-2.5 mb-3.5">
            <h3 className="font-display font-bold text-xs text-slate-400 uppercase tracking-wider">Device Health</h3>
          </div>

          <div className="space-y-3 font-mono text-xs text-slate-500 dark:text-slate-400">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5">
                <Signal className="w-3.5 h-3.5 text-red-500 animate-pulse" /> Signal Lock:
              </span>
              <span className="text-slate-850 dark:text-slate-200 font-bold">{signalBars}/5 Satellite links</span>
            </div>
            <div className="flex justify-between items-center">
              <span>🔋 Backup Battery:</span>
              <span className="text-slate-850 dark:text-slate-200 font-bold">{battery}% Reserve</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-red-500" /> API Server:
              </span>
              <span className="text-red-500 font-bold">STABLE CONNECTION</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 text-[10px] text-slate-500 italic">
            **PWA local sandbox cache successfully mapped.**
          </div>
        </div>

        {/* Bento 3: Quick Stats Widgets Grid */}
        <div className="md:col-span-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          {/* Quick Stat 1: Contacts */}
          <div 
            onClick={() => onNavigate('contacts')}
            className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-4 shadow-xs flex items-center gap-3 cursor-pointer hover:border-red-500/30 transition-all group"
          >
            <div className="p-3 rounded-xl bg-red-500/10 text-red-500 group-hover:scale-105 transition-all">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">Guard Profile Set</span>
              <span className="text-[10px] text-slate-400 font-mono">{contactsCount} Saved Contacts</span>
            </div>
          </div>

          {/* Quick Stat 2: Checklist */}
          <div 
            onClick={() => onNavigate('checklist')}
            className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-4 shadow-xs flex items-center gap-3 cursor-pointer hover:border-red-500/30 transition-all group"
          >
            <div className="p-3 rounded-xl bg-red-500/10 text-red-500 group-hover:scale-105 transition-all">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">Travel Preparedness</span>
              <span className="text-[10px] text-slate-400 font-mono">{checklistProgress}% Completed</span>
            </div>
          </div>

          {/* Quick Stat 3: Speed dial */}
          <div 
            onClick={() => onNavigate('numbers')}
            className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-4 shadow-xs flex items-center gap-3 cursor-pointer hover:border-red-500/30 transition-all group"
          >
            <div className="p-3 rounded-xl bg-red-500/10 text-red-500 group-hover:scale-105 transition-all">
              <PhoneCall className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">Universal Direct Codes</span>
              <span className="text-[10px] text-slate-400 font-mono">14+ Countries Indexed</span>
            </div>
          </div>

        </div>

        {/* Bento 4: Distress Broadcast Timeline logs */}
        <div className="md:col-span-12 bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-5 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-2">
            <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <ShieldAlert className="w-4.5 h-4.5 text-red-500" />
              Active Distress Transmission History
            </h3>
            <span className="text-[10px] font-mono text-slate-500">Total logs: {sosLogs.length}</span>
          </div>

          {sosLogs.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              **No distress alerts transmitted. System standby normal.**
            </div>
          ) : (
            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 text-left">
              {sosLogs.map(log => (
                <div 
                  key={log.id}
                  className="bg-slate-50 dark:bg-[#0F0F11] p-4 border border-slate-150 dark:border-white/5 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-250 font-mono">DISTRESS ACTIVE</span>
                      <span className="text-[9px] font-mono bg-slate-200 dark:bg-[#161618] text-slate-500 px-2 py-0.5 rounded">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono leading-relaxed bg-white dark:bg-[#161618] p-2.5 rounded border border-slate-100 dark:border-white/5 italic">
                      "{log.distressMessage}"
                    </p>
                  </div>

                  <div className="flex flex-col items-start sm:items-end text-xs font-mono gap-1 text-slate-500">
                    <span className={`font-bold flex items-center gap-1 ${log.status === 'queued' ? 'text-amber-500 animate-pulse' : 'text-red-500'}`}>
                      {log.status === 'queued' ? '⏳ OFFLINE_QUEUED' : '🛰️ BROADCAST_SENT'}
                    </span>
                    <span>LAT: {log.location.lat.toFixed(4)}</span>
                    <span>LNG: {log.location.lng.toFixed(4)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
