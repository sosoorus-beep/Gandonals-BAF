/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  VolumeX, 
  Volume2, 
  Maximize, 
  Minimize, 
  ArrowLeft, 
  LogOut, 
  Clock, 
  RotateCcw, 
  Monitor, 
  Compass, 
  Grid
} from 'lucide-react';
import { Video } from '../../types';
import { getVideos, getPrivateVideoFile } from '../../services/dbService';

interface UserDashboardProps {
  fullName: string;
  onLogout: () => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export default function UserDashboard({ fullName, onLogout, onShowToast }: UserDashboardProps) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [playbackUrl, setPlaybackUrl] = useState<string>('');

  // Sandbox resolution effect
  useEffect(() => {
    if (!activeVideo) {
      setPlaybackUrl('');
      return;
    }

    let isMounted = true;
    let localBlobUrl = '';

    async function resolveUrl() {
      if (activeVideo && activeVideo.url.startsWith('private://support_dir/')) {
        const id = activeVideo.url.replace('private://support_dir/', '');
        const blob = await getPrivateVideoFile(id);
        if (blob && isMounted) {
          localBlobUrl = URL.createObjectURL(blob);
          setPlaybackUrl(localBlobUrl);
        } else if (isMounted) {
          onShowToast('Could not load private file from support directory.', 'error');
          setActiveVideo(null);
        }
      } else {
        if (isMounted && activeVideo) {
          setPlaybackUrl(activeVideo.url);
        }
      }
    }

    resolveUrl();

    return () => {
      isMounted = false;
      if (localBlobUrl) {
        URL.revokeObjectURL(localBlobUrl);
      }
    };
  }, [activeVideo]);

  // Custom Video Player States
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  // Load videos on mount
  useEffect(() => {
    setVideos(getVideos());
  }, []);

  // Controls auto-hide timer for premium feels during watch session
  useEffect(() => {
    if (!isPlaying) {
      setShowControls(true);
      return;
    }
    const timer = setTimeout(() => {
      setShowControls(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, [isPlaying, currentTime]);

  // Video Listeners Hook
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => setCurrentTime(video.currentTime);
    const onDurationChange = () => setDuration(video.duration);
    
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('durationchange', onDurationChange);

    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('durationchange', onDurationChange);
    };
  }, [activeVideo]);

  // Helper formatting mm:ss
  const formatTime = (timeSec: number) => {
    if (isNaN(timeSec)) return '00:00';
    const mins = Math.floor(timeSec / 60);
    const secs = Math.floor(timeSec % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch(err => {
        onShowToast('Could not play stream directly.', 'error');
        console.error(err);
      });
    } else {
      videoRef.current.pause();
    }
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    videoRef.current.muted = nextMute;
    setIsMuted(nextMute);
    onShowToast(nextMute ? 'Muted' : 'Unmuted', 'info');
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const seekTo = parseFloat(e.target.value);
    videoRef.current.currentTime = seekTo;
    setCurrentTime(seekTo);
  };

  const handleRestart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    videoRef.current.play().catch(() => {});
    onShowToast('Video restarted', 'info');
  };

