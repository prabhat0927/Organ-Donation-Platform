import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Clipboard, ShieldCheck, Clock, AlertCircle, Search, FileText, X, CheckCircle2, Hospital } from 'lucide-react';
import { cn } from '../lib/utils';

const MedicalRecords = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const patientParam = queryParams.get('patient');

  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(patientParam || '');
  const [selectedReport, setSelectedReport] = useState<any | null>(null);

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        setLoading(true);
        const url = searchTerm 
          ? `/api/records?patient=${encodeURIComponent(searchTerm)}` 
          : '/api/records';
        const res = await fetch(url);
        const data = await res.json();
        setRecords(data);
      } catch (error) {
        console.error('Error fetching records:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, [searchTerm]);

  const successfulTransplants = records.filter(r => r.status === 'Completed' || r.type === 'Transplant Success');
  const otherRecords = records.filter(r => r.status !== 'Completed' && r.type !== 'Transplant Success');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8 pb-20"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-2">Medical Records</h2>
          <p className="text-gray-400">Secure access to verified medical documentation and transplant history.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input 
            type="text"
            placeholder="Search by patient name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-red-600/50 transition-all text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full"
          />
        </div>
      ) : (
        <>
          {/* Successful Transplants Section */}
          {successfulTransplants.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 className="text-green-500" size={20} />
                <h3 className="text-xl font-bold">Successful Transplant History</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {successfulTransplants.map((record) => (
                  <motion.div 
                    key={record.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-6 bg-green-500/5 rounded-3xl border border-green-500/20 hover:border-green-500/40 transition-all group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center">
                          <CheckCircle2 className="text-green-500" size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold text-white">{record.patient}</h4>
                          <p className="text-xs text-green-500/70 uppercase tracking-wider font-bold">{record.type}</p>
                        </div>
                      </div>
                      <span className="text-xs text-gray-500 font-medium">{record.date}</span>
                    </div>
                    <p className="text-sm text-gray-400 line-clamp-2 mb-4">{record.details}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Hospital size={14} />
                        <span>{record.hospital}</span>
                      </div>
                      <button 
                        onClick={() => setSelectedReport(record)}
                        className="text-xs font-bold text-green-500 hover:underline"
                      >
                        View Full Case Study
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Other Medical Records */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Clipboard className="text-red-500" size={20} />
              <h3 className="text-xl font-bold">Diagnostic Records & Screenings</h3>
            </div>
            <div className="grid gap-4">
              {otherRecords.length > 0 ? (
                otherRecords.map((record) => (
                  <div 
                    key={record.id}
                    className="p-6 bg-white/5 rounded-2xl border border-white/10 hover:border-red-600/30 transition-all group"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-red-600/10 transition-colors">
                          <FileText className="text-gray-400 group-hover:text-red-500" size={24} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-white">{record.type}</h3>
                            <span className="text-xs text-gray-500 font-medium px-2 py-0.5 bg-white/5 rounded-md">
                              Patient: {record.patient}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-gray-400 mt-1">
                            <span className="flex items-center gap-1">
                              <Clock size={14} /> {record.date}
                            </span>
                            <span>•</span>
                            <span>{record.hospital}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 self-end md:self-auto">
                        <span className={cn(
                          "px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5",
                          record.status === 'Verified' || record.status === 'Passed'
                            ? 'bg-green-500/10 text-green-500' 
                            : record.status === 'Warning'
                            ? 'bg-red-500/10 text-red-500'
                            : 'bg-yellow-500/10 text-yellow-500'
                        )}>
                          {record.status === 'Verified' || record.status === 'Passed' ? <ShieldCheck size={14} /> : <AlertCircle size={14} />}
                          {record.status}
                        </span>
                        <button 
                          onClick={() => setSelectedReport(record)}
                          className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm font-bold transition-all"
                        >
                          View Full Report
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center bg-white/5 rounded-3xl border border-dashed border-white/10">
                  <Search className="mx-auto text-gray-600 mb-4" size={40} />
                  <p className="text-gray-400">No records found matching your search.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Report Modal */}
      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReport(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-[#151619] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center">
                    <FileText className="text-white" size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Medical Report</h3>
                    <p className="text-xs text-gray-400">ID: {selectedReport.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedReport(null)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Patient Name</p>
                    <p className="text-lg font-semibold">{selectedReport.patient}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Date of Record</p>
                    <p className="text-lg font-semibold">{selectedReport.date}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Facility</p>
                    <p className="text-lg font-semibold">{selectedReport.hospital}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Status</p>
                    <span className={cn(
                      "px-3 py-1 rounded-full text-xs font-bold inline-block",
                      selectedReport.status === 'Verified' || selectedReport.status === 'Passed' || selectedReport.status === 'Completed'
                        ? 'bg-green-500/10 text-green-500' 
                        : 'bg-yellow-500/10 text-yellow-500'
                    )}>
                      {selectedReport.status}
                    </span>
                  </div>
                </div>

                <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Clinical Details</p>
                  <p className="text-gray-300 leading-relaxed">
                    {selectedReport.details}
                  </p>
                </div>

                <div className="flex gap-4">
                  <button className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold transition-all shadow-lg shadow-red-600/20">
                    Download PDF Report
                  </button>
                  <button className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all border border-white/10">
                    Share with Doctor
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="p-8 bg-red-600/5 rounded-3xl border border-red-600/20">
        <div className="flex gap-6 items-start">
          <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center shrink-0">
            <ShieldCheck className="text-white" size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white mb-2">End-to-End Encryption</h3>
            <p className="text-gray-400 leading-relaxed">
              Your medical records are protected with industry-standard encryption. Only authorized 
              medical professionals and the matching engine have access to the data required for 
              compatibility analysis.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default MedicalRecords;
