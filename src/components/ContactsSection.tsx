import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Users, Plus, Trash2, Edit2, Check, X, Phone, Mail, 
  User, ShieldAlert, Star, Send, PhoneCall
} from 'lucide-react';
import { Contact } from '../types';

export default function ContactsSection() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Fields for Add/Edit
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);

  // Fetch contacts from REST API
  const fetchContacts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/contacts');
      if (!response.ok) throw new Error('Failed to retrieve emergency contacts.');
      const data = await response.json();
      setContacts(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Server connection error.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  // Save new contact
  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !relation.trim() || !phone.trim()) {
      alert('Name, relation, and phone fields are required.');
      return;
    }

    try {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, relation, phone, email, isPrimary }),
      });

      if (!response.ok) throw new Error('Could not register new contact.');
      
      const newContact = await response.json();
      
      // Update local state: if new is primary, clear primary on other clients
      if (isPrimary) {
        setContacts(prev => prev.map(c => ({ ...c, isPrimary: false })).concat(newContact));
      } else {
        setContacts(prev => [...prev, newContact]);
      }

      // Reset form
      setName('');
      setRelation('');
      setPhone('');
      setEmail('');
      setIsPrimary(false);
      setIsAdding(false);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Trigger editing inline
  const startEdit = (contact: Contact) => {
    setEditingId(contact.id);
    setName(contact.name);
    setRelation(contact.relation);
    setPhone(contact.phone);
    setEmail(contact.email);
    setIsPrimary(contact.isPrimary);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setRelation('');
    setPhone('');
    setEmail('');
    setIsPrimary(false);
  };

  // Submit edit
  const handleUpdateContact = async (id: string) => {
    try {
      const response = await fetch(`/api/contacts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, relation, phone, email, isPrimary }),
      });

      if (!response.ok) throw new Error('Could not update contact.');
      const updated = await response.json();

      if (isPrimary) {
        setContacts(prev => prev.map(c => c.id === id ? updated : { ...c, isPrimary: false }));
      } else {
        setContacts(prev => prev.map(c => c.id === id ? updated : c));
      }

      cancelEdit();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Delete contact
  const handleDeleteContact = async (id: string) => {
    if (!confirm('Are you sure you want to remove this emergency contact?')) return;

    try {
      const response = await fetch(`/api/contacts/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Could not delete contact.');
      setContacts(prev => prev.filter(c => c.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Simulated verification triggers
  const triggerMockCall = (contact: Contact) => {
    alert(`[MOCK PHONE CALL] Dialing ${contact.name} at ${contact.phone}... Emergency channels testing positive.`);
  };

  const triggerMockPing = (contact: Contact) => {
    alert(`[MOCK DISTRESS SMS PING] Sent test network satellite ping to ${contact.name} (${contact.phone}). Connection status: OK.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-display font-semibold tracking-tight dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-red-500" />
            Emergency Contacts
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            CRUD manager syncing directly with the Trip Shield full-stack server
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-red-600 hover:bg-red-700 text-white font-medium text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-red-500/10 flex items-center gap-1.5 cursor-pointer"
        >
          {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isAdding ? 'Cancel Form' : 'Add Contact'}
        </button>
      </div>

      {/* Form to Add Emergency Contact */}
      {isAdding && (
        <motion.form
          initial={{ y: -15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          onSubmit={handleAddContact}
          className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-white/5 rounded-2xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div className="md:col-span-2 border-b border-slate-100 dark:border-white/5 pb-2">
            <h3 className="font-display font-bold text-sm dark:text-white">New Safe Guard Profile</h3>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase">Full Name</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Sarah Jenkins"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="w-full bg-slate-50 dark:bg-[#0F0F11] border border-slate-150 dark:border-white/5 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:text-white"
              />
              <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase">Relation / Description</label>
            <input
              type="text"
              placeholder="Spouse / Sister / Medical Insurance"
              value={relation}
              onChange={e => setRelation(e.target.value)}
              required
              className="w-full bg-slate-50 dark:bg-[#0F0F11] border border-slate-150 dark:border-white/5 rounded-xl py-2 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase">Emergency Telephone</label>
            <div className="relative">
              <input
                type="tel"
                placeholder="+1 (555) 019-2834"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                required
                className="w-full bg-slate-50 dark:bg-[#0F0F11] border border-slate-150 dark:border-white/5 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:text-white"
              />
              <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase">Email (Optional)</label>
            <div className="relative">
              <input
                type="email"
                placeholder="sarah.j@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0F0F11] border border-slate-150 dark:border-white/5 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:text-white"
              />
              <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            </div>
          </div>

          <div className="md:col-span-2 flex items-center justify-between bg-slate-50 dark:bg-[#0F0F11] p-3 rounded-xl border border-slate-150 dark:border-white/5">
            <div className="flex flex-col">
              <span className="text-xs font-bold dark:text-white">Mark as Primary SOS Contact</span>
              <span className="text-[10px] text-slate-400">Triggering SOS directly alarms this contact first</span>
            </div>
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={e => setIsPrimary(e.target.checked)}
              className="w-5 h-5 rounded-md text-red-500 focus:ring-red-500 bg-slate-100 border-slate-300 cursor-pointer"
            />
          </div>

          <div className="md:col-span-2 flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-5 py-2 rounded-xl transition-all shadow-sm cursor-pointer"
            >
              Save New Guard
            </button>
          </div>
        </motion.form>
      )}

      {/* Connection State Alerts */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 p-4 rounded-xl text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 flex-shrink-0 animate-bounce" />
          <span>{error}. Check local server configurations.</span>
        </div>
      )}

      {/* Main Contacts List */}
      {isLoading ? (
        <div className="text-center py-12 text-slate-400 font-mono text-xs">
          <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          Scanning Trip Shield database...
        </div>
      ) : contacts.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 dark:bg-[#161618]/30 border border-dashed border-slate-200 dark:border-white/5 rounded-3xl text-slate-400">
          <Users className="w-10 h-10 mx-auto mb-3 opacity-30 text-red-500" />
          <p className="font-display font-bold text-slate-600 dark:text-slate-300 mb-1">No emergency contacts set</p>
          <p className="text-xs max-w-sm mx-auto opacity-75">
            Add at least one safe contact to transmit coordinates and automated alerts during an SOS.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {contacts.map(contact => {
            const isEditing = editingId === contact.id;

            return (
              <motion.div
                key={contact.id}
                layout
                className={`border rounded-2xl p-5 flex flex-col justify-between transition-all bg-white dark:bg-[#161618] relative shadow-xs overflow-hidden ${contact.isPrimary ? 'border-red-500/40 dark:border-red-500/30 shadow-md shadow-red-500/2' : 'border-slate-150 dark:border-white/5'}`}
              >
                {/* Primary star flag top right */}
                {contact.isPrimary && (
                  <div className="absolute top-0 right-0 bg-red-600 text-white px-3 py-1 text-[8px] font-bold tracking-widest rounded-bl-xl uppercase flex items-center gap-1 shadow-sm">
                    <Star className="w-2.5 h-2.5 fill-white" />
                    PRIMARY
                  </div>
                )}

                {isEditing ? (
                  /* Inline Edit Mode */
                  <div className="space-y-3.5 w-full">
                    <div className="border-b border-slate-150 dark:border-white/5 pb-1.5">
                      <span className="text-[10px] font-bold text-red-500 font-mono">EDITING ACCOUNT</span>
                    </div>

                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Contact Name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-[#0F0F11] border border-slate-200 dark:border-white/5 rounded-lg py-1.5 px-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-red-500 dark:text-white"
                      />
                      <input
                        type="text"
                        placeholder="Relationship"
                        value={relation}
                        onChange={e => setRelation(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-[#0F0F11] border border-slate-200 dark:border-white/5 rounded-lg py-1.5 px-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-red-500 dark:text-white"
                      />
                      <input
                        type="tel"
                        placeholder="Phone Number"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-[#0F0F11] border border-slate-200 dark:border-white/5 rounded-lg py-1.5 px-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-red-500 dark:text-white"
                      />
                      <input
                        type="email"
                        placeholder="Email (optional)"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-[#0F0F11] border border-slate-200 dark:border-white/5 rounded-lg py-1.5 px-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-red-500 dark:text-white"
                      />

                      <label className="flex items-center gap-2 text-xs select-none bg-slate-50 dark:bg-[#0F0F11] p-2 rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isPrimary}
                          onChange={e => setIsPrimary(e.target.checked)}
                          className="rounded text-red-500"
                        />
                        <span className="font-medium">Primary SOS contact</span>
                      </label>
                    </div>

                    <div className="flex justify-end gap-1.5 pt-1.5">
                      <button
                        onClick={cancelEdit}
                        className="p-1 px-2.5 text-[10px] font-bold rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleUpdateContact(contact.id)}
                        className="p-1 px-2.5 text-[10px] font-bold rounded bg-red-600 hover:bg-red-700 text-white transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3" /> Save
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Standard Mode */
                  <>
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="p-2 rounded-xl bg-slate-100 dark:bg-[#0F0F11] text-slate-700 dark:text-slate-300">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-display font-bold text-sm text-slate-800 dark:text-slate-200">{contact.name}</h4>
                          <span className="text-[10px] font-medium text-red-500 uppercase tracking-wider">{contact.relation}</span>
                        </div>
                      </div>

                      <div className="mt-3.5 space-y-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>{contact.phone}</span>
                        </div>
                        {contact.email && (
                          <div className="flex items-center gap-2 overflow-hidden truncate">
                            <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                            <span className="truncate" title={contact.email}>{contact.email}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Operational Quick Actions (Ping, Call, Edit, Delete) */}
                    <div className="border-t border-slate-100 dark:border-white/5 pt-3 mt-2 flex items-center justify-between gap-1.5">
                      <div className="flex gap-1">
                        <button
                          onClick={() => triggerMockCall(contact)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-red-600 hover:text-white dark:bg-slate-800 dark:hover:bg-red-600 text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
                          title="Verify Voice Connection"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => triggerMockPing(contact)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-red-600 hover:text-white dark:bg-slate-800 dark:hover:bg-red-600 text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
                          title="Send test distress ping"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex gap-1">
                        <button
                          onClick={() => startEdit(contact)}
                          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-all cursor-pointer"
                          title="Edit Profile"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteContact(contact.id)}
                          className="p-2 rounded-xl hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-all cursor-pointer"
                          title="Delete Profile"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
