import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Shield, Radio, Compass } from 'lucide-react';

interface SplashProps {
  onComplete: () => void;
}

export default function Splash({ onComplete }: SplashProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-[#0A0A0B] flex flex-col items-center justify-center text-white overflow-hidden z-50">
      {/* Background Animated Grids/Radar Sweeps */}
      <div className="absolute inset-0 opacity-10 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] rounded-full border border-red-500 border-dashed animate-spin duration-10000"></div>
        <div className="absolute w-[400px] h-[400px] rounded-full border border-red-600 opacity-60"></div>
        <div className="absolute w-[200px] h-[200px] rounded-full border border-red-700 opacity-40"></div>
      </div>

      <div className="relative flex flex-col items-center max-w-sm px-6 text-center">
        {/* Animated Main Logo Shield */}
        <motion.div
          initial={{ scale: 0.3, opacity: 0, rotate: -45 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="relative bg-red-500/10 p-6 rounded-3xl border border-red-500/30 mb-6 group shadow-2xl shadow-red-500/20"
        >
          <div className="absolute inset-0 bg-radial from-red-500/20 to-transparent blur-xl rounded-full"></div>
          <Shield className="w-20 h-20 text-red-500 stroke-[1.5]" />
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }}
            className="absolute -top-1 -right-1 bg-red-600 p-1.5 rounded-full border border-slate-900"
          >
            <Radio className="w-4 h-4 text-white animate-pulse" />
          </motion.div>
        </motion.div>

        {/* Brand Name Text with staggering character animation */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-4xl font-display font-bold tracking-tight text-white mb-2"
        >
          TRIP <span className="text-red-500 font-extrabold">SHIELD</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="text-sm font-sans tracking-wide text-red-100/70 mb-8"
        >
          SMART EMERGENCY TRAVEL ASSISTANT
        </motion.p>

        {/* Radar Sweeper Simulation & Diagnostics */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1, duration: 1.8, ease: 'easeInOut' }}
          className="w-48 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent mb-6"
        ></motion.div>

        <div className="space-y-1.5 font-mono text-[10px] text-red-400/60 w-64 text-left border-l border-red-500/20 pl-3">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="flex items-center gap-2"
          >
            <Compass className="w-3 h-3 animate-spin text-red-500" />
            <span>Scanning local GPS telemetry...</span>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.7 }}
          >
            <span>Checking Offline Satellite connection...</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.2 }}
            className="text-white"
          >
            <span>Guard active. System initialized.</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
