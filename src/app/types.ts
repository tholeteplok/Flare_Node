// FLARE Node - App Type Definitions
// Sprint 0: Centralized types

import type { Timestamp } from 'firebase/firestore';

export type LanguageCode = 'en' | 'id';
export type ViewMode = 'teacher' | 'student';
export type QuestDifficulty = 'Easy' | 'Medium' | 'Hard';
export type QuestStatus = 'draft' | 'published';
export type SubmissionStatus = 'in-progress' | 'submitted' | 'graded';
export type SOSStatus = 'pending' | 'resolved';
export type UserRole = 'student' | 'guide';

// === USER & AUTH ===

export interface UserProfile {
  userId: string;
  displayName: string;
  userEmail: string;
  language: LanguageCode;
  characterType?: string;
  createdAt: string;
}

export interface UserStats {
  userId: string;
  displayName: string;
  photoURL?: string;
  currentPoints: number;
  currentRank: string;
  streakCount: number;
  evolutionStage: string;
  evolutionProgress: number;
  goldCoins: number;
  totalQuestsDone: number;
  perfectScores: number;
  updatedAt: string;
  role: UserRole;
  hasCompletedOnboarding: boolean;
  characterType?: string;
  characterColor?: string;
  lastLoginDate?: string;
}

// === QUEST ===

export type QuestObjectiveType =
  | 'checkbox'
  | 'multiple-choice'
  | 'true-false'
  | 'quiz'
  | 'project'
  | 'short-answer'
  | 'essay';

export interface QuestObjective {
  id?: string;
  title: string;
  description?: string;
  type?: QuestObjectiveType;
  options?: string[];
  correctOption?: number;
  correctAnswer?: boolean;
  score?: number;
  feedback?: string;
  criteria?: string[];
  submissionPrompt?: string;
}

export interface Quest {
  id: string;
  title: string;
  subject: string;
  difficulty: QuestDifficulty;
  xp: number;
  coins: number;
  deadline?: string;
  description: string;
  skills: string[];
  prerequisites: string[];
  estimatedTime: string;
  objectives: QuestObjective[];
  status?: QuestStatus;
  createdBy?: string;
  createdAt?: string | Timestamp;
  updatedAt?: string | Timestamp;
  guildId?: string;
  type?: string;
}

// === SUBMISSION ===

export interface Submission {
  id: string;
  questId: string;
  questTitle: string;
  userId: string;
  userDisplayName: string;
  userPhoto?: string;
  content?: string;
  status: SubmissionStatus;
  score?: number;
  feedback?: string;
  xpEarned?: number;
  coinsEarned?: number;
  submittedAt?: Timestamp;
  completedAt?: Timestamp;
  gradedAt?: Timestamp;
  gradedBy?: string;
  completedObjectives?: number[];
  userAnswers?: Record<number, unknown>;
}

export interface SubmissionProgress {
  id: string;
  questId: string;
  status: SubmissionStatus;
  completedObjectives?: number[];
  userAnswers?: Record<number, unknown>;
  updatedAt?: Timestamp;
}

// === CHAT ===

export interface HiveMessage {
  id: string;
  text: string;
  userId: string;
  userDisplayName: string;
  userPhoto?: string;
  createdAt?: Timestamp;
  isBackupRequest?: boolean;
  questId?: string;
}

// === SOS ===

export interface SOSSignal {
  id: string;
  userId: string;
  userDisplayName: string;
  userPhoto?: string;
  questId: string;
  questTitle: string;
  subject: string;
  message: string;
  status: SOSStatus;
  createdAt?: Timestamp;
  resolvedAt?: Timestamp;
  resolvedBy?: string;
}

// === CLASSROOM ===

export interface Classroom {
  id: string;
  title: string;
  description?: string;
  teacherId: string;
  inviteCode: string;
  createdAt?: Timestamp;
}

export interface ClassroomMember {
  id: string;
  userId: string;
  classId: string;
  userPhoto?: string;
  userDisplayName?: string;
  joinedAt?: Timestamp;
}

// === GUILD ===

export interface Guild {
  id: string;
  name: string;
  description?: string;
  leaderId: string;
  memberCount?: number;
  createdAt?: Timestamp;
}

// === PURCHASES / VAULT ===

export type VaultItemType = 'frame' | 'theme' | 'title' | 'skin';

export interface VaultItem {
  id: string;
  name: string;
  type: VaultItemType;
  price: number;
  emoji: string;
  description: string;
}

export interface Purchase {
  id: string;
  itemId: string;
  itemName: string;
  itemType: VaultItemType;
  emoji: string;
  purchasedAt?: Timestamp;
  isEquipped: boolean;
}

// === LEADERBOARD ===

export interface LeaderboardEntry {
  id: string;
  userId: string;
  displayName?: string;
  photoURL?: string;
  currentPoints: number;
  role?: UserRole;
}

// === XP FORMULA ===

export interface XPRewardResult {
  xpEarned: number;
  coinsEarned: number;
}

// === TOAST ===

export interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
}

// === FORGE ===

export interface ForgeState {
  title: string;
  subject: string;
  difficulty: QuestDifficulty;
  xp: number;
  coins: number;
  estimatedTime: string;
  description: string;
  skills: string[];
  prerequisites: string[];
  objectives: QuestObjective[];
  status?: QuestStatus;
  isAI?: boolean;
}

export interface AIModelResponse {
  model: string;
  contents: {
    parts: Array<{ text?: string; inlineData?: { data: string; mimeType: string } }>;
  };
}

// === RANK & EVOLUTION HELPERS ===

export interface Rank {
  id: string;
  label: string;
  color: string;
  threshold: number;
  emoji: string;
}

export interface EvolutionStage {
  id: string;
  label: string;
  emoji: string;
  minXP: number;
}

export interface Character {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

export interface MascotColor {
  name: string;
  value: string;
}
