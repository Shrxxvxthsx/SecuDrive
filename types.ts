
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export enum PermissionLevel {
  OWNER = 'OWNER',
  EDITOR = 'EDITOR',
  VIEWER = 'VIEWER'
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  avatar: string;
}

export interface FileMetadata {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
  ownerId: string;
  ownerName: string;
  isPublic: boolean;
  sharedWith: SharedPermission[];
  tags?: string[];
}

export interface SharedPermission {
  userId: string;
  userEmail: string;
  level: PermissionLevel;
}

export interface ActivityLog {
  id: string;
  userId: string;
  username: string;
  action: 'UPLOAD' | 'DOWNLOAD' | 'DELETE' | 'SHARE' | 'LOGIN';
  targetId: string;
  targetName: string;
  timestamp: string;
  details?: string;
}

export interface StorageStats {
  totalUsed: number;
  fileCount: number;
  userCount: number;
  activityCount: number;
}
