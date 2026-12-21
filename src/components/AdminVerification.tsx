import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  FileUp, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter,
  Loader2,
  UserCheck,
  UserX,
  ExternalLink,
  Clock,
  MapPin,
  AlertCircle,
  FileSearch,
  Check,
  X
} from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';
import { useNotifications } from './NotificationProvider';

const AdminVerification = () => {
  const [donors, setDonors] = useState<any[]>([]);
  const [recipients, setRecipients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unverified' | 'verified'>('unverified');
  const [activeTab, setActiveTab] = useState<'donors' | 'recipients'>('donors');
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [reviewItem, setReviewItem] = useState<any | null>(null);
  const [verifiedSteps, setVerifiedSteps] = useState<number[]>([]);
  
  const { lastMessage } = useNotifications();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (lastMessage) {
      if (['NEW_DONOR', 'NEW_RECIPIENT', 'DONOR_VERIFIED', 'RECIPIENT_VERIFIED'].includes(lastMessage.type)) {
        console.log('Real-time update received:', lastMessage.type);
        fetchData();
      }
    }
  }, [lastMessage]);

  const fetchData = async () => {
    try {
      const [donorsRes, recipientsRes] = await Promise.all([
        fetch('/api/donors'),
        fetch('/api/recipients')
      ]);
      const donorsData = (await donorsRes.json()).map((d: any, i: number) => ({ ...d, needsReview: i % 3 === 1 && !d.isVerified }));
      const recipientsData = (await recipientsRes.json()).map((r: any, i: number) => ({ ...r, needsReview: i % 3 === 1 && !r.isVerified }));
      setDonors(donorsData);
      setRecipients(recipientsData);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load verification data');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id: string, type: 'donors' | 'recipients', currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/${type}/${id}/verify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isVerified: !currentStatus }),
      });

      if (response.ok) {
        toast.success(`${type === 'donors' ? 'Donor' : 'Recipient'} ${!currentStatus ? 'verified' : 'unverified'} successfully`);
        fetchData();
      } else {
        toast.error('Failed to update verification status');
      }
    } catch (error) {
      console.error('Error updating verification:', error);
      toast.error('An error occurred during verification');
    }
  };

  const handleReviewDocs = (item: any) => {
    setReviewItem(item);
    setVerifiedSteps([]);
  };

  const toggleStep = (step: number) => {
    setVerifiedSteps(prev => 
      prev.includes(step) ? prev.filter(s => s !== step) : [...prev, step]
    );
  };

  const allStepsVerified = verifiedSteps.length === 3;

  const filteredData = (activeTab === 'donors' ? donors : recipients).filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.bloodGroup.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || 
                         (filter === 'verified' && item.isVerified) || 
                         (filter === 'unverified' && !item.isVerified);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Verification Portal</h2>
          <p className="text-gray-400">Review and verify donor and recipient applications.</p>
        </div>

        <div className="flex bg-[#151619] p-1 rounded-2xl border border-white/5">
          <button
            onClick={() => setActiveTab('donors')}
            className={cn(
              "px-6 py-2 rounded-xl text-sm font-bold transition-all",
              activeTab === 'donors' ? "bg-red-600 text-white shadow-lg shadow-red-600/20" : "text-gray-400 hover:text-white"
            )}
          >
            Donors
          </button>
          <button
            onClick={() => setActiveTab('recipients')}
            className={cn(
              "px-6 py-2 rounded-xl text-sm font-bold transition-all",
              activeTab === 'recipients' ? "bg-red-600 text-white shadow-lg shadow-red-600/20" : "text-gray-400 hover:text-white"
            )}
          >
            Recipients
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input
            type="text"
            placeholder="Search by name or blood group..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#151619] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-red-600/50 transition-all"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="w-full bg-[#151619] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-red-600/50 transition-all appearance-none cursor-pointer"
          >
            <option value="unverified">Pending Verification</option>
            <option value="verified">Verified Only</option>
            <option value="all">All Records</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="animate-spin text-red-600" size={48} />
          <p className="text-gray-400 font-medium tracking-widest uppercase text-xs">Loading Applications...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredData.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-20 text-center bg-[#151619] rounded-[40px] border border-white/5"
              >
                <ShieldCheck className="mx-auto text-gray-800 mb-4" size={64} />
                <h3 className="text-xl font-bold text-gray-400">No applications found</h3>
                <p className="text-gray-600">All caught up with the current filters.</p>
              </motion.div>
            ) : (
              filteredData.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                  className={cn(
                    "p-6 bg-[#151619] rounded-[32px] border transition-all group",
                    item.isVerified ? "border-green-500/20 hover:border-green-500/40" : "border-white/5 hover:border-red-600/30"
                  )}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                      <div className={cn(
                        "w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-2xl shadow-inner",
                        item.isVerified ? "bg-green-500/10 text-green-500" : 
                        item.needsReview ? "bg-blue-500/10 text-blue-500" :
                        "bg-amber-500/10 text-amber-500"
                      )}>
                        {item.bloodGroup}
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="text-xl font-bold text-white">{item.name}</h4>
                          {item.isVerified ? (
                            <span className="flex items-center gap-1 px-2 py-0.5 bg-green-500/10 text-green-500 rounded-full text-[10px] font-black uppercase tracking-tighter">
                              <ShieldCheck size={10} /> Verified
                            </span>
                          ) : item.needsReview ? (
                            <span className="flex items-center gap-1 px-2 py-0.5 bg-blue-500/10 text-blue-500 rounded-full text-[10px] font-black uppercase tracking-tighter">
                              <ShieldAlert size={10} /> Needs Review
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-500/10 text-amber-500 rounded-full text-[10px] font-black uppercase tracking-tighter">
                              <Clock size={10} /> Pending Verification
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1.5"><MapPin size={14} /> {item.location}</span>
                          <span className="flex items-center gap-1.5">
                            {activeTab === 'donors' ? (
                              <>Available Organs: <span className="text-gray-300">{item.organs.join(', ')}</span></>
                            ) : (
                              <>Needs: <span className="text-gray-300">{item.organNeeded}</span></>
                            )}
                          </span>
                          {activeTab === 'recipients' && (
                            <span className="flex items-center gap-1.5">Urgency: <span className={cn(
                              "font-bold",
                              item.urgency > 7 ? "text-red-500" : "text-amber-500"
                            )}>{item.urgency}/10</span></span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleReviewDocs(item)}
                        className="p-4 bg-white/5 hover:bg-white/10 text-gray-400 rounded-2xl transition-all border border-white/5 flex items-center gap-2 text-sm font-bold"
                      >
                        <FileSearch size={18} />
                        <span className="hidden sm:inline">Review Docs</span>
                      </button>

                      <button
                        onClick={() => handleVerify(item.id, activeTab, item.isVerified)}
                        className={cn(
                          "px-6 py-4 rounded-2xl flex items-center gap-2 font-bold transition-all shadow-lg",
                          item.isVerified 
                            ? "bg-red-600/10 text-red-500 hover:bg-red-600/20 border border-red-600/20" 
                            : "bg-green-600 text-white hover:bg-green-700 shadow-green-600/20"
                        )}
                      >
                        {item.isVerified ? (
                          <><UserX size={20} /> Unverify</>
                        ) : (
                          <><UserCheck size={20} /> Verify Person</>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Review Modal */}
      <AnimatePresence>
        {reviewItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setReviewItem(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-[#0D0E10] border border-white/10 rounded-[40px] overflow-hidden shadow-2xl"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-red-600/10 flex items-center justify-center text-red-600">
                      <FileSearch size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">Document Review</h3>
                      <p className="text-sm text-gray-500">{reviewItem.name}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setReviewItem(null)}
                    className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Steps */}
                  <div className="space-y-4">
                    {[
                      { id: 1, title: 'Identity Proof Uploaded', desc: "Government ID, Passport or Driver's License" },
                      { id: 2, title: 'Medical Records Verification', desc: 'Hospital records and blood group confirmation' },
                      { id: 3, title: 'Final Approval', desc: 'Ready for medical board verification' }
                    ].map((step) => (
                      <div 
                        key={step.id}
                        className={cn(
                          "flex items-center justify-between p-4 rounded-2xl border transition-all",
                          verifiedSteps.includes(step.id) ? "bg-green-500/5 border-green-500/20" : "bg-white/5 border-white/5"
                        )}
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center",
                            verifiedSteps.includes(step.id) ? "bg-green-500 text-white" : "bg-gray-800 text-gray-500"
                          )}>
                            {verifiedSteps.includes(step.id) ? <Check size={16} /> : <span className="text-xs">{step.id}</span>}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white">{step.title}</p>
                            <p className="text-xs text-gray-500">{step.desc}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => toggleStep(step.id)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                            verifiedSteps.includes(step.id) 
                              ? "bg-red-600/10 text-red-500 hover:bg-red-600/20" 
                              : "bg-white/10 text-white hover:bg-white/20"
                          )}
                        >
                          {verifiedSteps.includes(step.id) ? 'Revoke' : 'Verify'}
                        </button>
                      </div>
                    ))}
                  </div>

                  {allStepsVerified && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white">
                        <ShieldCheck size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-green-500">Ready for Approval</p>
                        <p className="text-xs text-green-500/70">All manual checks completed successfully.</p>
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="mt-8 flex gap-3">
                  <button
                    onClick={() => setReviewItem(null)}
                    className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all border border-white/5"
                  >
                    Close
                  </button>
                  {allStepsVerified && (
                    <button
                      onClick={() => {
                        handleVerify(reviewItem.id, activeTab, reviewItem.isVerified);
                        setReviewItem(null);
                      }}
                      className="flex-1 py-4 bg-green-600 hover:bg-green-700 text-white rounded-2xl font-bold transition-all shadow-lg shadow-green-600/20"
                    >
                      Approve Now
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminVerification;
