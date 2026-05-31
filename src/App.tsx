/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ViewState } from './types';
import PhoneShell from './widgets/PhoneShell';
import Toast from './widgets/Toast';
import LoginView from './features/auth/LoginView';
import AdminDashboard from './features/admin/AdminDashboard';
import UserDashboard from './features/user/UserDashboard';
import { getUsers, getVideos } from './services/dbService';

export default function App() {
  // Theme state: default 'light', load from localStorage securely
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const stored = localStorage.getItem('gandonals_theme');
      return stored === 'dark' ? 'dark' : 'light';
    } catch (_) {
      return 'light';
    }
  });

  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleToggleTheme = () => {
    setIsTransitioning(true);
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    try {
      localStorage.setItem('gandonals_theme', theme);
    } catch (_) {}
  }, [theme]);

  // Clean transition lock trigger
  useEffect(() => {
    if (isTransitioning) {
      const timer = setTimeout(() => {
        setIsTransitioning(false);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [isTransitioning]);

  // Try to restore user session on boot from sessionStorage
  const [session, setSession] = useState<{
    username: string;
    role: 'admin' | 'user';
    fullName: string;
  } | null>(() => {
    try {
      const stored = sessionStorage.getItem('gandonals_session');
      return stored ? JSON.parse(stored) : null;
    } catch (_) {
      return null;
    }
  });

  // Simple toast alert state
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    type: 'success' | 'error' | 'info';
  }>({
    visible: false,
    message: '',
    type: 'success'
  });

  // Ensure database defaults are registered in local storage on first load
  useEffect(() => {
    getUsers();
    getVideos();
  }, []);

  const handleLoginSuccess = (username: string, role: 'admin' | 'user', fullName: string) => {
    const userSession = { username, role, fullName };
    setSession(userSession);
    try {
      sessionStorage.setItem('gandonals_session', JSON.stringify(userSession));
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => {
    setSession(null);
    try {
      sessionStorage.removeItem('gandonals_session');
    } catch (e) {
      console.error(e);
    }
    showToast('Signed out of secure session.', 'success');
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({
      visible: true,
      message,
      type
    });
  };

  return (
    <PhoneShell 
      title="Gandonals portal"
      theme={theme}
      onToggleTheme={handleToggleTheme}
      isTransitioning={isTransitioning}
    >
      
      {/* Dynamic Slide-down Alert notifications */}
      <Toast 
        message={toast.message} 
        type={toast.type === 'info' ? 'info' : toast.type} 
        visible={toast.visible} 
        onClose={() => setToast(prev => ({ ...prev, visible: false }))} 
      />

      {/* CORE CONTROL FLOW */}
      {!session ? (
        <LoginView 
          onLoginSuccess={handleLoginSuccess}
          onShowToast={showToast}
        />
      ) : session.role === 'admin' ? (
        <AdminDashboard 
          onLogout={handleLogout}
          onShowToast={showToast}
        />
      ) : (
        <UserDashboard 
          fullName={session.fullName}
          onLogout={handleLogout}
          onShowToast={showToast}
        />
      )}

    </PhoneShell>
  );
}
