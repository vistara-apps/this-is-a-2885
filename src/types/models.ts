/**
 * RemixFlow Data Models
 * 
 * This file contains all the TypeScript interfaces for the data models
 * used in the RemixFlow application, as specified in the PRD.
 */

/**
 * User entity representing a registered user of the application
 */
export interface User {
  userId: string;
  username: string;
  email: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
  paymentInfo?: PaymentInfo;
  projects?: Project[];
}

/**
 * Payment information for a user
 */
export interface PaymentInfo {
  stripeCustomerId?: string;
  walletAddress?: string;
  payoutMethod?: 'stripe' | 'crypto' | 'paypal';
  payoutDetails?: Record<string, any>;
}

/**
 * Project entity representing a remix project
 */
export interface Project {
  projectId: string;
  userId: string;
  projectName: string;
  description?: string;
  bpm: number;
  key?: string;
  createdAt: string;
  updatedAt: string;
  isPublic: boolean;
  coverArt?: string;
  tracks: Track[];
  samples: Sample[];
  exportedVersions?: ExportedVersion[];
}

/**
 * Track entity representing a single track in a project
 */
export interface Track {
  trackId: string;
  projectId: string;
  name: string;
  type: 'audio' | 'midi';
  color?: string;
  isMuted: boolean;
  isSolo: boolean;
  volume: number;
  pan: number;
  clips: AudioClip[];
}

/**
 * AudioClip entity representing a segment of audio on a track
 */
export interface AudioClip {
  clipId: string;
  trackId: string;
  sampleId?: string;
  name: string;
  startTime: number; // in seconds
  duration: number; // in seconds
  offset: number; // start offset within the sample
  gain: number;
  fadeIn?: number;
  fadeOut?: number;
  loopEnabled: boolean;
  loopStart?: number;
  loopEnd?: number;
  effects?: AudioEffect[];
}

/**
 * AudioEffect entity representing an effect applied to an audio clip
 */
export interface AudioEffect {
  effectId: string;
  clipId: string;
  type: 'eq' | 'reverb' | 'delay' | 'compressor' | 'distortion';
  name: string;
  isEnabled: boolean;
  parameters: Record<string, number>;
}

/**
 * Sample entity representing an audio sample that can be used in projects
 */
export interface Sample {
  sampleId: string;
  name: string;
  originalArtist: string;
  licenseType: 'royalty-free' | 'creative-commons' | 'premium' | 'personal';
  licenseDetails?: string;
  filePath: string;
  previewUrl: string;
  duration: number;
  bpm?: number;
  key?: string;
  genre?: string;
  mood?: string;
  tags?: string[];
  waveformData?: number[]; // Normalized amplitude data for waveform visualization
  isOwned: boolean;
  price?: number;
}

/**
 * ExportedVersion entity representing an exported version of a project
 */
export interface ExportedVersion {
  versionId: string;
  projectId: string;
  name: string;
  format: 'mp3' | 'wav' | 'ogg';
  quality: 'low' | 'medium' | 'high';
  duration: number;
  fileSize: number;
  downloadUrl: string;
  createdAt: string;
  isPublished: boolean;
  publishPlatforms?: PublishPlatform[];
}

/**
 * PublishPlatform entity representing a platform where a remix is published
 */
export interface PublishPlatform {
  platformId: string;
  versionId: string;
  name: 'audius' | 'soundcloud' | 'youtube' | 'spotify' | 'other';
  url: string;
  publishedAt: string;
  stats?: PlatformStats;
}

/**
 * PlatformStats entity representing statistics for a published remix
 */
export interface PlatformStats {
  plays: number;
  likes: number;
  comments: number;
  shares: number;
  revenue?: number;
  lastUpdated: string;
}

/**
 * RevenueStream entity representing a source of revenue for a user
 */
export interface RevenueStream {
  streamId: string;
  userId: string;
  name: string;
  platform: string;
  description?: string;
  status: 'active' | 'pending' | 'inactive';
  totalRevenue: number;
  lastPayoutDate?: string;
  lastPayoutAmount?: number;
}

/**
 * Transaction entity representing a financial transaction
 */
export interface Transaction {
  transactionId: string;
  userId: string;
  type: 'payout' | 'purchase' | 'subscription' | 'tip';
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
  description?: string;
  metadata?: Record<string, any>;
}

/**
 * Notification entity representing a user notification
 */
export interface Notification {
  notificationId: string;
  userId: string;
  type: 'system' | 'payment' | 'social' | 'project';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
  metadata?: Record<string, any>;
}

