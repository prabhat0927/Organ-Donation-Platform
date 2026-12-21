import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Droplets, CheckCircle2, Plus, Trash2, Loader2, ShieldAlert } from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';
import { useNotifications } from './NotificationProvider';

const DonorForm = () => {
  const [donors, setDonors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const { lastMessage } = useNotifications();

  useEffect(() => {
    fetchDonors();
  }, []);

  useEffect(() => {
    if (lastMessage) {
      if (lastMessage.type === 'NEW_DONOR' || lastMessage.type === 'DONOR_VERIFIED') {
        console.log('Real-time donor update received:', lastMessage.type);
        fetchDonors();
      }
    }
  }, [lastMessage]);

  const fetchDonors = async () => {
    try {
      const response = await fetch('/api/donors');
      const data = await response.json();
      // Sort by createdAt descending to show newest first
      const sorted = data.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setDonors(sorted);
    } catch (error) {
      console.error('Error fetching donors:', error);
    } finally {
      setLoading(false);
    }
  };

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    bloodGroup: 'A+',
    location: '',
    organs: [] as string[],
    hlaProfile: ''
  });

  const [newOrgan, setNewOrgan] = useState('');

  const handleAddOrgan = () => {
    if (newOrgan && !formData.organs.includes(newOrgan)) {
      setFormData({ ...formData, organs: [...formData.organs, newOrgan] });
      setNewOrgan('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch('/api/donors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          age: parseInt(formData.age) || 35
        }),
      });
      if (response.ok) {
        toast.success('Donor registered successfully!');
        await fetchDonors();
        setFormData({ name: '', age: '', bloodGroup: 'A+', location: '', organs: [], hlaProfile: '' });
      } else {
        toast.error('Failed to register donor. Please check the form.');
      }
    } catch (error) {
      console.error('Error adding donor:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <header>
        <h1 className="text-4xl font-bold tracking-tight mb-2">Donor Management</h1>
        <p className="text-gray-400">Register and manage organ donors in the system.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Registration Form */}
        <div className="lg:col-span-1">
          <div className="p-8 bg-[#151619] rounded-3xl border border-white/5 sticky top-8">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Plus className="text-red-500" size={20} />
              Register New Donor
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Full Name</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                    placeholder="e.g. Rajesh Kumar"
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
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                    placeholder="e.g. 30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Blood Group</label>
                  <select 
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Location</label>
                  <input 
                    type="text" 
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                    placeholder="e.g. Delhi"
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
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                    placeholder="e.g. A1,B8,DR3"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Organs to Donate</label>
                <div className="flex gap-2 mb-3">
                  <input 
                    type="text" 
                    value={newOrgan}
                    onChange={(e) => setNewOrgan(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                    placeholder="e.g. Kidney"
                  />
                  <button 
                    type="button"
                    onClick={handleAddOrgan}
                    className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.organs.map(organ => (
                    <span key={organ} className="px-3 py-1 bg-red-500/20 text-red-500 rounded-full text-xs font-semibold flex items-center gap-2">
                      {organ}
                      <button 
                        type="button"
                        onClick={() => setFormData({ ...formData, organs: formData.organs.filter(o => o !== organ) })}
                      >
                        <Trash2 size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <button 
                type="submit"
                disabled={submitting}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-red-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 className="animate-spin" size={20} /> : 'Complete Registration'}
              </button>
            </form>
          </div>
        </div>

        {/* Donor List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xl font-bold mb-4">Active Donors</h3>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-red-500" size={32} />
            </div>
          ) : donors.length === 0 ? (
            <div className="p-12 text-center bg-[#151619] rounded-3xl border border-white/5 text-gray-500">
              No donors registered yet.
            </div>
          ) : (
            donors.map((donor, i) => (
              <motion.div
                key={donor.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-6 bg-[#151619] rounded-3xl border border-white/5 flex items-center justify-between group hover:border-white/10 transition-all"
              >
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-red-500 font-bold text-xl">
                    {donor.bloodGroup}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-lg font-bold">{donor.name}</h4>
                      {donor.isVerified ? (
                        <CheckCircle2 className="text-green-500" size={16} />
                      ) : (
                        <ShieldAlert className="text-amber-500" size={16} />
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} /> {donor.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart size={14} /> {donor.organs.join(', ')}
                      </span>
                    </div>
                  </div>
                </div>
                <Link 
                  to={`/donor/${donor.id}`}
                  className="px-6 py-2 bg-white/5 rounded-xl text-sm font-semibold hover:bg-white/10 transition-colors"
                >
                  View Profile
                </Link>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default DonorForm;
