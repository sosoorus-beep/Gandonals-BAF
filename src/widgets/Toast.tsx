/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Check, X, ShieldAlert, Share2, Trash2 } from 'lucide-react';

export interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info' | 'share';
  visible: boolean;
  onClose: () => void;
}

export default function Toast({ message, type = 'success', visible, onClose }: ToastProps) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  if (!visible) return null;

  const renderIcon = () => {
    switch (type) {
      case 'success':
        return <Check className="w-4 h-4 text-emerald-600" />;
      case 'error':
        return <ShieldAlert className="w-4 h-4 text-rose-600" />;
      case 'share':
        return <Share2 className="w-4 h-4 text-slate-800" />;
      case 'info':
      default:
        return <div className="w-2 h-2 rounded-full bg-[#111111]" />;
    }
  };

  return (
    <div className="absolute top-14 left-4 right-4 z-50 flex items-center justify-between p-4 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-100 transition-all duration-300 animate-slide-down">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-50">
          {renderIcon()}
        </div>
        <p className="text-xs font-semibold text-slate-900 tracking-tight leading-normal">
          {message}
        </p>
      </div>
      <button 
        onClick={onClose} 
        className="p-1 rounded-full hover:bg-slate-100 transition-colors"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5 text-slate-400" />
      </button>
    </div>
  );
}
