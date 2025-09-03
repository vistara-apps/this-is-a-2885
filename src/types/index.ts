/**
 * Types index file
 * 
 * This file exports all types used in the RemixFlow application
 */

export * from './models';

// API Response Types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: 'success' | 'error';
}

// UI State Types
export interface PaginationState {
  page: number;
  limit: number;
  total: number;
}

export interface FilterState {
  search?: string;
  genre?: string;
  mood?: string;
  bpm?: [number, number];
  key?: string;
  licenseType?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

// Audio Processing Types
export interface AudioProcessingOptions {
  fadeIn?: number;
  fadeOut?: number;
  normalize?: boolean;
  gain?: number;
  loop?: boolean;
  loopStart?: number;
  loopEnd?: number;
}

export interface WaveformOptions {
  width: number;
  height: number;
  barWidth: number;
  barGap: number;
  barColor: string;
  backgroundColor: string;
  cursorColor: string;
  progressColor: string;
  selectionColor: string;
  zoom: number;
}

// Auth Types
export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

export interface User {
  id: string;
  email: string;
  username: string;
  avatarUrl?: string;
}

// Project Context Types
export interface ProjectState {
  currentProject: Project | null;
  projects: Project[];
  samples: Sample[];
  timeline: AudioClip[];
  isPlaying: boolean;
  currentTime: number;
  selectedSample: Sample | null;
  isLoading: boolean;
  error: string | null;
}

// Import all model types
import {
  User,
  PaymentInfo,
  Project,
  Track,
  AudioClip,
  AudioEffect,
  Sample,
  ExportedVersion,
  PublishPlatform,
  PlatformStats,
  RevenueStream,
  Transaction,
  Notification
} from './models';

// Re-export for convenience
export type {
  User,
  PaymentInfo,
  Project,
  Track,
  AudioClip,
  AudioEffect,
  Sample,
  ExportedVersion,
  PublishPlatform,
  PlatformStats,
  RevenueStream,
  Transaction,
  Notification
};

