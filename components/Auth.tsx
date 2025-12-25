
import React, { useState } from 'react';
import { storageService } from '../services/storageService';
import { User } from '../types';

interface AuthProps {
  onLoginSuccess: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      if (isLogin) {
        // Login mode
        const user = storageService.login(email);
        if (user) {
          onLoginSuccess(user);
        } else {
          setError('User not found. Use "admin@secudrive.io" for admin access or register a new account.');
        }
      } else {
        // Registration mode
        if (!username.trim()) {
          setError('Username is required.');
          return;
        }
        const newUser = storageService.register(username, email);
        onLoginSuccess(newUser);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row items-stretch bg-slate-900">
      {/* Left Decoration */}
      <div className="hidden lg:flex lg:w-1/2 bg-indigo-600 p-24 flex-col justify-between text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full -translate-x-1/2 translate-y-1/2"></div>
        </div>
        
        <div className="z-10">
          <div className="flex items-center gap-3 mb-12">
            <i className="fa-solid fa-shield-halved text-3xl"></i>
            <h1 className="text-3xl font-black">SecuDrive</h1>
          </div>
          <h2 className="text-6xl font-bold leading-tight mb-8">
            The future of <br />
            <span className="text-indigo-200 underline decoration-indigo-400 underline-offset-8">secure</span> storage.
          </h2>
          <p className="text-xl text-indigo-100 max-w-md">
            Enterprise-grade encryption, decentralized architecture, and intelligent security auditing at your fingertips.
          </p>
        </div>

        <div className="z-10">
          <div className="flex gap-12">
            <div>
              <p className="text-4xl font-bold">128+</p>
              <p className="text-indigo-200 text-sm font-semibold uppercase tracking-widest mt-2">Bit Encryption</p>
            </div>
            <div>
              <p className="text-4xl font-bold">99.9%</p>
              <p className="text-indigo-200 text-sm font-semibold uppercase tracking-widest mt-2">Uptime SLA</p>
            </div>
          </div>
        </div>
      </div>

      {/* Auth Form */}
      <div className="flex-1 bg-white p-8 lg:p-24 flex flex-col justify-center">
        <div className="max-w-md w-full mx-auto space-y-10">
          <div>
            <h3 className="text-4xl font-black text-slate-800 mb-4">{isLogin ? 'Welcome back' : 'Create account'}</h3>
            <p className="text-slate-500">Please enter your details to access your secure vault.</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-sm flex items-center gap-3">
              <i className="fa-solid fa-circle-exclamation"></i>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tighter">Username</label>
                <div className="relative">
                  <i className="fa-solid fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                  <input 
                    type="text" 
                    required 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-600 focus:bg-white outline-none transition-all"
                    placeholder="John Doe"
                  />
                </div>
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-tighter">Email Address</label>
              <div className="relative">
                <i className="fa-solid fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input 
                  type="email" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-600 focus:bg-white outline-none transition-all"
                  placeholder="admin@secudrive.io"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-tighter">Master Password</label>
              <div className="relative">
                <i className="fa-solid fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input 
                  type="password" 
                  required 
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-600 focus:bg-white outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button type="submit" className="w-full py-4 bg-indigo-600 text-white font-black text-lg rounded-2xl shadow-xl shadow-indigo-200 hover:bg-indigo-700 transform hover:-translate-y-1 transition-all">
              {isLogin ? 'Sign In' : 'Register Now'}
            </button>
          </form>

          <div className="text-center pt-8 border-t border-slate-100">
             <p className="text-slate-500 font-medium">
               {isLogin ? "Don't have an account?" : "Already have an account?"}
               <button 
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError(null);
                }} 
                className="ml-2 text-indigo-600 font-black hover:underline underline-offset-4"
               >
                 {isLogin ? 'Get started' : 'Sign in'}
               </button>
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
