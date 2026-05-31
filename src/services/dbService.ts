/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Video } from '../types';

const USERS_KEY = 'gandonals_users';
const VIDEOS_KEY = 'gandonals_videos';

const DEFAULT_USERS: User[] = [];
const DEFAULT_VIDEOS: Video[] = [];

// Private Document / Support Storage simulated sandbox database setup
const DB_NAME = 'GandonalsPrivateAppStorage';
const DB_VERSION = 1;
const STORE_NAME = 'private_videos_payloads';

function getIDBConnection(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Saves binary payload (actual video file) inside the application private storage directory.
 * Gandonals is the exclusive owner and accessor of this sandboxed db store.
 */
export async function savePrivateVideoFile(id: string, fileOrBlob: Blob): Promise<void> {
  const db = await getIDBConnection();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(fileOrBlob, id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

/**
 * Loads binary payload from application private storage.
 */
export async function getPrivateVideoFile(id: string): Promise<Blob | null> {
  try {
    const db = await getIDBConnection();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.error('Failure inside private app storage directory transaction', err);
    return null;
  }
}

/**
 * Deletes media payload from the application private database directory instantly.
 */
export async function deletePrivateVideoFile(id: string): Promise<void> {
  try {
    const db = await getIDBConnection();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.error('Failure removing byte block from private storage directory', err);
  }
}

export function getUsers(): User[] {
  try {
    const data = localStorage.getItem(USERS_KEY);
    if (!data) {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error loading users', e);
    return DEFAULT_USERS;
  }
}

export function saveUsers(users: User[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (e) {
    console.error('Error saving users', e);
  }
}

export function getVideos(): Video[] {
  try {
    const data = localStorage.getItem(VIDEOS_KEY);
    if (!data) {
      localStorage.setItem(VIDEOS_KEY, JSON.stringify(DEFAULT_VIDEOS));
      return DEFAULT_VIDEOS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error loading videos', e);
    return DEFAULT_VIDEOS;
  }
}

export function saveVideos(videos: Video[]): void {
  try {
    localStorage.setItem(VIDEOS_KEY, JSON.stringify(videos));
  } catch (e) {
    console.error('Error saving videos', e);
  }
}

export function formatBytes(bytes: number, decimals: number = 1): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

