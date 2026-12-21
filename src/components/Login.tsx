import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Users, ArrowRight, ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';

interface LoginProps {
  onLogin: (role: 'donor' | 'recipient' | 'admin') => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<'donor' | 'recipient' | 'admin' | null>(null);

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-600/20">
              <Heart className="text-white fill-white" size={28} />
            </div>
            <h1 className="text-3xl font-bold tracking-tighter text-white">LifeLink</h1>
          </div>
          
          <h2 className="text-5xl font-bold leading-tight text-white">
            Connecting Life, <br />
            <span className="text-red-600 text-6xl">One Match</span> <br />
            at a Time.
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#151619] p-10 rounded-[40px] border border-white/5 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Heart size={200} className="text-white" />
          </div>

          <div className="relative z-10">
            <h3 className="text-2xl font-bold mb-2 text-white">Welcome Back</h3>
            <p className="text-gray-400 mb-8">Please select your access portal to continue.</p>

            <div className="space-y-4">
              <button
                onClick={() => setSelectedRole('donor')}
                className={cn(
                  "w-full p-6 rounded-3xl border transition-all flex items-center justify-between group",
                  selectedRole === 'donor' 
                    ? "bg-red-600/10 border-red-600 text-white" 
                    : "bg-white/5 border-white/5 text-gray-400 hover:border-white/10 hover:bg-white/10"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
                    selectedRole === 'donor' ? "bg-red-600 text-white" : "bg-white/5 text-gray-500 group-hover:bg-white/10"
                  )}>
                    <Heart size={24} />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-lg">Donor Portal</div>
                    <div className="text-sm opacity-60">Register or manage donations</div>
                  </div>
                </div>
                <ArrowRight className={cn("transition-transform", selectedRole === 'donor' ? "translate-x-1" : "opacity-0")} />
              </button>

              <button
                onClick={() => setSelectedRole('recipient')}
                className={cn(
                  "w-full p-6 rounded-3xl border transition-all flex items-center justify-between group",
                  selectedRole === 'recipient' 
                    ? "bg-blue-600/10 border-blue-600 text-white" 
                    : "bg-white/5 border-white/5 text-gray-400 hover:border-white/10 hover:bg-white/10"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
                    selectedRole === 'recipient' ? "bg-blue-600 text-white" : "bg-white/5 text-gray-500 group-hover:bg-white/10"
                  )}>
                    <Users size={24} />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-lg">Recipient Portal</div>
                    <div className="text-sm opacity-60">Waitlist and match tracking</div>
                  </div>
                </div>
                <ArrowRight className={cn("transition-transform", selectedRole === 'recipient' ? "translate-x-1" : "opacity-0")} />
              </button>

              <button
                onClick={() => setSelectedRole('admin')}
                className={cn(
                  "w-full p-6 rounded-3xl border transition-all flex items-center justify-between group",
                  selectedRole === 'admin' 
                    ? "bg-purple-600/10 border-purple-600 text-white" 
                    : "bg-white/5 border-white/5 text-gray-400 hover:border-white/10 hover:bg-white/10"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
                    selectedRole === 'admin' ? "bg-purple-600 text-white" : "bg-white/5 text-gray-500 group-hover:bg-white/10"
                  )}>
                    <ShieldCheck size={24} />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-lg">Medical Admin</div>
                    <div className="text-sm opacity-60">System-wide coordination</div>
                  </div>
                </div>
                <ArrowRight className={cn("transition-transform", selectedRole === 'admin' ? "translate-x-1" : "opacity-0")} />
              </button>
            </div>

            <button
              disabled={!selectedRole}
              onClick={() => selectedRole && onLogin(selectedRole)}
              className="w-full mt-10 bg-white text-black font-black py-5 rounded-[24px] hover:bg-gray-200 transition-all disabled:opacity-30 disabled:cursor-not-allowed uppercase tracking-widest text-sm"
            >
              Enter Portal
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
