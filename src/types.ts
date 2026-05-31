/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  fullName: string;
  username: string;
  password?: string; // Stored plaintext for local mock login ease
  role: UserRole;
  createdAt: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  url: string; // Video streaming url or fully qualified ObjectURL blob
  uploadDate: string;
  size?: string;
  duration?: string;
}

export type ViewState = 'login' | 'admin_dashboard' | 'user_dashboard' | 'admin_users' | 'admin_videos';