  const handleToggleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!containerRef.current) return;

    // Use full screen API if possible, otherwise trigger beautifully simulated overlay Mode
    if (document.fullscreenEnabled) {
      if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen()
          .then(() => setIsFullscreen(true))
          .catch(() => {
            // fallback
            setIsFullscreen(!isFullscreen);
          });
      } else {
        document.exitFullscreen()
          .then(() => setIsFullscreen(false))
          .catch(() => {});
      }
    } else {
      setIsFullscreen(!isFullscreen);
    }
  };

  // Keep state synced with system fullscreen changes
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  return (
    <div className="flex-1 overflow-y-auto px-5 py-6 bg-app-bg text-app-text flex flex-col gap-6 hide-scrollbar animate-fade-in select-none">
      
      {/* Top Header Row with Welcome message */}
      {!activeVideo && (
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-[0.25em] font-extrabold text-app-text-secondary block leading-none">
              Welcome Back
            </span>
            <h1 className="text-2xl font-black tracking-tight text-app-text">
              Hi, {fullName.split(' ')[0]}
            </h1>
          </div>
          <button 
            onClick={onLogout}
            className="p-2.5 rounded-full bg-app-card border border-app-border hover:bg-red-500 hover:text-white transition-all cursor-pointer shadow-sm text-app-text"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* CATALOG GRID LIBRARY OR VIDEO SCREEN */}
      {!activeVideo ? (
        <div className="space-y-5">
          <div className="flex items-center gap-1.5 px-0.5">
            <Compass className="w-4 h-4 text-accent" />
            <h3 className="text-xs font-black uppercase tracking-wider text-app-text">
              Available Media Library
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {videos.map(video => (
              <div 
                key={video.id}
                onClick={() => {
                  setActiveVideo(video);
                  onShowToast(`Now screening: ${video.title}`, 'info');
                }}
                className="bg-app-card rounded-[24px] p-5 shadow-luxury border border-app-border group active:scale-[0.99] hover:scale-[1.01] transition-all cursor-pointer space-y-3 text-left"
              >
                {/* Simulated visual video thumbnail banner */}
                <div className="relative w-full h-[150px] bg-zinc-900 rounded-2xl overflow-hidden flex items-center justify-center border border-app-border/40">
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3 text-white flex justify-between items-end">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-black/50 px-2 py-0.5 rounded backdrop-blur">
                      Interactive Stream
                    </span>
                    <span className="text-[10px] font-mono font-bold">
                      {video.duration || '00:15'}
                    </span>
                  </div>
                  {/* Glowing minimal circular play button */}
                  <div className="w-12 h-12 rounded-full bg-white/95 text-black flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-accent group-hover:text-accent-text transition-all shrink-0">
                    <Play className="w-5 h-5 translate-x-0.5 fill-current text-inherit" />
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-extrabold text-app-text tracking-tight group-hover:text-accent">
                    {video.title}
                  </h4>
                  <p className="text-[11px] text-app-text-secondary leading-relaxed line-clamp-2">
                    {video.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[9px] font-semibold text-app-text-secondary pt-1.5 border-t border-app-border font-mono">
                  <span>Standard Video Stream mp4</span>
                  <span>Released {video.uploadDate}</span>
                </div>
              </div>
            ))}

            {videos.length === 0 && (
              <div className="text-center py-16 bg-app-card rounded-[28px] border border-dashed border-app-border text-app-text-secondary">
                <Grid className="w-8 h-8 mx-auto text-app-text-secondary/50 mb-2" />
                <p className="text-xs font-semibold text-app-text-secondary">Library is currently empty.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* PREMIUM DETAILED ACTIVE VIDEO PLAYER VIEW */
        <div className="flex flex-col gap-4 animate-scale-in">
          
          {/* Back Navigation Bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setActiveVideo(null)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-app-card border border-app-border rounded-full hover:bg-app-input text-app-text text-[10px] font-bold tracking-tight uppercase transition-all cursor-pointer shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Library</span>
            </button>
            <span className="text-[10px] font-mono font-bold text-app-text-secondary uppercase">
              Theater View
            </span>
          </div>

          {/* ACTIVE HIGH-FIDELITY VIDEO CONTROLLER BODY */}
          <div 
            ref={containerRef}
            onMouseMove={() => setShowControls(true)}
            className={`relative rounded-[28px] overflow-hidden bg-black aspect-video flex items-center justify-center group shadow-xl border border-white/5 ${isFullscreen ? 'w-screen h-screen rounded-none border-none' : ''}`}
          >
            
            {/* Native HTML5 video element */}
            <video
              ref={videoRef}
              src={playbackUrl}
              onClick={() => handlePlayPause()}
              className="w-full h-full object-contain"
              playsInline
              autoPlay
            />

            {/* Clickable Big Play indicator overlay */}
            {!isPlaying && (
              <div 
                onClick={() => handlePlayPause()}
                className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[2px] transition-all duration-300 cursor-pointer"
              >
                <div className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center shadow-2xl scale-100 hover:scale-110 active:scale-95 transition-all">
                  <Play className="w-6 h-6 translate-x-0.5 text-black fill-black" />
                </div>
              </div>
            )}

            {/* Premium Overlay Control Bar */}
            <div 
              className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-4 flex flex-col gap-3 transition-opacity duration-300 z-50 ${showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
              onClick={(e) => e.stopPropagation()}
            >
              
              {/* Dynamic Seek Slider Bar */}
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono text-white/80 font-semibold shrink-0">
                  {formatTime(currentTime)}
                </span>
                
                <input 
                  type="range"
                  min="0"
                  max={duration || 100}
                  step="0.1"
                  value={currentTime}
                  onChange={handleSeek}
                  className="flex-1 accent-white h-1 bg-white/20 hover:h-1.5 rounded-lg appearance-none outline-none transition-all cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #FFFFFF 0%, #FFFFFF ${(currentTime / (duration || 100)) * 100}%, rgba(255, 255, 255, 0.2) ${(currentTime / (duration || 100)) * 100}%, rgba(255, 255, 255, 0.2) 100%)`
                  }}
                />

                <span className="text-[9px] font-mono text-white/80 font-semibold shrink-0">
                  {formatTime(duration)}
                </span>
              </div>

              {/* Lower Control Actions Button bar */}
              <div className="flex items-center justify-between text-white select-none">
                
                <div className="flex items-center gap-3">
                  {/* Play & Pause */}
                  <button
                    onClick={handlePlayPause}
                    className="p-1 h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-all cursor-pointer"
                    aria-label={isPlaying ? "Pause video" : "Play video"}
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 text-white fill-white" />
                    ) : (
                      <Play className="w-4 h-4 text-white fill-white" />
                    )}
                  </button>

                  {/* Restart */}
                  <button
                    onClick={handleRestart}
                    className="p-1 h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-all cursor-pointer text-white/80"
                    title="Restart standard stream"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  {/* Volume Toggle */}
                  <button
                    onClick={handleToggleMute}
                    className="p-1 h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-all cursor-pointer"
                    aria-label={isMuted ? "Unmute sound" : "Mute sound"}
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4 text-rose-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-white" />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  {/* Browser Native monitor toggle descriptor */}
                  <span className="text-[8px] font-mono uppercase tracking-widest text-slate-400 font-bold px-1 hidden md:inline">
                    Online Stream HD
                  </span>
                  
                  {/* Fullscreen controller */}
                  <button
                    onClick={handleToggleFullscreen}
                    className="p-1 h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-all cursor-pointer"
                    aria-label="Toggle Fullscreen"
                  >
                    {isFullscreen ? (
                      <Minimize className="w-4 h-4 text-white" />
                    ) : (
                      <Maximize className="w-4 h-4 text-white" />
                    )}
                  </button>
                </div>

              </div>

            </div>

          </div>

          {/* Active video info below player */}
          <div className="bg-app-card rounded-[28px] p-6 shadow-luxury border border-app-border space-y-3 text-left">
            <h2 className="text-base font-black text-app-text tracking-tight">
              {activeVideo.title}
            </h2>
            <p className="text-xs text-app-text-secondary leading-relaxed font-medium">
              {activeVideo.description}
            </p>
            
            <div className="flex gap-4 pt-3.5 border-t border-app-border text-[10px] text-app-text-secondary font-bold uppercase tracking-wider">
              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-app-text-secondary" />
                <span>Uploaded: {activeVideo.uploadDate}</span>
              </div>
              <div>
                <span>Standard Format: MP4 / AAC</span>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
