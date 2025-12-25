
import React, { useState, useEffect } from 'react';
import { User } from './types';
import { storageService } from './services/storageService';
import Layout from './components/Layout';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Upload from './components/Upload';
import AdminPanel from './components/AdminPanel';
import ActivityLogs from './components/ActivityLogs';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const currentUser = storageService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (loggedUser: User) => {
    setUser(loggedUser);
  };

  const handleLogout = () => {
    storageService.logout();
    setUser(null);
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-900 text-white gap-6">
        <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-indigo-400 font-black tracking-widest uppercase animate-pulse">Initializing Secure Protocol</p>
      </div>
    );
  }

  if (!user) {
    return <Auth onLoginSuccess={handleLogin} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard currentUser={user} />;
      case 'shared': return <Dashboard currentUser={user} />; // Reusing dashboard for now, filtered logic in service
      case 'upload': return <Upload />;
      case 'activity': return <ActivityLogs />;
      case 'admin': return <AdminPanel />;
      default: return <Dashboard currentUser={user} />;
    }
  };

  return (
    <Layout user={user} onLogout={handleLogout} activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

export default App;
