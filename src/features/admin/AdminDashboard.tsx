/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Film, 
  Plus, 
  Edit, 
  Trash2, 
  LogOut, 
  Calendar, 
  Layers, 
  FileText, 
  Search, 
  X, 
  Check, 
  MonitorPlay,
  Play
} from 'lucide-react';
import { User, Video } from '../../types';
import { 
  getUsers, 
  saveUsers, 
  getVideos, 
  saveVideos, 
  savePrivateVideoFile, 
  getPrivateVideoFile, 
  deletePrivateVideoFile 
} from '../../services/dbService';

interface AdminDashboardProps {
  onLogout: () => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

type AdminTab = 'overview' | 'users' | 'videos';

export default function AdminDashboard({ onLogout, onShowToast }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [users, setUsers] = useState<User[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Modals / Dialog States
  const [userModal, setUserModal] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    userId?: string;
    fullName: string;
    username: string;
    password?: string;
  }>({
    isOpen: false,
    mode: 'create',
    fullName: '',
    username: '',
    password: ''
  });

  const [videoModal, setVideoModal] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    videoId?: string;
    title: string;
    description: string;
    url: string;
  }>({
    isOpen: false,
    mode: 'create',
    title: '',
    description: '',
    url: ''
  });

  // Video Preview Modal
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);
  const [resolvedPreviewUrl, setResolvedPreviewUrl] = useState<string | null>(null);

  // Resolving support directory video file payloads privately
  useEffect(() => {
    if (!previewVideoUrl) {
      setResolvedPreviewUrl(null);
      return;
    }
    
    let isMounted = true;
    let localBlobUrl = '';
    
    async function resolvePreview() {
      if (previewVideoUrl.startsWith('private://support_dir/')) {
        const id = previewVideoUrl.replace('private://support_dir/', '');
        const blob = await getPrivateVideoFile(id);
        if (blob && isMounted) {
          localBlobUrl = URL.createObjectURL(blob);
          setResolvedPreviewUrl(localBlobUrl);
        } else if (isMounted) {
          onShowToast('Could not load private file from support storage directory.', 'error');
          setPreviewVideoUrl(null);
        }
      } else {
        if (isMounted) {
          setResolvedPreviewUrl(previewVideoUrl);
        }
      }
    }
    
    resolvePreview();
    
    return () => {
      isMounted = false;
      if (localBlobUrl) {
        URL.revokeObjectURL(localBlobUrl);
      }
    };
  }, [previewVideoUrl]);

  // New non-blocking custom confirmation dialog
  const [deleteDialog, setDeleteDialog] = useState<{
    isOpen: boolean;
    type: 'user' | 'video';
    id: string;
    title: string;
  }>({
    isOpen: false,
    type: 'user',
    id: '',
    title: ''
  });

  // Load state from db on mount
  useEffect(() => {
    setUsers(getUsers());
    setVideos(getVideos());
  }, []);

  // Save updates helper
  const updateUsersList = (newUsers: User[]) => {
    setUsers(newUsers);
    saveUsers(newUsers);
  };

  const updateVideosList = (newVideos: Video[]) => {
    setVideos(newVideos);
    saveVideos(newVideos);
  };

  // ----- USER OPERATIONS -----

  const handleOpenCreateUser = () => {
    setUserModal({
      isOpen: true,
      mode: 'create',
      fullName: '',
      username: '',
      password: ''
    });
  };

  const handleOpenEditUser = (user: User) => {
    setUserModal({
      isOpen: true,
      mode: 'edit',
      userId: user.id,
      fullName: user.fullName,
      username: user.username,
      password: user.password || ''
    });
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    const { mode, userId, fullName, username, password } = userModal;

    if (!fullName.trim() || !username.trim() || !password?.trim()) {
      onShowToast('Please fill in all user credentials.', 'error');
      return;
    }

    const normUsername = username.trim().toLowerCase();

    // Prevent duplicate username
    const usernameExists = users.some(
      u => u.username.toLowerCase() === normUsername && u.id !== userId
    );
    if (usernameExists || normUsername === 'baf') {
      onShowToast('Username is already taken.', 'error');
      return;
    }

    if (mode === 'create') {
      const newUser: User = {
        id: `user_${Date.now()}`,
        fullName: fullName.trim(),
        username: username.trim(),
        password: password,
        role: 'user',
        createdAt: new Date().toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        })
      };
      updateUsersList([...users, newUser]);
      onShowToast(`User "${fullName}" created successfully.`, 'success');
    } else {
      const updated = users.map(u => {
        if (u.id === userId) {
          return {
            ...u,
            fullName: fullName.trim(),
            username: username.trim(),
            password: password
          };
        }
        return u;
      });
      updateUsersList(updated);
      onShowToast(`User changed successfully.`, 'success');
    }

    setUserModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleDeleteUser = (id: string, name: string) => {
    setDeleteDialog({
      isOpen: true,
      type: 'user',
      id,
      title: name
    });
  };

  // ----- VIDEO OPERATIONS -----

  const handleOpenCreateVideo = () => {
    setVideoModal({
      isOpen: true,
      mode: 'create',
      title: '',
      description: '',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
    });
  };

  const handleOpenEditVideo = (video: Video) => {
    setVideoModal({
      isOpen: true,
      mode: 'edit',
      videoId: video.id,
      title: video.title,
      description: video.description,
      url: video.url
    });
  };

  const handleSaveVideo = (e: React.FormEvent) => {
    e.preventDefault();
    const { mode, videoId, title, description, url } = videoModal;

    if (!title.trim() || !description.trim() || !url.trim()) {
      onShowToast('Please complete video details.', 'error');
      return;
    }

    if (mode === 'create') {
      const newVideo: Video = {
        id: `vid_${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        url: url.trim(),
        uploadDate: new Date().toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        }),
        size: '12.8 MB',
        duration: '02:30'
      };
      updateVideosList([newVideo, ...videos]);
      onShowToast(`Video "${title}" uploaded.`, 'success');
    } else {
      const updated = videos.map(v => {
        if (v.id === videoId) {
          return {
            ...v,
            title: title.trim(),
            description: description.trim(),
            url: url.trim()
          };
        }
        return v;
      });
      updateVideosList(updated);
      onShowToast(`Video details modified.`, 'success');
    }

    setVideoModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleDeleteVideo = (id: string, title: string) => {
    setDeleteDialog({
      isOpen: true,
      type: 'video',
      id,
      title
    });
  };

  const executeDelete = () => {
    const { type, id, title } = deleteDialog;
    if (type === 'user') {
      const filtered = users.filter(u => u.id !== id);
      updateUsersList(filtered);
      onShowToast(`User "${title}" has been deleted permanently.`, 'success');
    } else {
      const filtered = videos.filter(v => v.id !== id);
      updateVideosList(filtered);
      // Evict bytes from application documents/support storage directory
      deletePrivateVideoFile(id);
      onShowToast(`Video "${title}" has been removed permanently.`, 'success');
    }
    setDeleteDialog(prev => ({ ...prev, isOpen: false }));
  };

  // Handle mock local simulated drag-upload
  const handleLocalVideoUploadSimulate = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const id = `vid_${Date.now()}`;
    onShowToast(`Saving to application private storage...`, 'info');

    try {
      await savePrivateVideoFile(id, file);
      const sizeReadable = (file.size / (1024 * 1024)).toFixed(1) + ' MB';

      const newVideo: Video = {
        id,
        title: file.name.replace(/\.[^/.]+$/, ""), // strip extension
        description: 'Private file stream payload, stored inside application documents & support directory.',
        url: `private://support_dir/${id}`,
        uploadDate: new Date().toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        }),
        size: sizeReadable,
        duration: '01:15'
      };

      updateVideosList([newVideo, ...videos]);
      onShowToast(`File "${file.name}" saved in Gandonals private app storage directory.`, 'success');
    } catch (err) {
      console.error(err);
      onShowToast('Crashed copy operation to private app storage.', 'error');
    }
  };

  // Filtered lists
  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredVideos = videos.filter(v => 
    v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-6 bg-app-bg text-app-text hide-scrollbar select-none animate-fade-in">
      
      {/* Top Header Row with Minimalist Identity */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[10px] uppercase tracking-[0.25em] font-extrabold text-app-text-secondary block leading-none">
            Secure Portal
          </span>
          <h1 className="text-2xl font-black tracking-tight text-app-text">
            Admin Suite
          </h1>
        </div>
        <button 
          onClick={onLogout}
          className="p-2.5 rounded-full bg-app-card border border-app-border hover:bg-rose-500 hover:text-white transition-all cursor-pointer shadow-sm text-app-text"
          title="Sign Out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs list matching precise instructions */}
      <div className="flex bg-app-card/65 p-1 rounded-2xl border border-app-border">
        <button
          onClick={() => { setActiveTab('overview'); setSearchQuery(''); }}
          className={`flex-1 py-2.5 text-xs font-bold tracking-tight rounded-xl transition-all cursor-pointer ${activeTab === 'overview' ? 'bg-accent text-accent-text shadow' : 'text-app-text-secondary hover:text-app-text'}`}
        >
          Overview
        </button>
        <button
          onClick={() => { setActiveTab('users'); setSearchQuery(''); }}
          className={`flex-1 py-2.5 text-xs font-bold tracking-tight rounded-xl transition-all cursor-pointer ${activeTab === 'users' ? 'bg-accent text-accent-text shadow' : 'text-app-text-secondary hover:text-app-text'}`}
        >
          Users
        </button>
        <button
          onClick={() => { setActiveTab('videos'); setSearchQuery(''); }}
          className={`flex-1 py-2.5 text-xs font-bold tracking-tight rounded-xl transition-all cursor-pointer ${activeTab === 'videos' ? 'bg-accent text-accent-text shadow' : 'text-app-text-secondary hover:text-app-text'}`}
        >
          Videos
        </button>
      </div>

      {/* SEARCH BAR (For Users and Videos tab only) */}
      {activeTab !== 'overview' && (
        <div className="relative">
          <input
            type="text"
            placeholder={activeTab === 'users' ? "Search users by name..." : "Search videos by title..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs font-semibold text-app-text bg-app-card border border-app-border rounded-2xl pl-10 pr-4 py-3.5 outline-none transition-all focus:border-accent/40 shadow-luxury placeholder:text-app-text-secondary/50"
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-app-text-secondary/60">
            <Search className="w-4 h-4" />
          </div>
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-app-text-secondary hover:text-app-text"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* OVERVIEW CONTENT VIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick Bento Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            
            {/* Stat: Users */}
            <div className="bg-app-card rounded-[24px] p-5 shadow-luxury border border-app-border flex flex-col justify-between h-[120px]">
              <div className="w-8 h-8 rounded-xl bg-app-input flex items-center justify-center text-app-text">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-app-text-secondary font-bold uppercase tracking-wider block">Total Users</span>
                <span className="text-2xl font-black text-app-text tracking-tight">{users.length}</span>
              </div>
            </div>

            {/* Stat: Videos */}
            <div className="bg-app-card rounded-[24px] p-5 shadow-luxury border border-app-border flex flex-col justify-between h-[120px]">
              <div className="w-8 h-8 rounded-xl bg-app-input flex items-center justify-center text-app-text">
                <Film className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-app-text-secondary font-bold uppercase tracking-wider block">Total Videos</span>
                <span className="text-2xl font-black text-app-text tracking-tight">{videos.length}</span>
              </div>
            </div>

          </div>

          {/* Shortcut actions panel */}
          <div className="bg-app-card rounded-[28px] p-6 shadow-luxury border border-app-border space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-app-text">
              Quick Controls
            </h3>
            <div className="flex flex-col gap-2.5">
              <button 
                onClick={handleOpenCreateUser}
                className="w-full flex items-center justify-between text-left p-3.5 bg-app-input border border-app-border text-app-text hover:bg-accent hover:text-accent-text rounded-2xl transition-all cursor-pointer font-bold text-xs"
              >
                <span className="tracking-tight">Register New User Account</span>
                <Plus className="w-4 h-4" />
              </button>
              <button 
                onClick={handleOpenCreateVideo}
                className="w-full flex items-center justify-between text-left p-3.5 bg-app-input border border-app-border text-app-text hover:bg-accent hover:text-accent-text rounded-2xl transition-all cursor-pointer font-bold text-xs"
              >
                <span className="tracking-tight font-black">Publish Public Media Track</span>
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Logs Summary */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-app-text-secondary" />
                <span className="text-[10px] uppercase font-bold tracking-wider text-app-text-secondary">Recent Catalog items</span>
              </div>
              <button 
                onClick={() => setActiveTab('videos')}
                className="text-[10px] font-bold text-app-text hover:underline"
              >
                See All
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {videos.slice(0, 3).map(video => (
                <div 
                  key={video.id}
                  className="bg-app-card rounded-2xl p-3.5 flex items-center justify-between border border-app-border shadow-luxury"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-app-input flex items-center justify-center shrink-0">
                      <Play className="w-4 h-4 text-app-text-secondary fill-app-text-secondary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-app-text truncate tracking-tight">{video.title}</p>
                      <p className="text-[9px] font-mono font-bold text-app-text-secondary mt-0.5">{video.uploadDate} &bull; {video.size || 'N/A'}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setPreviewVideoUrl(video.url)}
                    className="p-1.5 rounded-full hover:bg-app-input text-app-text"
                    title="Quick Preview"
                  >
                    <MonitorPlay className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {videos.length === 0 && (
                <div className="text-center py-6 bg-app-card/40 rounded-2xl border border-dashed border-app-border">
                  <p className="text-xs font-semibold text-app-text-secondary">No media uploaded yet.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* USERS LIST TABLE/CARDS VIEW */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-app-text-secondary">
              Showing {filteredUsers.length} Users
            </span>
            <button
              onClick={handleOpenCreateUser}
              className="flex items-center gap-1 px-3 py-1.5 bg-accent hover:opacity-95 text-accent-text text-[10px] font-bold uppercase tracking-widest rounded-full transition-all active:scale-95 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add User</span>
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {filteredUsers.map(u => (
              <div 
                key={u.id}
                className="bg-app-card rounded-2xl p-4 shadow-luxury border border-app-border flex items-center justify-between"
              >
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-app-text tracking-tight">{u.fullName}</h4>
                  <p className="text-[10px] font-mono text-app-text-secondary font-semibold">
                    @{u.username} &bull; Pin: {u.password || '••••'}
                  </p>
                  <p className="text-[9px] text-app-text-secondary/80 font-medium">Joined {u.createdAt}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button 
                    onClick={() => handleOpenEditUser(u)}
                    className="p-2 rounded-full hover:bg-app-input text-amber-500 transition-colors"
                    title="Edit user details"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => handleDeleteUser(u.id, u.fullName)}
                    className="p-2 rounded-full hover:bg-app-input text-rose-500 transition-colors"
                    title="Delete user account"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {filteredUsers.length === 0 && (
              <div className="text-center py-10 bg-app-card rounded-3xl border border-dashed border-app-border">
                <Users className="w-8 h-8 mx-auto text-app-text-secondary/50 mb-2" />
                <p className="text-xs font-semibold text-app-text-secondary">No matching user accounts.</p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* VIDEOS LIST OR SIMULATED UPLOAD PANEL */}
      {activeTab === 'videos' && (
        <div className="space-y-4">
          
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-app-text-secondary">
              Showing {filteredVideos.length} Streams
            </span>
            <div className="flex items-center gap-2">
              <label 
                className="flex items-center gap-1 px-3 py-1.5 bg-app-card hover:bg-app-input border border-app-border text-app-text text-[10px] font-bold uppercase tracking-widest rounded-full transition-all active:scale-95 cursor-pointer shadow-sm"
                title="Simulate choosing mp4 file"
              >
                <span>Upload file</span>
                <input 
                  type="file" 
                  accept="video/*" 
                  onChange={handleLocalVideoUploadSimulate} 
                  className="hidden" 
                />
              </label>
              <button
                onClick={handleOpenCreateVideo}
                className="flex items-center gap-1 px-3 py-1.5 bg-accent hover:opacity-95 text-accent-text text-[10px] font-bold uppercase tracking-widest rounded-full transition-all active:scale-95 cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom URL</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {filteredVideos.map(v => (
              <div 
                key={v.id}
                className="bg-app-card rounded-2xl p-4 shadow-luxury border border-app-border space-y-3"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="space-y-1 min-w-0">
                    <h4 className="text-xs font-bold text-app-text tracking-tight truncate">{v.title}</h4>
                    <p className="text-[10px] text-app-text-secondary/90 font-medium leading-relaxed line-clamp-2">
                      {v.description}
                    </p>
                    <p className="text-[9px] font-mono font-bold text-app-text-secondary/70">
                      Up: {v.uploadDate} &bull; URL: <span className="opacity-70 truncate inline-block max-w-[140px] align-bottom">{v.url}</span>
                    </p>
                  </div>

                  <div className="flex gap-1 shrink-0">
                    <button 
                      onClick={() => handleOpenEditVideo(v)}
                      className="p-2 rounded-full hover:bg-app-input text-amber-500 transition-colors"
                      title="Edit video metadata"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => handleDeleteVideo(v.id, v.title)}
                      className="p-2 rounded-full hover:bg-app-input text-rose-500 transition-colors"
                      title="Delete video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Sub row media player preview toggle */}
                <div className="flex items-center justify-between pt-2 border-t border-app-border text-[10px] font-semibold text-app-text-secondary">
                  <span className="font-mono">Vol: 100% &bull; Std {v.duration || '00:15'}</span>
                  <button 
                    onClick={() => setPreviewVideoUrl(v.url)}
                    className="flex items-center gap-1.5 px-3 py-1 bg-app-input hover:bg-accent border border-app-border/40 hover:text-accent-text rounded-lg text-[9px] font-bold uppercase tracking-wider text-app-text transition-all cursor-pointer"
                  >
                    <Play className="w-3 h-3 text-inherit fill-current" />
                    <span>Instant Play</span>
                  </button>
                </div>
              </div>
            ))}
            {filteredVideos.length === 0 && (
              <div className="text-center py-10 bg-app-card rounded-[28px] border border-dashed border-app-border text-app-text-secondary">
                <Film className="w-8 h-8 mx-auto text-app-text-secondary/50 mb-2" />
                <p className="text-xs font-semibold text-app-text-secondary">No videos in catalogue currently.</p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ================= MODAL: USER CREATE/EDIT ================= */}
      {userModal.isOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6 animate-fade-in">
          <div className="w-full max-w-[320px] bg-app-card rounded-[28px] p-6 shadow-luxury border border-app-border flex flex-col gap-4 animate-scale-in text-app-text">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-app-text tracking-tight">
                {userModal.mode === 'create' ? 'Register New User' : 'Modify Account'}
              </h3>
              <button 
                onClick={() => setUserModal(prev => ({ ...prev, isOpen: false }))}
                className="p-1 h-6 w-6 rounded-full hover:bg-app-input flex items-center justify-center text-app-text-secondary hover:text-app-text transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-app-text-secondary mb-1 block">Full Name</label>
                <input 
                  type="text"
                  value={userModal.fullName}
                  onChange={(e) => setUserModal(prev => ({ ...prev, fullName: e.target.value }))}
                  placeholder="e.g. John Doe"
                  className="w-full text-xs font-semibold text-app-text bg-app-input border border-app-border rounded-xl px-3.5 py-2.5 outline-none focus:border-accent/40 transition-all"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-app-text-secondary mb-1 block">Username</label>
                <input 
                  type="text"
                  value={userModal.username}
                  onChange={(e) => setUserModal(prev => ({ ...prev, username: e.target.value }))}
                  placeholder="e.g. jdoe"
                  disabled={userModal.mode === 'edit'}
                  className="w-full text-xs font-semibold text-app-text bg-app-input border border-app-border rounded-xl px-3.5 py-2.5 outline-none focus:border-accent/40 transition-all disabled:opacity-60"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-app-text-secondary mb-1 block">Password PIN</label>
                <input 
                  type="text"
                  value={userModal.password}
                  onChange={(e) => setUserModal(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="e.g. pin123"
                  className="w-full text-xs font-semibold text-app-text bg-app-input border border-app-border rounded-xl px-3.5 py-2.5 outline-none focus:border-accent/40 transition-all"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-2 bg-accent hover:opacity-95 text-accent-text text-xs font-bold uppercase tracking-widest rounded-xl transition-all shadow-md cursor-pointer text-center"
              >
                Confirm Account
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: VIDEO CREATE/EDIT ================= */}
      {videoModal.isOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6 animate-fade-in">
          <div className="w-full max-w-[320px] bg-app-card rounded-[28px] p-6 shadow-luxury border border-app-border flex flex-col gap-4 animate-scale-in text-app-text">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-app-text tracking-tight">
                {videoModal.mode === 'create' ? 'Host New Video Source' : 'Modify Video Details'}
              </h3>
              <button 
                onClick={() => setVideoModal(prev => ({ ...prev, isOpen: false }))}
                className="p-1 h-6 w-6 rounded-full hover:bg-app-input flex items-center justify-center text-app-text-secondary hover:text-app-text transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveVideo} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-app-text-secondary mb-1 block">Track Title</label>
                <input 
                  type="text"
                  value={videoModal.title}
                  onChange={(e) => setVideoModal(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. Forest Sunset Clip"
                  className="w-full text-xs font-semibold text-app-text bg-app-input border border-app-border rounded-xl px-3.5 py-2.5 outline-none focus:border-accent/40 transition-all"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-app-text-secondary mb-1 block">Detailed Description</label>
                <textarea 
                  value={videoModal.description}
                  onChange={(e) => setVideoModal(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Sparsely explore wilderness theme..."
                  rows={2}
                  className="w-full text-xs font-semibold text-app-text bg-app-input border border-app-border rounded-xl px-3.5 py-2.5 outline-none focus:border-accent/40 transition-all resize-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-app-text-secondary mb-1 block">Direct Stream URL (.mp4)</label>
                <input 
                  type="url"
                  value={videoModal.url}
                  onChange={(e) => setVideoModal(prev => ({ ...prev, url: e.target.value }))}
                  placeholder="https://example.com/stream.mp4"
                  className="w-full text-xs font-semibold text-app-text bg-app-input border border-app-border rounded-xl px-3.5 py-2.5 outline-none focus:border-accent/40 transition-all"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-2 bg-accent hover:opacity-95 text-accent-text text-xs font-bold uppercase tracking-widest rounded-xl transition-all shadow-md cursor-pointer text-center"
              >
                Publish Track
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: INSTANT QUICK PREVIEW ================= */}
      {previewVideoUrl && (
        <div className="absolute inset-0 bg-black/95 z-[200] flex flex-col justify-center animate-fade-in p-4 text-app-text">
          <div className="absolute top-6 right-6 flex items-center justify-between text-white w-full px-6">
            <span className="text-xs font-mono text-slate-400">Stream Live Preview</span>
            <button 
              onClick={() => setPreviewVideoUrl(null)}
              className="p-1 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 transition-all flex items-center justify-center cursor-pointer text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="w-full rounded-2xl overflow-hidden shadow-2xl bg-black border border-white/5 my-auto min-h-[180px] flex items-center justify-center">
            {resolvedPreviewUrl ? (
              <video 
                src={resolvedPreviewUrl} 
                className="w-full max-h-[400px]" 
                controls 
                autoPlay 
                playsInline
              />
            ) : (
              <div className="text-center p-8 space-y-2">
                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto"></div>
                <p className="text-[10px] text-zinc-500 font-mono tracking-tight uppercase">Decrypting sandbox support storage track...</p>
              </div>
            )}
          </div>
          
          <p className="text-[10px] text-zinc-500 text-center font-mono mt-4">
            Direct file stream testing environment
          </p>
        </div>
      )}

      {/* ================= MODAL: CUSTOM CONFIRM DELETE ================= */}
      {deleteDialog.isOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[250] flex items-center justify-center p-6 animate-fade-in">
          <div className="w-full max-w-[300px] bg-app-card rounded-[28px] p-6 shadow-luxury border border-app-border flex flex-col gap-5 text-center animate-scale-in text-app-text">
            <div className="w-12 h-12 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center mx-auto shrink-0">
              <Trash2 className="w-5 h-5" />
            </div>
            
            <div className="space-y-1.5">
              <h3 className="text-sm font-black text-app-text tracking-tight">
                Confirm Permanent Delete
              </h3>
              <p className="text-[11px] text-app-text-secondary font-medium leading-normal px-2">
                Are you sure you want to delete <span className="font-extrabold text-app-text">"{deleteDialog.title}"</span>? This action is irreversible.
              </p>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteDialog(prev => ({ ...prev, isOpen: false }))}
                className="flex-1 py-3 bg-app-input border border-app-border hover:bg-app-card text-app-text text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDelete}
                className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-sm cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
