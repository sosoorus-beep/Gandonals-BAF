/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal, Maximize2, Minimize2, Smartphone, Sun, Moon } from 'lucide-react';

interface PhoneShellProps {
  children: React.ReactNode;
  title: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isTransitioning: boolean;
}

export default function PhoneShell({ children, theme, onToggleTheme, isTransitioning }: PhoneShellProps) {
  const [currentTime, setCurrentTime] = useState('05:35');
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'responsive'>('mobile');
  const [batteryLevel, setBatteryLevel] = useState(87);

  useEffect(() => {
    // Update Clock and Battery dynamically
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12; // 12-hour format
      setCurrentTime(`${hours}:${minutes} ${ampm}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);

    // Simulate standard slow battery drain or random adjustments
    setBatteryLevel(Math.floor(Math.random() * (100 - 60 + 1)) + 60);

    return () => clearInterval(interval);
  }, []);

  const isDark = theme === 'dark';
  const transitionClass = isTransitioning ? 'theme-transitioning' : '';

  return (
    <div className={`min-h-screen w-full bg-app-outer-bg text-app-text font-sans flex flex-col items-center justify-center p-4 md:p-8 select-none transition-colors duration-300 ${isDark ? 'dark' : ''} ${transitionClass}`}>
      
      {/* Top Floating Controls Bar */}
      <div className="w-full max-w-lg mb-4 flex items-center justify-between px-2 text-app-text-secondary text-xs font-medium">
        <div className="flex items-center gap-1.5 text-app-text">
          <Smartphone className={`w-4 h-4 ${isDark ? 'text-blue-400' : 'text-slate-800'}`} />
          <span>Gandonals Presentation Vault</span>
        </div>
        <button
          onClick={() => setDeviceMode(deviceMode === 'mobile' ? 'responsive' : 'mobile')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-app-card border border-app-border rounded-full hover:bg-app-bg shadow-sm transition-all text-app-text cursor-pointer font-semibold text-[11px]"
          aria-label={deviceMode === 'mobile' ? 'Switch to Full Screen View' : 'Switch to Smartphone Frame View'}
        >
          {deviceMode === 'mobile' ? (
            <>
              <Maximize2 className={`w-3 h-3 ${isDark ? 'text-blue-400' : 'text-slate-800'}`} />
              <span>Full Browser Mode</span>
            </>
          ) : (
            <>
              <Minimize2 className={`w-3 h-3 ${isDark ? 'text-blue-400' : 'text-slate-800'}`} />
              <span>Mobile Shell Mode</span>
            </>
          )}
        </button>
      </div>

      {deviceMode === 'mobile' ? (
        /* PREMIUM MOBILE VIEWPORT SHELL CONTAINER */
        <div className="relative w-[390px] h-[844px] bg-app-bg border-[12px] border-[#18181A] rounded-[52px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.22)] overflow-hidden flex flex-col">
          
          {/* Native Bezel Camera Notch / Dynamic Island simulation */}
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-[110px] h-[30px] bg-[#18181A] rounded-full z-50 flex items-center justify-end px-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#1F1F24] border border-blue-950/20 mr-1 flex items-center justify-center">
              <div className="w-1 h-1 rounded-full bg-[#0d0d15]" />
            </div>
            <div className="w-1.5 h-1.5 rounded-full bg-[#111115] border border-slate-800/10" />
          </div>

          {/* Luxury Status Bar Overlay */}
          <div className="h-12 bg-app-card/75 backdrop-blur-md border-b border-app-border/30 px-6 w-full flex items-center justify-between text-[11px] font-bold text-app-text select-none z-40 shrink-0">
            <div className="flex items-center gap-2">
              <span>{currentTime.split(' ')[0]}</span>
              
              <button
                onClick={onToggleTheme}
                className="p-1 rounded-full hover:bg-app-text/10 text-app-text transition-all cursor-pointer flex items-center justify-center"
                title="Toggle Theme"
              >
                {theme === 'light' ? (
                  <Sun className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-indigo-400 fill-current" />
                )}
              </button>
            </div>
            
            <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3 text-app-text" />
              <div className="text-[9px] font-black leading-none uppercase tracking-widest text-app-text">5G</div>
              <Wifi className="w-3 h-3 text-app-text" />
              <div className="flex items-center gap-0.5 ml-0.5">
                <span className="text-[9px] font-bold text-app-text leading-none">{batteryLevel}%</span>
                <Battery className="w-3.5 h-3.5 text-app-text fill-current" />
              </div>
            </div>
          </div>

          {/* Actual Active Workspace Sandbox Frame */}
          <div className="flex-1 relative overflow-hidden flex flex-col">
            {children}
          </div>

          {/* Native iOS Home Swipe Indicator Pill */}
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-[#18181A]/80 rounded-full z-40 cursor-pointer pointer-events-none" />
        </div>
      ) : (
        /* ADAPTIVE FULL RESPONSIVE PREVIEW SYSTEM */
        <div className="w-full max-w-4xl h-[844px] bg-app-bg border border-app-border rounded-[32px] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.12)] overflow-hidden flex flex-col relative">
          
          {/* Subtle responsive mockup headers representing generic taskbar */}
          <div className="h-12 bg-app-card border-b border-app-border px-6 w-full flex items-center justify-between text-xs text-app-text-secondary z-40 shrink-0">
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${isDark ? 'bg-red-500/85' : 'bg-red-400'}`} />
              <span className={`w-3 h-3 rounded-full ${isDark ? 'bg-amber-500/85' : 'bg-amber-400'}`} />
              <span className={`w-3 h-3 rounded-full ${isDark ? 'bg-green-500/85' : 'bg-green-400'}`} />
            </div>
            <div className="bg-app-input hover:bg-app-border/40 px-4 py-1.5 rounded-full text-[11px] font-bold tracking-tight text-app-text-secondary flex items-center gap-1.5 transition-colors cursor-pointer select-none">
              <span>https://gandonals.app/video-manager</span>
            </div>
            <div className="flex items-center gap-3 font-bold text-app-text">
              <button
                onClick={onToggleTheme}
                className="p-1.5 rounded-md hover:bg-app-text/10 text-app-text transition-all cursor-pointer flex items-center justify-center"
                title="Toggle Theme"
              >
                {theme === 'light' ? (
                  <Sun className="w-4 h-4 text-amber-500 fill-amber-500" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-400 fill-current" />
                )}
              </button>
              <span>{currentTime}</span>
            </div>
          </div>

          <div className="flex-1 relative overflow-hidden flex flex-col">
            {children}
          </div>
        </div>
      )}

      {/* Luxury Footer Trademark Disclaimer */}
      <p className="mt-4 text-[11px] font-medium text-slate-400 tracking-normal text-center select-none">
        Gandonals Video Management Suite • Running in Cloud Sandbox Container
      </p>
    </div>
  );
}
