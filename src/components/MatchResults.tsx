import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  CheckCircle2, 
  AlertTriangle, 
  MapPin, 
  Heart, 
  ShieldCheck,
  Zap,
  Trophy,
  Loader2,
  ShieldAlert
} from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';
import { useNotifications } from './NotificationProvider';

const MatchResults = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [recipient, setRecipient] = useState<any>(null);
  const [matches, setMatches] = useState<any[]>([]);
  const [initiating, setInitiating] = useState<string | null>(null);
  
  const { lastMessage } = useNotifications();

  useEffect(() => {
    const fetchMatchData = async () => {
      try {
        setLoading(true);
        // Fetch the specific recipient
        const recRes = await fetch(`/api/recipients/${id}`);
        if (!recRes.ok) throw new Error('Recipient not found');
        const currentRec = await recRes.json();
        
        if (currentRec) {
          setRecipient(currentRec);
          // Fetch matches for this recipient
          const matchRes = await fetch(`/api/matches/${id}`);
          const matchData = await matchRes.json();
          
          // Map backend match data to frontend format
          const formattedMatches = matchData.map((m: any) => ({
            donor: m.donor,
            score: m.score,
            reasons: m.reasons || [],
            isContacted: m.isContacted || false
          }));
          
          setMatches(formattedMatches);

          // Notify about high-probability matches
          if (formattedMatches.length > 0 && formattedMatches[0].score >= 80) {
            fetch('/api/matches/notify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                recipientId: id,
                recipientName: currentRec.name,
                donorName: formattedMatches[0].donor.name,
                organ: currentRec.organNeeded,
                score: formattedMatches[0].score
              })
            }).catch(err => console.error('Error sending match notification:', err));
          }
        }
      } catch (error) {
        console.error('Error fetching match data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchMatchData();
  }, [id]);

  useEffect(() => {
    if (lastMessage && id) {
      // If a new donor is added or a match is found or contact is initiated for this recipient, refresh
      if (lastMessage.type === 'NEW_DONOR' || 
          lastMessage.type === 'DONOR_VERIFIED' ||
          (lastMessage.type === 'MATCH_FOUND' && lastMessage.data?.recipientId === id) ||
          (lastMessage.type === 'CONTACT_INITIATED' && lastMessage.data?.recipientId === id)) {
        console.log('Real-time match update received:', lastMessage.type);
        // Silently refresh matches without full loading state
        fetch(`/api/matches/${id}`)
          .then(res => res.json())
          .then(matchData => {
            const formattedMatches = matchData.map((m: any) => ({
              donor: m.donor,
              score: m.score,
              reasons: m.reasons || [],
              isContacted: m.isContacted || false
            }));
            setMatches(formattedMatches);
          });
      }
    }
  }, [lastMessage, id]);

  const handleInitiateContact = async (match: any) => {
    setInitiating(match.donor.id);
    try {
      const response = await fetch('/api/matches/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientId: recipient.id,
          donorId: match.donor.id,
          recipientName: recipient.name,
          donorName: match.donor.name,
          organ: recipient.organNeeded
        }),
      });

      if (response.ok) {
        toast.success(`Contact initiated with ${match.donor.name}!`, {
          description: `Transplant coordination process has been started for ${recipient.organNeeded}.`,
        });
        
        // Refresh matches to show updated status
        const matchRes = await fetch(`/api/matches/${id}`);
        const matchData = await matchRes.json();
        const formattedMatches = matchData.map((m: any) => ({
          donor: m.donor,
          score: m.score,
          reasons: m.reasons || [],
          isContacted: m.isContacted || false
        }));
        setMatches(formattedMatches);
      }
    } catch (error) {
      console.error('Error initiating contact:', error);
      toast.error('Failed to initiate contact. Please try again.');
    } finally {
      setInitiating(null);
    }
  };

  const handleViewRecords = (name: string) => {
    navigate(`/records?patient=${encodeURIComponent(name)}`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mb-4"
        />
        <p className="text-gray-400 font-medium">Running Intelligent Matching Engine...</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="flex items-center gap-4">
        <Link to="/recipients" className="p-2 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Match Analysis</h1>
          <p className="text-gray-400">Recipient: <span className="text-white font-semibold">{recipient.name}</span> • ID: {recipient.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recipient Card */}
        <div className="lg:col-span-1">
          <div className="p-8 bg-blue-600 rounded-3xl text-white shadow-xl shadow-blue-600/20">
            <div className="flex justify-between items-start mb-6">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center font-bold text-2xl">
                {recipient.bloodGroup}
              </div>
              <div className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase tracking-wider">
                Urgency {recipient.urgency}/10
              </div>
            </div>
            <h3 className="text-2xl font-bold mb-2">{recipient.name}</h3>
            <div className="space-y-3 text-blue-100">
              <div className="flex items-center gap-2">
                <Heart size={18} />
                <span>Needs {recipient.organNeeded}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={18} />
                <span>{recipient.location}</span>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-white/20">
              <p className="text-sm text-blue-100 mb-2 font-medium">Matching Strategy</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Zap size={16} className="text-yellow-300" />
                  <span className="font-bold">Priority & Aging Algorithm</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-blue-200">
                  <CheckCircle2 size={12} />
                  <span>HLA Compatibility</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-blue-200">
                  <CheckCircle2 size={12} />
                  <span>Ischemic Risk Assessment</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Matches List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">Top Match Candidates</h3>
            <span className="text-sm text-gray-500">Algorithm: Multi-Factor Weighted Scoring</span>
          </div>

          {matches.map((match, i) => (
            <motion.div
              key={match.donor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={cn(
                "p-8 rounded-3xl border transition-all relative overflow-hidden",
                i === 0 ? "bg-white/5 border-green-500/50" : "bg-[#151619] border-white/5"
              )}
            >
              {i === 0 && (
                <div className="absolute top-0 right-0 bg-green-500 text-white px-6 py-1 rounded-bl-2xl text-xs font-bold flex items-center gap-2">
                  <Trophy size={14} /> BEST MATCH
                </div>
              )}

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-green-500 font-bold text-xl">
                    {match.donor.bloodGroup}
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-1">{match.donor.name}</h4>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1"><MapPin size={14} /> {match.donor.location}</span>
                      {match.donor.isVerified ? (
                        <span className="flex items-center gap-1 text-green-500"><ShieldCheck size={14} /> Verified Donor</span>
                      ) : (
                        <span className="flex items-center gap-1 text-amber-500"><ShieldAlert size={14} /> Pending Verification</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-center md:text-right">
                  <div className="text-4xl font-black text-white mb-1">{match.score}</div>
                  <div className={cn(
                    "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full inline-block",
                    match.score >= 85 ? "bg-green-500/20 text-green-500" :
                    match.score >= 70 ? "bg-blue-500/20 text-blue-500" :
                    "bg-gray-500/20 text-gray-500"
                  )}>
                    {match.score >= 85 ? 'High Probability' : match.score >= 70 ? 'Moderate Probability' : 'Low Probability'}
                  </div>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Score Breakdown</p>
                  <div className="flex flex-wrap gap-2">
                    {match.reasons.map((reason: string) => (
                      <span key={reason} className="px-3 py-1 bg-white/5 rounded-lg text-xs text-gray-300 border border-white/5">
                        {reason}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-end justify-end gap-3">
                  <Link 
                    to={`/donor/${match.donor.id}`}
                    className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-2xl text-sm font-bold transition-colors"
                  >
                    View Profile
                  </Link>
                  <button 
                    onClick={() => handleViewRecords(match.donor.name)}
                    className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-2xl text-sm font-bold transition-colors"
                  >
                    View Records
                  </button>
                  <button 
                    onClick={() => handleInitiateContact(match)}
                    disabled={initiating === match.donor.id || match.isContacted}
                    className={cn(
                      "px-6 py-3 rounded-2xl text-sm font-bold transition-all flex items-center gap-2",
                      match.isContacted 
                        ? "bg-blue-600/20 text-blue-500 border border-blue-600/30 cursor-default"
                        : "bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                  >
                    {initiating === match.donor.id ? <Loader2 size={16} className="animate-spin" /> : null}
                    {match.isContacted ? (
                      <>
                        <CheckCircle2 size={16} />
                        Contacted
                      </>
                    ) : (
                      'Initiate Contact'
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default MatchResults;
