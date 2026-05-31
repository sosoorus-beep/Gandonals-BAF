/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Shield, ArrowRight } from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess: (username: string, role: 'admin' | 'user', fullName: string) => void;
  onShowToast: (msg: string, type: 'success' | 'error') => void;
}

export default function LoginView({ onLoginSuccess, onShowToast }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      onShowToast('Please complete all login credentials.', 'error');
      return;
    }

    setIsSubmitting(true);

    // Short lag for premium responsive feel
    setTimeout(() => {
      setIsSubmitting(false);
      
      const normUser = username.trim().toLowerCase();
      
      // Hardcoded Admin Account Check
      if (username.trim() === 'BAF' && password === '1234') {
        onLoginSuccess('BAF', 'admin', 'BAF Administrator');
        onShowToast('Welcome back, Admin.', 'success');
        return;
      }

      // Check database users inside LocalStorage
      try {
        const storedUsersStr = localStorage.getItem('gandonals_users');
        if (storedUsersStr) {
          const storedUsers = JSON.parse(storedUsersStr);
          const found = storedUsers.find(
            (u: any) => u.username.toLowerCase() === normUser && u.password === password
          );
          if (found) {
            onLoginSuccess(found.username, 'user', found.fullName);
            onShowToast(`Hello, ${found.fullName}! Login successful.`, 'success');
            return;
          }
        }
      } catch (err) {
        console.error('Failed reading auth storage', err);
      }

      // Universal helpful prompt
      onShowToast('Invalid credentials. Please try again.', 'error');
    }, 600);
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 py-12 flex flex-col justify-center items-center bg-app-bg animate-fade-in select-none text-app-text">
      
      {/* Branding Header Area */}
      <div className="text-center mb-10 space-y-2">
        <span className="text-[11px] uppercase tracking-[0.25em] font-extrabold text-app-text-secondary block">
          Role-Based Portal
        </span>
        <h1 className="text-4xl font-extrabold tracking-tighter text-app-text">
          Gandonals
        </h1>
        <p className="text-[12px] text-app-text-secondary max-w-[280px] mx-auto font-medium">
          Access secure administrative dashboards or stream community video libraries.
        </p>
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-[340px] bg-app-card rounded-[28px] p-7 shadow-luxury border border-app-border transition-all">
        
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Username area */}
          <div className="space-y-1">
            <label className="text-[11px] uppercase tracking-wider font-bold text-app-text-secondary block px-1">
              Username
            </label>
            <div className="relative">
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username" 
                className="w-full text-xs font-medium text-app-text bg-app-input border border-app-border focus:border-accent/40 rounded-2xl px-4 py-3.5 outline-none transition-all placeholder:text-app-text-secondary/50"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-app-text-secondary">
                <User className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Password area */}
          <div className="space-y-1">
            <label className="text-[11px] uppercase tracking-wider font-bold text-app-text-secondary block px-1">
              Password
            </label>
            <div className="relative">
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password" 
                className="w-full text-xs font-medium text-app-text bg-app-input border border-app-border focus:border-accent/40 rounded-2xl px-4 py-3.5 outline-none transition-all placeholder:text-app-text-secondary/50"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-app-text-secondary">
                <Shield className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 bg-accent text-accent-text hover:opacity-95 active:scale-[0.98] py-4 rounded-full font-bold text-xs tracking-wider uppercase flex items-center justify-center space-x-2 shadow-lg hover:shadow-accent/25 transition-all cursor-pointer disabled:opacity-70 disabled:pointer-events-none"
          >
            <span>{isSubmitting ? 'Authenticating...' : 'Sign In'}</span>
            {!isSubmitting && <ArrowRight className="w-3.5 h-3.5" />}
          </button>

        </form>

      </div>

    </div>
  );
}
