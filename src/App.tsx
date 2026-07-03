import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, Radio, Map, Users, PhoneCall, ClipboardList, 
  BookOpen, Settings, Info, Menu, X, Sun, Moon 
} from 'lucide-react';

// Subcomponents
import Splash from './components/Splash';
import Dashboard from './components/Dashboard';
import SOSButton from './components/SOSButton';
import MapSection from './components/MapSection';
import ContactsSection from './components/ContactsSection';
import NumbersSection from './components/NumbersSection';
import ChecklistSection from './components/ChecklistSection';
import TipsSection from './components/TipsSection';
import SettingsSection from './components/SettingsSection';
import AboutSection from './components/AboutSection';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Apply visual Dark Mode class directly on mount & on state toggle
  useEffect(() => {
    // Check local preferences
    const storedTheme = localStorage.getItem('tripshield_theme');
    if (storedTheme === 'light') {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    } else {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    // Register simple Service Worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(
          (reg) => console.log('[PWA SW] Service worker registered successfully: ', reg.scope),
          (err) => console.warn('[PWA SW] Service worker registration failed: ', err)
        );
      });
    }
  }, []);

  const toggleDarkMode = () => {
    const nextTheme = !darkMode;
    setDarkMode(nextTheme);
    if (nextTheme) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('tripshield_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('tripshield_theme', 'light');
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Radio },
    { id: 'sos', label: 'One-Tap SOS', icon: Shield },
    { id: 'map', label: 'Offline Map', icon: Map },
    { id: 'contacts', label: 'Emergency Guard', icon: Users },
    { id: 'numbers', label: 'Local Numbers', icon: PhoneCall },
    { id: 'checklist', label: 'Checklist', icon: ClipboardList },
    { id: 'tips', label: 'Safety Tips', icon: BookOpen },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'about', label: 'About App', icon: Info },
  ];

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard onNavigate={(sec) => setActiveSection(sec)} />;
      case 'sos':
        return <SOSButton />;
      case 'map':
        return <MapSection />;
      case 'contacts':
        return <ContactsSection />;
      case 'numbers':
        return <NumbersSection />;
      case 'checklist':
        return <ChecklistSection />;
      case 'tips':
        return <TipsSection />;
      case 'settings':
        return <SettingsSection darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />;
      case 'about':
        return <AboutSection />;
      default:
        return <Dashboard onNavigate={(sec) => setActiveSection(sec)} />;
    }
  };

  if (showSplash) {
    return <Splash onComplete={() => setShowSplash(false)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0A0A0B] text-slate-800 dark:text-slate-200 font-sans transition-colors duration-300 relative overflow-hidden flex flex-col">
      
      {/* Visual Ambient Decorative Blur Orbs */}
      <div className="absolute top-[-100px] left-[-100px] w-[350px] h-[350px] bg-red-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-150px] right-[-100px] w-[450px] h-[450px] bg-red-500/2 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Glass Header */}
      <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-200 dark:border-white/5 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            onClick={() => setActiveSection('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer select-none group"
          >
            <div className="bg-red-600 text-white p-2 rounded-lg shadow-md shadow-red-500/20 group-hover:scale-105 transition-all">
              <Shield className="w-5.5 h-5.5 stroke-[1.8]" />
            </div>
            <div>
              <h1 className="text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                TRIP <span className="text-red-500 font-extrabold">SHIELD</span>
              </h1>
              <span className="text-[9px] font-mono tracking-widest text-slate-500 font-semibold uppercase mt-0.5 block">EMERGENCY ASSISTANT</span>
            </div>
          </div>

          {/* Quick theme toggler + desktop navigation indicators */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-all mr-2"
              title="Toggle theme preset"
            >
              {darkMode ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Hamburger mobile */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid Workspace */}
      <div className="grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
        
        {/* Desktop Sidebar Navigation (Left 3 columns) */}
        <nav className="hidden lg:block lg:col-span-3 bg-white dark:bg-[#0F0F11] border border-slate-200 dark:border-white/5 p-4 rounded-2xl space-y-1.5 shadow-xs glass-panel">
          <div className="px-3 pb-3 mb-3 border-b border-slate-100 dark:border-white/5">
            <span className="text-[9px] font-mono font-bold text-slate-500 tracking-widest uppercase">Emergency Command Deck</span>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold tracking-wide flex items-center gap-3 transition-all ${
                  isActive 
                    ? 'bg-red-600 text-white shadow-md shadow-red-500/10 font-bold' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 ${isActive ? 'stroke-[2.2]' : 'opacity-70'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Mobile Dropdown Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden col-span-1 bg-white dark:bg-[#161618] border border-slate-200 dark:border-white/5 p-4 rounded-2xl space-y-1 shadow-md mb-2 overflow-hidden"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left py-2 px-3 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-all ${
                      isActive 
                        ? 'bg-red-600 text-white' 
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Core Screen Container (Right 9 columns) */}
        <main className="col-span-1 lg:col-span-9 bg-white/40 dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-6 sm:p-8 min-h-[500px] shadow-sm flex flex-col justify-between glass-panel">
          <div className="grow">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
              >
                {renderActiveSection()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Humble Humanized Page Footer */}
          <footer className="border-t border-slate-150 dark:border-white/5 pt-5 mt-8 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500 gap-3 font-mono">
            <span>TRIP SHIELD SYSTEM v1.2.0 • CODENAME: SENTINEL</span>
            <span className="flex items-center gap-1.5 text-slate-500">
              🛡️ STANDBY OK • GEO: LOCKED
            </span>
          </footer>
        </main>

      </div>
    </div>
  );
}
