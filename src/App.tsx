import React, { useState, useEffect } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Link, 
  useLocation 
} from 'react-router-dom';
import { 
  Heart, 
  Users, 
  Activity, 
  AlertCircle, 
  Clipboard, 
  Home, 
  PlusCircle,
  Search,
  CheckCircle2,
  Clock,
  BarChart3,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

// Components
import Dashboard from './components/Dashboard';
import DonorForm from './components/DonorForm';
import RecipientForm from './components/RecipientForm';
import MatchResults from './components/MatchResults';
import MedicalRecords from './components/MedicalRecords';
import DonorProfile from './components/DonorProfile';
import DemandAnalysis from './components/DemandAnalysis';
import AdminVerification from './components/AdminVerification';
import Login from './components/Login';
import { NotificationProvider, useNotifications } from './components/NotificationProvider';
import { Toaster } from 'sonner';

const Navbar = ({ role, onLogout }: { role: string; onLogout: () => void }) => {
  const location = useLocation();
  const { isConnected } = useNotifications();
  
  const navItems = [
    { path: '/', label: 'Dashboard', icon: Home, roles: ['admin', 'donor', 'recipient'] },
    { path: '/donors', label: 'Donors', icon: Heart, roles: ['admin', 'donor'] },
    { path: '/recipients', label: 'Recipients', icon: Users, roles: ['admin', 'recipient'] },
    { path: '/verification', label: 'Verification', icon: ShieldCheck, roles: ['admin'] },
    { path: '/analysis', label: 'Analysis', icon: BarChart3, roles: ['admin'] },
    { path: '/records', label: 'Records', icon: Clipboard, roles: ['admin', 'donor', 'recipient'] },
  ].filter(item => item.roles.includes(role));

  return (
    <nav className="fixed left-0 top-0 h-full w-64 bg-[#151619] text-white border-r border-white/10 z-50">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
            <Heart className="text-white fill-white" size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">LifeLink</h1>
        </div>
        
        <div className="space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                location.pathname === item.path 
                  ? "bg-red-600 text-white shadow-lg shadow-red-600/20" 
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon size={20} className={cn(
                "transition-colors",
                location.pathname === item.path ? "text-white" : "text-gray-500 group-hover:text-white"
              )} />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
      
      <div className="absolute bottom-0 left-0 w-full p-6 space-y-4">
        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <div className={cn(
              "w-2 h-2 rounded-full animate-pulse",
              isConnected ? "bg-green-500" : "bg-red-500"
            )} />
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">System Status</span>
          </div>
          <p className="text-sm text-white font-medium">
            {isConnected ? "Matching Engine Active" : "Connecting to Engine..."}
          </p>
        </div>

        <button 
          onClick={onLogout}
          className="w-full py-3 bg-white/5 hover:bg-red-600/10 hover:text-red-500 text-gray-400 rounded-xl transition-all text-sm font-bold border border-white/5"
        >
          Sign Out
        </button>
      </div>
    </nav>
  );
};

export default function App() {
  const [userRole, setUserRole] = useState<'donor' | 'recipient' | 'admin' | null>(null);

  const handleLogin = (role: 'donor' | 'recipient' | 'admin') => {
    setUserRole(role);
  };

  const handleLogout = () => {
    setUserRole(null);
  };

  if (!userRole) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Router>
      <NotificationProvider>
        <Toaster position="top-right" richColors theme="dark" />
        <div className="min-h-screen bg-[#0a0a0a] text-white pl-64">
          <Navbar role={userRole} onLogout={handleLogout} />
          <main className="p-8 max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                
                {/* Donor Routes */}
                {(userRole === 'donor' || userRole === 'admin') && (
                  <>
                    <Route path="/donors" element={<DonorForm />} />
                    <Route path="/donor/:id" element={<DonorProfile />} />
                  </>
                )}

                {/* Recipient Routes */}
                {(userRole === 'recipient' || userRole === 'admin') && (
                  <>
                    <Route path="/recipients" element={<RecipientForm />} />
                    <Route path="/matches/:id" element={<MatchResults />} />
                  </>
                )}

                {/* Admin Only Routes */}
                {userRole === 'admin' && (
                  <>
                    <Route path="/verification" element={<AdminVerification />} />
                    <Route path="/analysis" element={<DemandAnalysis />} />
                  </>
                )}

                {/* Common Routes */}
                <Route path="/records" element={<MedicalRecords />} />
                
                {/* Fallback */}
                <Route path="*" element={<Dashboard />} />
              </Routes>
            </AnimatePresence>
          </main>
        </div>
      </NotificationProvider>
    </Router>
  );
}
