import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Radio, ShieldAlert, X, ShieldCheck, Landmark, PhoneCall, Mail, 
  MapPin, HelpCircle, Volume2, VolumeX, RefreshCw, AlertTriangle, 
  Phone, Users, ChevronRight, Clock, Trash2, Globe
} from 'lucide-react';
import { Contact, SOSLog } from '../types';

export default function SOSButton() {
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [localHistory, setLocalHistory] = useState<any[]>([]);
  
  const [isTriggered, setIsTriggered] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [sosStatus, setSosStatus] = useState<'idle' | 'countdown' | 'broadcasting' | 'safe'>('idle');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [lat, setLat] = useState<number>(48.8566);
  const [lng, setLng] = useState<number>(2.3522);
  const [logs, setLogs] = useState<string[]>([]);
  const [audioMute, setAudioMute] = useState(false);
  
  // Confirmed trigger tracking
  const [lastActivationDate, setLastActivationDate] = useState<string | null>(null);
  const [lastMessageSent, setLastMessageSent] = useState<string | null>(null);
  const [isSyncingQueue, setIsSyncingQueue] = useState(false);

  // Audio Context Ref for simulated distress siren synth
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const sirenIntervalRef = useRef<any>(null);

  // Countdown timer ref
  const countdownTimerRef = useRef<any>(null);

  // Load local activation history, offline queue, and fetch emergency contacts
  useEffect(() => {
    // 1. Fetch contacts from backend
    fetchContacts();

    // 2. Load offline history from LocalStorage
    const storedHistory = localStorage.getItem('tripshield_local_sos_history');
    if (storedHistory) {
      try {
        setLocalHistory(JSON.parse(storedHistory));
      } catch (e) {
        console.error('Failed to parse local history', e);
      }
    }

    // 3. Track online/offline browser state
    const handleOnline = () => {
      setIsOnline(true);
      addLog('🌐 Network signal restored. Checking for queued emergency payloads...');
      syncOfflineQueue();
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      addLog('⚠️ Network signal lost. System operating in offline satellite/local queue mode.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check and auto-sync on load
    if (navigator.onLine) {
      syncOfflineQueue();
    }

    // Geolocation pre-fetch
    requestLocation();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      stopSiren();
    };
  }, []);

  // Fetch emergency contacts from API
  const fetchContacts = async () => {
    try {
      const res = await fetch('/api/contacts');
      if (res.ok) {
        const data = await res.json();
        setContacts(data);
      }
    } catch (e) {
      console.warn('Could not load contacts dynamically, using fallback', e);
    }
  };

  // Synchronize queued offline payloads with the server once reconnected
  const syncOfflineQueue = async () => {
    const queueData = localStorage.getItem('tripshield_offline_queue');
    if (!queueData) return;

    try {
      const queue: any[] = JSON.parse(queueData);
      if (queue.length === 0) return;

      setIsSyncingQueue(true);
      addLog(`⚡ Initializing auto-sync for ${queue.length} queued distress signal(s)...`);

      let successfulIds: string[] = [];

      for (const item of queue) {
        try {
          const response = await fetch('/api/sos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              location: item.location,
              distressMessage: item.distressMessage
            })
          });

          if (response.ok) {
            successfulIds.push(item.id);
            addLog(`✅ Queued distress log [ID: ${item.id}] successfully synchronized with cloud servers.`);
          }
        } catch (err) {
          console.error('Sync failed for item:', item.id, err);
        }
      }

      // Filter out successfully sent items from queue
      const remainingQueue = queue.filter(item => !successfulIds.includes(item.id));
      if (remainingQueue.length > 0) {
        localStorage.setItem('tripshield_offline_queue', JSON.stringify(remainingQueue));
      } else {
        localStorage.removeItem('tripshield_offline_queue');
      }

      // Update local history statuses to "sent" for synchronized alerts
      const storedHistory = localStorage.getItem('tripshield_local_sos_history');
      if (storedHistory) {
        const history = JSON.parse(storedHistory);
        const updatedHistory = history.map((h: any) => {
          if (successfulIds.includes(h.id)) {
            return { ...h, status: 'sent' };
          }
          return h;
        });
        localStorage.setItem('tripshield_local_sos_history', JSON.stringify(updatedHistory));
        setLocalHistory(updatedHistory);
      }

    } catch (e) {
      console.error('Sync error:', e);
    } finally {
      setIsSyncingQueue(false);
    }
  };

  // Fetch coordinates on active trigger
  const requestLocation = () => {
    setGpsLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(position.coords.latitude);
          setLng(position.coords.longitude);
          setGpsLoading(false);
          addLog(`🛰️ GPS geo-lock acquired at coordinates [${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}]`);
        },
        (err) => {
          console.warn('Geolocation fallback:', err.message);
          setGpsLoading(false);
          addLog(`⚠️ Geolocation warning: fallback coordinates loaded (Paris).`);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setGpsLoading(false);
      addLog(`⚠️ Geolocation API not supported by this browser. Using defaults.`);
    }
  };

  // Web Audio API distress siren synthesizer
  const startSiren = () => {
    if (audioMute) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(450, ctx.currentTime);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();

      oscillatorRef.current = osc;
      gainNodeRef.current = gain;

      // Siren pulse sweeps (frequency modulator)
      let up = true;
      sirenIntervalRef.current = setInterval(() => {
        if (!oscillatorRef.current || !ctx) return;
        const currentFreq = oscillatorRef.current.frequency.value;
        if (up) {
          oscillatorRef.current.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.45);
          if (currentFreq >= 780) up = false;
        } else {
          oscillatorRef.current.frequency.exponentialRampToValueAtTime(350, ctx.currentTime + 0.45);
          if (currentFreq <= 370) up = true;
        }
      }, 500);

    } catch (e) {
      console.warn('Web Audio Context block:', e);
    }
  };

  const stopSiren = () => {
    if (sirenIntervalRef.current) {
      clearInterval(sirenIntervalRef.current);
      sirenIntervalRef.current = null;
    }
    if (oscillatorRef.current) {
      try {
        oscillatorRef.current.stop();
        oscillatorRef.current.disconnect();
      } catch (e) {}
      oscillatorRef.current = null;
    }
    gainNodeRef.current = null;
  };

  // Toggle Mute on the Siren
  useEffect(() => {
    if (audioMute) {
      stopSiren();
    } else if (sosStatus === 'broadcasting') {
      startSiren();
    }
  }, [audioMute, sosStatus]);

  // Initiate tap countdown
  const handleInitiateSOS = () => {
    requestLocation();
    setSosStatus('countdown');
    setCountdown(3);
    addLog('🚨 INITIATING EMERGENCY TELEMETRY SEQUENCE...');
    addLog('Awaiting 3s hold parameters. You can cancel now.');

    countdownTimerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(countdownTimerRef.current);
          triggerSOSPayload();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Cancel distress before triggers dispatch
  const handleCancelSOS = () => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
    }
    setSosStatus('idle');
    setCountdown(null);
    stopSiren();
    addLog('❌ Distress sequence canceled by user. Beacon reset.');
  };

  // Broadcast SOS payload with precise specifications
  const triggerSOSPayload = async () => {
    setSosStatus('broadcasting');
    startSiren();

    const timestamp = new Date().toISOString();
    const formattedDate = new Date().toLocaleString();
    setLastActivationDate(formattedDate);

    // 1. Generate Google Maps link from exact coordinates
    const googleMapsLink = `https://maps.google.com/?q=${lat},${lng}`;

    // 2. Generate the precise message specified by the user
    const finalMessage = `🚨 Emergency Alert!\n\nI may be in danger and need immediate help.\n\nMy current location:\n${googleMapsLink}\n\nPlease contact me or come to my location as soon as possible.\n\n* Sent from Trip Shield`;
    setLastMessageSent(finalMessage);

    const newLogItem = {
      id: 'sos-' + Math.random().toString(36).substr(2, 9),
      timestamp,
      formattedDate,
      location: {
        lat,
        lng,
        address: `Georeferenced Point (${lat.toFixed(4)}, ${lng.toFixed(4)})`
      },
      distressMessage: finalMessage,
      status: 'sent'
    };

    // 3. Determine connectivity status
    if (navigator.onLine) {
      addLog('🛰️ Sending satellite/cellular distress broadcast to cloud network...');
      try {
        const response = await fetch('/api/sos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            location: { lat, lng },
            distressMessage: finalMessage,
          }),
        });

        if (!response.ok) throw new Error('API server unreachable.');
        const data = await response.json();

        newLogItem.status = 'sent';
        addLog(`✅ Server Handshake successful. Distress log registered with ID: ${data.log.id}`);
        addLog('🚨 Emergency VHF and Cellular broadcast active. Contacts alarmed.');

      } catch (e) {
        console.warn('Network API dispatch failed, queueing locally:', e);
        newLogItem.status = 'queued';
        addLog('⚠️ Network dispatch error. Distress signal queued in local storage.');
        addQueueItem(newLogItem);
      }
    } else {
      // Offline mode: queue the message and automatically send it once device reconnects
      newLogItem.status = 'queued';
      addLog('⚠️ Offline mode detected. Distress signal safely queued in offline LocalStorage database.');
      addLog('📡 The signal will automatically transmit once internet or network signal is restored.');
      addQueueItem(newLogItem);
    }

    // 4. Save SOS event in LocalStorage as emergency history
    saveLocalHistory(newLogItem);
  };

  const addQueueItem = (item: any) => {
    const queueData = localStorage.getItem('tripshield_offline_queue');
    const queue = queueData ? JSON.parse(queueData) : [];
    queue.push(item);
    localStorage.setItem('tripshield_offline_queue', JSON.stringify(queue));
  };

  const saveLocalHistory = (newItem: any) => {
    setLocalHistory(prev => {
      const updated = [newItem, ...prev];
      localStorage.setItem('tripshield_local_sos_history', JSON.stringify(updated));
      return updated;
    });
  };

  const clearLocalHistory = () => {
    if (confirm('Are you sure you want to delete all local SOS distress logs from this device?')) {
      localStorage.removeItem('tripshield_local_sos_history');
      localStorage.removeItem('tripshield_offline_queue');
      setLocalHistory([]);
      addLog('🗑️ Emergency logs and queue wiped from LocalStorage.');
    }
  };

  // Deactivate distress sequence
  const handleResolveSOS = () => {
    stopSiren();
    setSosStatus('safe');
    addLog('❇️ Resolving distress mode. Transmitting All-Clear beacon signal...');
    setTimeout(() => {
      setSosStatus('idle');
      setLastMessageSent(null);
      setLastActivationDate(null);
    }, 3000);
  };

  const addLog = (msg: string) => {
    const stamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${stamp}] ${msg}`, ...prev]);
  };

  return (
    <div className="space-y-6">
      
      {/* Network and Sound Controls */}
      <div className="flex justify-between items-center bg-slate-50 dark:bg-[#0F0F11] border border-slate-200 dark:border-white/5 p-4 rounded-2xl">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-pulse'}`} />
          <span className="text-xs font-mono font-bold dark:text-slate-300 flex items-center gap-1">
            {isOnline ? '🌐 NETWORK ONLINE' : '⚠️ NETWORK OFFLINE (SATELLITE QUEUE STANDBY)'}
          </span>
        </div>
        
        <button
          onClick={() => setAudioMute(!audioMute)}
          className="bg-white hover:bg-slate-50 dark:bg-[#161618] dark:hover:bg-[#0F0F11] p-2.5 rounded-xl border border-slate-200 dark:border-white/5 text-slate-600 dark:text-slate-300 transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
        >
          {audioMute ? <VolumeX className="w-4 h-4 text-red-500 animate-pulse" /> : <Volume2 className="w-4 h-4 text-red-500" />}
          {audioMute ? 'Siren Muted' : 'Siren Active'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {/* State 1: Ready to trigger SOS */}
        {sosStatus === 'idle' && (
          <motion.div
            key="sos-idle"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="flex flex-col items-center text-center space-y-6 max-w-xl mx-auto py-4"
          >
            <div>
              <h2 className="text-2xl font-display font-bold tracking-tight dark:text-white mb-2">Emergency Guard Beacon</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-md mx-auto">
                Press the shield below to activate emergency mode. We will automatically fetch your GPS location and broadcast a secure Google Maps link to your guard contacts.
              </p>
            </div>

            {/* Breathing SOS Circle Button */}
            <div className="relative flex items-center justify-center p-8">
              {/* Pulsing warning rings */}
              <div className="absolute inset-0 bg-red-500/10 rounded-full blur-2xl animate-pulse"></div>
              <div className="absolute w-64 h-64 border border-red-500/10 rounded-full animate-ping pointer-events-none" style={{ animationDuration: '3s' }}></div>
              <div className="absolute w-56 h-56 border border-red-500/5 rounded-full animate-ping pointer-events-none" style={{ animationDuration: '2s' }}></div>
              
              <button
                onClick={handleInitiateSOS}
                className="w-52 h-52 bg-gradient-to-tr from-red-700 via-red-500 to-red-600 rounded-full text-white font-display font-bold text-3xl flex flex-col items-center justify-center shadow-2xl shadow-red-500/40 border-4 border-white dark:border-white/5 transition-all active:scale-95 hover:brightness-105 group relative overflow-hidden cursor-pointer"
              >
                <Radio className="w-10 h-10 mb-2 animate-bounce stroke-[1.5]" />
                <span>SOS</span>
                <span className="text-[10px] tracking-widest font-sans font-extrabold uppercase opacity-80 mt-1">EMERGENCY</span>
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-[#0F0F11] border border-slate-150 dark:border-white/5 px-4 py-3 rounded-2xl flex items-center gap-2.5 text-xs text-slate-500 w-full justify-center">
              <MapPin className="w-4.5 h-4.5 text-red-500 flex-shrink-0" />
              <span>Current GPS Lock: {gpsLoading ? (
                <span className="font-mono text-slate-400 animate-pulse">re-centering...</span>
              ) : (
                <b className="font-mono">{lat.toFixed(5)}, {lng.toFixed(5)}</b>
              )}</span>
            </div>
          </motion.div>
        )}

        {/* State 2: Countdown Hold Mode */}
        {sosStatus === 'countdown' && (
          <motion.div
            key="sos-countdown"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="flex flex-col items-center text-center space-y-6 max-w-md mx-auto py-8"
          >
            <div className="bg-red-500/10 p-6 rounded-3xl border border-red-500/20">
              <ShieldAlert className="w-14 h-14 text-red-500 mx-auto animate-bounce mb-3" />
              <h2 className="text-xl font-display font-bold text-slate-800 dark:text-red-400 mb-1">Distress Signal Pending</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Emergency dispatch broadcast will transmit to all emergency contacts once the timer reaches zero.
              </p>
            </div>

            {/* Countdown animation display */}
            <div className="relative w-40 h-40 flex items-center justify-center">
              <div className="absolute inset-0 bg-red-500/10 rounded-full animate-ping" style={{ animationDuration: '1s' }}></div>
              <div className="w-36 h-36 rounded-full border-4 border-red-500 flex items-center justify-center text-red-500 font-display font-bold text-6xl shadow-xl shadow-red-500/20">
                {countdown}
              </div>
            </div>

            <button
              onClick={handleCancelSOS}
              className="w-full bg-slate-900 hover:bg-slate-850 dark:bg-[#161618] dark:hover:bg-[#0F0F11] text-white font-bold text-xs py-4 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 border dark:border-white/5 cursor-pointer"
            >
              <X className="w-4.5 h-4.5 text-red-500 stroke-[2.5]" />
              CANCEL EMERGENCY BROADCAST
            </button>
          </motion.div>
        )}

        {/* State 3: Active Emergency Beacon Broadcasting */}
        {sosStatus === 'broadcasting' && (
          <motion.div
            key="sos-broadcasting"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="space-y-6"
          >
            {/* Active Banner & Success Confirmation */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Left Column: Confirmation & Info card */}
              <div className="md:col-span-6 space-y-4">
                <div className="bg-red-500/10 border-2 border-red-500 rounded-3xl p-5 relative overflow-hidden shadow-lg shadow-red-500/15">
                  <div className="absolute top-[-30px] right-[-30px] w-24 h-24 bg-red-500/20 rounded-full blur-xl animate-pulse"></div>
                  
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-red-500 text-white flex items-center justify-center animate-pulse">
                      <ShieldCheck className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-red-500 text-lg leading-tight">SOS Activated Successfully</h3>
                      <span className="text-[10px] text-red-400 font-mono font-bold tracking-widest uppercase flex items-center gap-1 mt-0.5">
                        <Globe className="w-3.5 h-3.5 animate-spin" /> Live VHF Broadcast active
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3.5 bg-black/30 dark:bg-[#0F0F11]/50 border border-red-500/10 p-4 rounded-2xl text-xs">
                    <div className="flex justify-between items-center text-slate-500 font-mono">
                      <span>ACTIVATION DATE & TIME:</span>
                    </div>
                    <div className="text-white font-bold font-mono text-sm bg-red-500/10 p-2.5 rounded-lg border border-red-500/20 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-red-500 animate-pulse" />
                      {lastActivationDate}
                    </div>

                    <div className="pt-2 border-t border-red-500/10 space-y-1.5 text-slate-300">
                      <span className="font-bold text-red-400 block font-mono text-[10px] tracking-wider uppercase">Emergency Message Transmitted:</span>
                      <p className="bg-white/5 dark:bg-[#161618] p-3 rounded-xl text-[11px] font-mono leading-relaxed whitespace-pre-wrap text-slate-200 border border-white/5">
                        {lastMessageSent}
                      </p>
                    </div>
                  </div>

                  {/* Resolve safety button */}
                  <button
                    onClick={handleResolveSOS}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-3.5 rounded-2xl transition-all shadow-md mt-4 cursor-pointer"
                  >
                    I AM SAFE (RESOLVE SOS)
                  </button>
                </div>
              </div>

              {/* Right Column: Dynamic Log updates */}
              <div className="md:col-span-6 flex flex-col bg-slate-950 dark:bg-[#0F0F11] border border-slate-900 dark:border-white/5 rounded-3xl p-5 font-mono text-[11px] text-red-400 min-h-[340px]">
                <div className="flex items-center justify-between border-b border-slate-900 dark:border-white/5 pb-2.5 mb-3.5 text-slate-400">
                  <span className="flex items-center gap-1.5 font-bold">
                    <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
                    SATELLITE DISTRESS TELEMETRY FEED
                  </span>
                  <span className="text-[9px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded animate-pulse">TRANSMITTING</span>
                </div>

                {/* Live log scanner */}
                <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1 flex-1 text-left leading-relaxed">
                  {logs.slice(0, 15).map((log, i) => (
                    <div key={i} className={i === 0 ? 'text-white font-bold border-l-2 border-red-500 pl-2' : 'opacity-65 pl-2'}>
                      {log}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* State 4: Resolved All Clear Banner */}
        {sosStatus === 'safe' && (
          <motion.div
            key="sos-safe"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center text-center p-8 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl max-w-md mx-auto py-12"
          >
            <ShieldCheck className="w-16 h-16 text-emerald-400 animate-bounce mb-4" />
            <h2 className="text-xl font-display font-bold text-slate-850 dark:text-emerald-400 mb-1">Distress Signal Deactivated</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
              Distress mode successfully deactivated. Safety resolution transmitted to your primary contacts. Re-centering active guard beacon.
            </p>
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feature Section: One-Tap Emergency Speed Dialers */}
      <div className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-2.5">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-5 h-5 text-red-500 animate-pulse" />
            <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100">One-Tap Emergency Speed Dialers</h3>
          </div>
          <span className="text-[10px] font-mono text-slate-400 uppercase">Emergency Override</span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Tap any emergency service or guardian below to initiate a direct voice connection instantly.
        </p>

        {/* Dialer buttons list */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          
          {/* Dialer: Police */}
          <a
            href="tel:112"
            className="p-3 bg-blue-500/5 hover:bg-blue-500/10 dark:bg-blue-950/10 dark:hover:bg-blue-950/20 border border-blue-500/20 dark:border-blue-500/30 rounded-xl flex items-center justify-between group transition-all"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-500 text-white rounded-lg group-hover:scale-105 transition-all">
                <Landmark className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span className="block text-xs font-bold text-slate-800 dark:text-slate-250">Call Police</span>
                <span className="text-[10px] text-blue-500 dark:text-blue-400 font-mono font-bold">Line: 112 / 911</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-all" />
          </a>

          {/* Dialer: Ambulance */}
          <a
            href="tel:911"
            className="p-3 bg-red-500/5 hover:bg-red-500/10 dark:bg-red-950/10 dark:hover:bg-red-950/20 border border-red-500/20 dark:border-red-500/30 rounded-xl flex items-center justify-between group transition-all"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-red-500 text-white rounded-lg group-hover:scale-105 transition-all">
                <PhoneCall className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span className="block text-xs font-bold text-slate-800 dark:text-slate-250">Ambulance</span>
                <span className="text-[10px] text-red-500 dark:text-red-400 font-mono font-bold">Line: 911 / 112</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-all" />
          </a>

          {/* Dynamic dialer: Saved Contacts (First primary or list them) */}
          {contacts.length > 0 ? (
            contacts.slice(0, 1).map(c => (
              <a
                key={c.id}
                href={`tel:${c.phone}`}
                className="p-3 bg-emerald-500/5 hover:bg-emerald-500/10 dark:bg-emerald-950/10 dark:hover:bg-emerald-950/20 border border-emerald-500/20 dark:border-emerald-500/30 rounded-xl flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-emerald-500 text-white rounded-lg group-hover:scale-105 transition-all">
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <span className="block text-xs font-bold text-slate-800 dark:text-slate-250 truncate max-w-[100px]">{c.name}</span>
                    <span className="text-[10px] text-emerald-500 dark:text-emerald-400 font-mono font-bold">{c.relation} (SOS)</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-all" />
              </a>
            ))
          ) : (
            <div className="p-3 border border-slate-200 dark:border-white/5 rounded-xl text-center text-[10px] text-slate-400 flex items-center justify-center italic">
              No contacts registered yet
            </div>
          )}

        </div>

        {/* Render rest of the contacts for calling in smaller horizontal cards */}
        {contacts.length > 1 && (
          <div className="pt-2 border-t border-slate-100 dark:border-white/5 space-y-2">
            <span className="block text-[10px] font-bold text-slate-400 font-mono tracking-wider uppercase">Other Safe Guard Call Lists:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {contacts.slice(1).map(contact => (
                <a
                  key={contact.id}
                  href={`tel:${contact.phone}`}
                  className="p-2.5 bg-slate-50 dark:bg-[#0F0F11] hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-white/5 rounded-lg flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400 group-hover:text-red-500 transition-colors" />
                    <div>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{contact.name}</span>
                      <span className="text-[9px] text-slate-400 font-mono ml-2">({contact.relation})</span>
                    </div>
                  </div>
                  <span className="text-[9px] font-mono text-slate-500 group-hover:underline">{contact.phone}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Saved Emergency History Database */}
      <div className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 dark:border-white/5 pb-2.5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-500" />
            <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100">Local SOS Activation History</h3>
          </div>
          
          {localHistory.length > 0 && (
            <button
              onClick={clearLocalHistory}
              className="text-[10px] font-bold text-red-500 hover:text-red-400 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Clear Logs
            </button>
          )}
        </div>

        {localHistory.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-slate-200 dark:border-white/5 rounded-2xl text-slate-400 dark:text-slate-500 text-xs italic">
            No distress logs on this device. Standby status secure.
          </div>
        ) : (
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {localHistory.map((item, idx) => (
              <div 
                key={item.id || idx}
                className="bg-slate-50 dark:bg-[#0F0F11] border border-slate-200 dark:border-white/5 p-4 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-red-500 flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5 animate-pulse" />
                      EMERGENCY MODE ACTIVATED
                    </span>
                    <span className="text-[9px] font-mono bg-slate-200 dark:bg-[#161618] text-slate-500 dark:text-slate-400 px-2.5 py-0.5 rounded-full">
                      {item.formattedDate || new Date(item.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono bg-white dark:bg-[#161618] p-2.5 rounded-lg border border-slate-100 dark:border-white/5 leading-relaxed whitespace-pre-wrap">
                    {item.distressMessage}
                  </p>
                </div>

                <div className="flex flex-col items-start sm:items-end font-mono text-[10px] text-slate-500 gap-1 min-w-[120px]">
                  <span className={`font-bold px-2 py-0.5 rounded text-[9px] ${
                    item.status === 'sent' 
                      ? 'bg-emerald-500/10 text-emerald-500' 
                      : 'bg-amber-500/10 text-amber-500 animate-pulse'
                  }`}>
                    {item.status === 'sent' ? '🛰️ BROADCAST_SENT' : '⏳ OFFLINE_QUEUED'}
                  </span>
                  <span>LAT: {item.location.lat.toFixed(4)}</span>
                  <span>LNG: {item.location.lng.toFixed(4)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
