import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  CheckSquare, Square, Trash2, Plus, RefreshCw, ClipboardList, Info, 
  MapPin, FileText, Backpack, CheckCircle2 
} from 'lucide-react';
import { ChecklistItem } from '../types';

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: '1', task: 'Upload passport & visas to cloud storage', category: 'document', completed: false },
  { id: '2', task: 'Register trip details with your national Embassy program (e.g. STEP in USA)', category: 'document', completed: false },
  { id: '3', task: 'Save policy details of your travel health insurance', category: 'document', completed: false },
  { id: '4', task: 'Set up Trip Shield Primary Emergency Contacts', category: 'prep', completed: false },
  { id: '5', task: 'Activate physical international roaming or acquire an eSIM', category: 'prep', completed: false },
  { id: '6', task: 'Memorize or write down local emergency responder codes', category: 'prep', completed: false },
  { id: '7', task: 'Pack a compact personal medical kit with critical meds', category: 'transit', completed: false },
  { id: '8', task: 'Keep discrete backup credit cards in separate bag pockets', category: 'transit', completed: false },
  { id: '9', task: 'Pre-load and cache Trip Shield Offline map layers', category: 'arrival', completed: false },
  { id: '10', task: 'Locate local emergency clinic & safe-haven coordinates', category: 'arrival', completed: false },
];

export default function ChecklistSection() {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [newTask, setNewTask] = useState('');
  const [newCategory, setNewCategory] = useState<'prep' | 'document' | 'transit' | 'arrival'>('prep');

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('tripshield_checklist');
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        setItems(DEFAULT_CHECKLIST);
      }
    } else {
      setItems(DEFAULT_CHECKLIST);
    }
  }, []);

  // Save to localStorage
  const saveItems = (updated: ChecklistItem[]) => {
    setItems(updated);
    localStorage.setItem('tripshield_checklist', JSON.stringify(updated));
  };

  const handleToggle = (id: string) => {
    const updated = items.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    saveItems(updated);
  };

  const handleDelete = (id: string) => {
    const updated = items.filter(item => item.id !== id);
    saveItems(updated);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    const newItem: ChecklistItem = {
      id: 'task-' + Math.random().toString(36).substr(2, 9),
      task: newTask,
      category: newCategory,
      completed: false
    };

    saveItems([...items, newItem]);
    setNewTask('');
  };

  const handleReset = () => {
    if (confirm('Revert all checklists back to travel safety recommendations? Your custom tasks will be overwritten.')) {
      saveItems(DEFAULT_CHECKLIST);
    }
  };

  const filteredItems = items.filter(item => 
    activeTab === 'all' ? true : item.category === activeTab
  );

  const completedCount = items.filter(i => i.completed).length;
  const progressPercent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-display font-semibold tracking-tight dark:text-white flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-red-500" />
            Travel Guard Checklist
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Interactive safety procedures persistent in browser LocalStorage
          </p>
        </div>

        <button 
          onClick={handleReset}
          className="bg-slate-100 dark:bg-[#161618] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 font-medium text-xs px-3.5 py-2.5 rounded-xl transition-all border border-slate-200 dark:border-white/5 flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset to Default
        </button>
      </div>

      {/* Progress Card */}
      <div className="bg-white dark:bg-[#161618] border border-slate-150 dark:border-white/5 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-300">Overall Preparedness Quotient:</span>
          <span className="font-mono font-bold text-red-500">{completedCount} / {items.length} Tasks ({progressPercent}%)</span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-red-600 rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Categories Tabs & Add Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Add custom task form + Tabs */}
        <div className="lg:col-span-4 space-y-4">
          {/* Create Custom Task */}
          <form onSubmit={handleAddTask} className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-white/5 rounded-2xl p-4 shadow-xs space-y-3">
            <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase">Add Safe Checklist Item</h3>
            
            <div className="space-y-1">
              <input 
                type="text"
                placeholder="Pack photocopies of ID card..."
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0F0F11] border border-slate-150 dark:border-white/5 rounded-xl py-2 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:text-white"
                required
              />
            </div>

            <div className="space-y-1">
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="w-full bg-slate-50 dark:bg-[#0F0F11] border border-slate-150 dark:border-white/5 rounded-xl py-2 px-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:text-white"
              >
                <option value="document">📄 Documentation</option>
                <option value="prep">🛡️ Pre-departure</option>
                <option value="transit">🎒 Transit & Gear</option>
                <option value="arrival">📍 On-arrival Verification</option>
              </select>
            </div>

            <button 
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white font-medium text-xs py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Item
            </button>
          </form>

          {/* tab selectors */}
          <div className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-white/5 rounded-2xl p-4 shadow-xs space-y-1.5">
            <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase mb-2">Task Categories</h3>
            {[
              { id: 'all', label: 'All Tasks', icon: ClipboardList },
              { id: 'document', label: 'Documentation', icon: FileText },
              { id: 'prep', label: 'Pre-departure', icon: CheckCircle2 },
              { id: 'transit', label: 'Transit & Gear', icon: Backpack },
              { id: 'arrival', label: 'On-Arrival Checks', icon: MapPin },
            ].map(tab => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-left py-2.5 px-3.5 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-all cursor-pointer ${activeTab === tab.id ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5'}`}
                >
                  <TabIcon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right column: Task List Display */}
        <div className="lg:col-span-8 bg-white dark:bg-[#161618] border border-slate-250 dark:border-white/5 rounded-2xl p-6 shadow-xs min-h-[300px] flex flex-col justify-between">
          <div className="space-y-3.5">
            <h3 className="text-sm font-display font-bold border-b border-slate-100 dark:border-white/5 pb-2 capitalize dark:text-white">
              {activeTab === 'all' ? 'All Active Safety Procedures' : `${activeTab} Checklist`}
            </h3>

            {filteredItems.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs">
                <Info className="w-8 h-8 mx-auto mb-2 text-red-500 opacity-40" />
                No tasks logged under this safety category.
              </div>
            ) : (
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {filteredItems.map(item => (
                  <motion.div
                    key={item.id}
                    layout
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${item.completed ? 'bg-slate-50/70 border-slate-100 dark:bg-[#0F0F11]/50 dark:border-white/5 text-slate-400 line-through' : 'bg-white border-slate-150 dark:bg-[#161618] dark:border-white/5 dark:text-slate-200'}`}
                  >
                    <button 
                      onClick={() => handleToggle(item.id)}
                      className="flex items-center gap-3 text-left mr-2 focus:outline-hidden cursor-pointer"
                    >
                      <div className="text-red-500 hover:scale-110 transition-transform">
                        {item.completed ? <CheckSquare className="w-5 h-5 fill-red-500/10" /> : <Square className="w-5 h-5" />}
                      </div>
                      <span className="text-xs font-medium leading-relaxed">{item.task}</span>
                    </button>

                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-all flex-shrink-0 cursor-pointer"
                      title="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 dark:border-white/5 pt-4 mt-4 text-[10px] text-slate-400 flex items-center gap-1.5 font-mono">
            <Info className="w-3.5 h-3.5 text-red-500" />
            <span>Persistent local sandbox. Clearing browser cache resets travel state parameters.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
