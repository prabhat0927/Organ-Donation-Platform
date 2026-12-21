import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, MapPin, Droplets, AlertCircle, Plus, Search, ArrowRight, Loader2, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

import { toast } from 'sonner';

const RecipientForm = () => {
  const [recipients, setRecipients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchRecipients();

    let socket: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout;

    const connect = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}`;
      socket = new WebSocket(wsUrl);

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'NEW_RECIPIENT' || data.type === 'RECIPIENT_VERIFIED') {
            console.log('Real-time recipient update received');
            fetchRecipients();
          }
        } catch (err) {
          console.error('Error parsing real-time update:', err);
        }
      };

      socket.onclose = () => {
        console.log('WebSocket closed. Reconnecting...');
        reconnectTimeout = setTimeout(connect, 3000);
      };

      socket.onerror = (err) => {
        console.error('WebSocket error:', err);
        socket?.close();
      };
    };

    connect();

    return () => {
      socket?.close();
      clearTimeout(reconnectTimeout);
    };
  }, []);

  const fetchRecipients = async () => {
    try {
      const response = await fetch('/api/recipients');
      const data = await response.json();
      // Sort by createdAt descending to show newest first if scores are equal
      const sorted = data.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setRecipients(sorted);
    } catch (error) {
      console.error('Error fetching recipients:', error);
    } finally {
      setLoading(false);
    }
  };

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    bloodGroup: 'A+',
    location: '',
    organNeeded: '',
    urgency: 5,
    hlaProfile: ''
  });

  const sortedRecipients = [...recipients].sort((a, b) => {
    const getScore = (r: any) => {
      const waitingDays = Math.max(0, (Date.now() - new Date(r.waitingSince).getTime()) / (1000 * 60 * 60 * 24));
      const baseUrgency = (r.urgency || 1) * 1.5;
      const agingScore = Math.pow(waitingDays / 30, 1.2) * 2.5;
      const pediatricBonus = (r.age && parseInt(r.age) < 18) ? 5 : 0;
      return baseUrgency + agingScore + pediatricBonus;
    };
    return getScore(b) - getScore(a);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch('/api/recipients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          age: parseInt(formData.age) || 30 // Default age if not provided
        }),
      });
      if (response.ok) {
        toast.success('Recipient added to waiting list successfully!');
        await fetchRecipients();
        setFormData({ 
          name: '', 
          age: '', 
          bloodGroup: 'A+', 
          location: '', 
          organNeeded: '', 
          urgency: 5, 
          hlaProfile: '' 
        });
      } else {
        toast.error('Failed to add recipient. Please check the form.');
      }
    } catch (error) {
      console.error('Error adding recipient:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const getUrgencyColor = (urgency: number) => {
    if (urgency >= 8) return 'text-red-500 bg-red-500/10';
    if (urgency >= 5) return 'text-orange-500 bg-orange-500/10';
    return 'text-blue-500 bg-blue-500/10';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <header>
        <h1 className="text-4xl font-bold tracking-tight mb-2">Recipient Waiting List</h1>
        <p className="text-gray-400">Manage patients in need of organ transplants and track urgency.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Registration Form */}
        <div className="lg:col-span-1">
          <div className="p-8 bg-[#151619] rounded-3xl border border-white/5 sticky top-8">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Plus className="text-blue-500" size={20} />
              Add to Waiting List
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Patient Name</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="e.g. Anjali Verma"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Age</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    max="120"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="e.g. 25"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Blood Group</label>
                  <select 
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Organ Needed</label>
                  <input 
                    type="text" 
                    required
                    value={formData.organNeeded}
                    onChange={(e) => setFormData({ ...formData, organNeeded: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="e.g. Kidney"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">HLA Profile</label>
                  <input 
                    type="text" 
                    value={formData.hlaProfile}
                    onChange={(e) => setFormData({ ...formData, hlaProfile: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="e.g. A1,B8,DR3"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Location</label>
                <input 
                  type="text" 
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="e.g. Mumbai"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-gray-400">Urgency Level (1-10)</label>
                  <span className={cn("px-2 py-0.5 rounded text-xs font-bold", getUrgencyColor(formData.urgency))}>
                    Level {formData.urgency}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="10"
                  value={formData.urgency}
                  onChange={(e) => setFormData({ ...formData, urgency: parseInt(e.target.value) })}
                  className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              <button 
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 className="animate-spin" size={20} /> : 'Add to List'}
              </button>
            </form>
          </div>
        </div>

        {/* Recipient List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold">Waiting List (Priority & Aging)</h3>
          </div>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-blue-500" size={32} />
            </div>
          ) : sortedRecipients.length === 0 ? (
            <div className="p-12 text-center bg-[#151619] rounded-3xl border border-white/5 text-gray-500">
              No recipients on the waiting list.
            </div>
          ) : (
            sortedRecipients.map((recipient, i) => (
              <motion.div
                key={recipient.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-6 bg-[#151619] rounded-3xl border border-white/5 flex items-center justify-between group hover:border-white/10 transition-all"
              >
                <div className="flex items-center gap-6">
                  <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-xl", getUrgencyColor(recipient.urgency))}>
                    {recipient.bloodGroup}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-lg font-bold">{recipient.name}</h4>
                      {recipient.isVerified ? (
                        <CheckCircle2 className="text-green-500" size={16} />
                      ) : (
                        <ShieldAlert className="text-amber-500" size={16} />
                      )}
                      <span className="text-xs text-gray-500 bg-white/5 px-2 py-0.5 rounded-full">ID: {recipient.id}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} /> {recipient.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <AlertCircle size={14} /> {recipient.organNeeded}
                      </span>
                      <span className="flex items-center gap-1">
                        <Search size={14} /> {new Date(recipient.waitingSince).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <Link 
                  to={`/matches/${recipient.id}`}
                  className="flex items-center gap-2 px-6 py-2 bg-blue-600/10 text-blue-500 rounded-xl text-sm font-semibold hover:bg-blue-600 hover:text-white transition-all group"
                >
                  Find Matches
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default RecipientForm;
