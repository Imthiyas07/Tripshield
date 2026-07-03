import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  PhoneCall, ShieldCheck, HeartPulse, Flame, Search, Info, Landmark, HelpCircle 
} from 'lucide-react';
import { EmergencyNumber } from '../types';

const EMERGENCY_DIRECTORY: EmergencyNumber[] = [
  { country: 'United States & Canada', police: '911', ambulance: '911', fire: '911', general: '911', iso: 'US' },
  { country: 'United Kingdom', police: '999', ambulance: '999', fire: '999', general: '112', iso: 'GB' },
  { country: 'European Union (General)', police: '112', ambulance: '112', fire: '112', general: '112', iso: 'EU' },
  { country: 'France', police: '17', ambulance: '15', fire: '18', general: '112', iso: 'FR' },
  { country: 'Germany', police: '110', ambulance: '112', fire: '112', general: '112', iso: 'DE' },
  { country: 'Japan', police: '110', ambulance: '119', fire: '119', general: '119', iso: 'JP' },
  { country: 'Thailand', police: '191', ambulance: '1669', fire: '199', general: '1155 (Tourist Police)', iso: 'TH' },
  { country: 'Australia', police: '000', ambulance: '000', fire: '000', general: '000', iso: 'AU' },
  { country: 'India', police: '100', ambulance: '102', fire: '101', general: '112', iso: 'IN' },
  { country: 'South Africa', police: '10111', ambulance: '10177', fire: '10177', general: '112', iso: 'ZA' },
  { country: 'United Arab Emirates', police: '999', ambulance: '998', fire: '997', general: '999', iso: 'AE' },
  { country: 'Brazil', police: '190', ambulance: '192', fire: '193', general: '112', iso: 'BR' },
  { country: 'Spain', police: '091', ambulance: '061', fire: '080', general: '112', iso: 'ES' },
  { country: 'Italy', police: '113', ambulance: '118', fire: '115', general: '112', iso: 'IT' },
];

export default function NumbersSection() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNumbers = EMERGENCY_DIRECTORY.filter(item => 
    item.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.police.includes(searchQuery) ||
    item.ambulance.includes(searchQuery) ||
    item.fire.includes(searchQuery)
  );

  const triggerCall = (type: string, number: string, country: string) => {
    alert(`[DIALER ACTIVE] Initiating local emergency dispatch connection for: ${type.toUpperCase()} (${number}) in ${country}. If this is a real-life hazard, dial physical lines immediately.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-display font-semibold tracking-tight dark:text-white flex items-center gap-2">
            <PhoneCall className="w-6 h-6 text-red-500" />
            Global Emergency Index
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Local responder quick-dial directory, cached for total offline safety
          </p>
        </div>

        {/* Search bar */}
        <div className="relative w-full sm:w-64">
          <input 
            type="text" 
            placeholder="Filter country or number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-[#161618] border border-slate-200 dark:border-white/5 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:text-white"
          />
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredNumbers.map((item, idx) => (
          <motion.div
            key={item.iso}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.03 }}
            className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              {/* Country Name & Flag block */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-2 mb-3.5">
                <span className="font-display font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-red-500" />
                  {item.country}
                </span>
                <span className="text-[10px] bg-slate-100 dark:bg-[#0F0F11] text-slate-500 px-2 py-0.5 rounded-full font-mono">
                  {item.iso}
                </span>
              </div>

              {/* Numbers grid */}
              <div className="space-y-2.5">
                {/* Police */}
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <ShieldCheck className="w-4 h-4 text-blue-500" />
                    POLICE:
                  </span>
                  <button 
                    onClick={() => triggerCall('police', item.police, item.country)}
                    className="font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 bg-blue-50/50 hover:bg-blue-50 dark:bg-blue-950/20 dark:hover:bg-blue-950/40 px-2 py-1 rounded cursor-pointer"
                  >
                    {item.police}
                    <PhoneCall className="w-2.5 h-2.5" />
                  </button>
                </div>

                {/* Ambulance */}
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <HeartPulse className="w-4 h-4 text-green-500" />
                    MEDICAL:
                  </span>
                  <button 
                    onClick={() => triggerCall('medical', item.ambulance, item.country)}
                    className="font-bold text-green-600 dark:text-green-400 hover:underline flex items-center gap-1 bg-green-50/50 hover:bg-green-50 dark:bg-green-950/20 dark:hover:bg-green-950/40 px-2 py-1 rounded cursor-pointer"
                  >
                    {item.ambulance}
                    <PhoneCall className="w-2.5 h-2.5" />
                  </button>
                </div>

                {/* Fire */}
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Flame className="w-4 h-4 text-red-500" />
                    FIRE:
                  </span>
                  <button 
                    onClick={() => triggerCall('fire', item.fire, item.country)}
                    className="font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 bg-red-50/50 hover:bg-red-50 dark:bg-red-950/20 dark:hover:bg-red-950/40 px-2 py-1 rounded cursor-pointer"
                  >
                    {item.fire}
                    <PhoneCall className="w-2.5 h-2.5" />
                  </button>
                </div>

                {/* General / Tourist helpline */}
                {item.general && (
                  <div className="flex items-center justify-between text-xs font-mono pt-1 border-t border-slate-50 dark:border-white/5">
                    <span className="flex items-center gap-2 text-slate-400">
                      <HelpCircle className="w-4 h-4 text-slate-400" />
                      OTHER / GID:
                    </span>
                    <button 
                      onClick={() => triggerCall('general help', item.general || '', item.country)}
                      className="font-bold text-slate-500 hover:underline flex items-center gap-1 hover:bg-slate-50 dark:hover:bg-white/5 px-2 py-1 rounded text-[10px] cursor-pointer"
                    >
                      {item.general}
                      <PhoneCall className="w-2.5 h-2.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Safety Notice footer */}
      <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl flex items-start gap-3 text-amber-800 dark:text-amber-300">
        <Info className="w-5 h-5 flex-shrink-0 text-amber-500 mt-0.5" />
        <div className="text-xs space-y-1">
          <p className="font-bold">Embassies & Universal Coverage Info</p>
          <p className="leading-relaxed opacity-90">
            For countries not listed in the quick-reference guide, dialing **112** operates as a universal global emergency rerouter on GSM networks worldwide, forwarding requests directly to local emergency bureaus even without a physical SIM card installed.
          </p>
        </div>
      </div>
    </div>
  );
}
