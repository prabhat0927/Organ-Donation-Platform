import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  Heart, 
  MapPin, 
  ShieldCheck, 
  Calendar, 
  FileText, 
  Activity,
  User,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  Clock
} from 'lucide-react';
import { cn } from '../lib/utils';

const DonorProfile = () => {
  const { id } = useParams();
  const [donor, setDonor] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDonorData = async () => {
      try {
        setLoading(true);
        const donorRes = await fetch(`/api/donors/${id}`);
        if (!donorRes.ok) throw new Error('Donor not found');
        const donorData = await donorRes.json();
        setDonor(donorData);

        const recordsRes = await fetch(`/api/records?patient=${encodeURIComponent(donorData.name)}`);
        const recordsData = await recordsRes.json();
        setRecords(recordsData);
      } catch (error) {
        console.error('Error fetching donor data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDonorData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-red-500 mb-4" size={40} />
        <p className="text-gray-400 font-medium">Loading Donor Profile...</p>
      </div>
    );
  }

  if (!donor) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">Donor Not Found</h2>
        <Link to="/donors" className="text-blue-500 hover:underline">Back to Donors</Link>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex items-center gap-4">
        <Link to="/donors" className="p-2 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Donor Profile</h1>
          <p className="text-gray-400">Detailed medical and registration information.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-8 bg-[#151619] rounded-3xl border border-white/5 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-red-600" />
            <div className="w-24 h-24 bg-red-600/10 rounded-full flex items-center justify-center text-red-500 mx-auto mb-6">
              <User size={48} />
            </div>
            <h2 className="text-2xl font-bold mb-1">{donor.name}</h2>
            <p className="text-gray-500 text-sm mb-6">Registered Donor • ID: {donor.id}</p>
            
            <div className="flex justify-center gap-4 mb-8">
              <div className="px-4 py-2 bg-white/5 rounded-2xl border border-white/5">
                <div className="text-xs font-bold text-gray-500 uppercase mb-1">Blood Group</div>
                <div className="text-xl font-bold text-red-500">{donor.bloodGroup}</div>
              </div>
              <div className="px-4 py-2 bg-white/5 rounded-2xl border border-white/5">
                <div className="text-xs font-bold text-gray-500 uppercase mb-1">Status</div>
                <div className="text-xl font-bold text-green-500">{donor.isAvailable ? 'Active' : 'Inactive'}</div>
              </div>
            </div>

            <div className="space-y-4 text-left">
              <div className="flex items-center gap-3 text-gray-300">
                <MapPin size={18} className="text-gray-500" />
                <span>{donor.location}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                {donor.isVerified ? (
                  <>
                    <ShieldCheck size={18} className="text-green-500" />
                    <span>Verified Identity</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert size={18} className="text-amber-500" />
                    <span className="text-amber-500">Awaiting Verification</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <Calendar size={18} className="text-gray-500" />
                <span>Joined March 2024</span>
              </div>
            </div>
          </div>

          <div className="p-8 bg-[#151619] rounded-3xl border border-white/5">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Heart className="text-red-500" size={20} />
              Organs for Donation
            </h3>
            <div className="flex flex-wrap gap-2">
              {donor.organs.map((organ: string) => (
                <span key={organ} className="px-4 py-2 bg-red-500/10 text-red-500 rounded-xl text-sm font-bold">
                  {organ}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Medical History & Records */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-8 bg-[#151619] rounded-3xl border border-white/5">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Activity className="text-blue-500" size={24} />
              Medical History & Screening
            </h3>
            
            {records.length === 0 ? (
              <div className="text-center py-10 text-gray-500">
                No medical records found for this donor.
              </div>
            ) : (
              <div className="space-y-4">
                {records.map((record) => (
                  <div key={record.id} className="p-6 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center",
                          record.status === 'Verified' || record.status === 'Passed' ? "bg-green-500/10 text-green-500" : "bg-orange-500/10 text-orange-500"
                        )}>
                          <FileText size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold">{record.type}</h4>
                          <p className="text-xs text-gray-500">{record.date}</p>
                        </div>
                      </div>
                      <div className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                        record.status === 'Verified' || record.status === 'Passed' ? "bg-green-500/10 text-green-500" : "bg-orange-500/10 text-orange-500"
                      )}>
                        {record.status}
                      </div>
                    </div>
                    <p className="text-sm text-gray-400 leading-relaxed">
                      {record.details}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={cn(
            "p-8 rounded-3xl border border-white/5",
            donor.isVerified ? "bg-gradient-to-br from-red-600/10 to-orange-600/10" : "bg-white/5"
          )}>
            <h3 className="text-lg font-bold mb-2">Eligibility Status</h3>
            <p className="text-gray-400 text-sm mb-6">
              {donor.isVerified 
                ? "Based on the latest screening, this donor is eligible for transplant coordination."
                : "This donor is currently awaiting medical verification and screening."}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              {donor.isVerified ? (
                <>
                  <div className="flex items-center gap-2 text-green-500 font-bold">
                    <CheckCircle2 size={20} />
                    <span>Clinically Cleared</span>
                  </div>
                  <div className="flex items-center gap-2 text-green-500 font-bold">
                    <CheckCircle2 size={20} />
                    <span>Legal Consent Verified</span>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2 text-amber-500 font-bold">
                  <Clock size={20} />
                  <span>Verification in Progress</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default DonorProfile;
