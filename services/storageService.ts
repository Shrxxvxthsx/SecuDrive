
import { FileMetadata, ActivityLog, User, UserRole, PermissionLevel, SharedPermission } from '../types';

// Mock DB Persistence using LocalStorage
const STORAGE_KEY = 'secudrive_files';
const LOGS_KEY = 'secudrive_logs';
const USERS_KEY = 'secudrive_users';
const CURRENT_USER_KEY = 'secudrive_session';

class StorageService {
  private files: FileMetadata[] = [];
  private logs: ActivityLog[] = [];
  private users: User[] = [];
  private currentUser: User | null = null;

  constructor() {
    this.load();
  }

  private load() {
    const storedFiles = localStorage.getItem(STORAGE_KEY);
    const storedLogs = localStorage.getItem(LOGS_KEY);
    const storedUsers = localStorage.getItem(USERS_KEY);
    const storedSession = localStorage.getItem(CURRENT_USER_KEY);

    if (storedFiles) this.files = JSON.parse(storedFiles);
    if (storedLogs) this.logs = JSON.parse(storedLogs);
    if (storedUsers) {
      this.users = JSON.parse(storedUsers);
    } else {
      // Default Admin
      const admin: User = {
        id: 'u1',
        username: 'admin',
        email: 'admin@secudrive.io',
        role: UserRole.ADMIN,
        avatar: 'https://picsum.photos/seed/admin/200'
      };
      this.users = [admin];
      this.saveUsers();
    }
    
    if (storedSession) this.currentUser = JSON.parse(storedSession);
  }

  private save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.files));
    localStorage.setItem(LOGS_KEY, JSON.stringify(this.logs));
  }

  private saveUsers() {
    localStorage.setItem(USERS_KEY, JSON.stringify(this.users));
  }

  // Auth
  login(email: string): User | null {
    const user = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      this.currentUser = user;
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      this.logActivity(user.id, user.username, 'LOGIN', user.id, 'Session Start');
      return user;
    }
    return null;
  }

  register(username: string, email: string): User {
    const existing = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      throw new Error('User with this email already exists.');
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      email: email.toLowerCase(),
      role: UserRole.USER,
      avatar: `https://picsum.photos/seed/${email}/200`
    };

    this.users.push(newUser);
    this.saveUsers();
    
    // Automatically login after register
    this.currentUser = newUser;
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    this.logActivity(newUser.id, newUser.username, 'LOGIN', newUser.id, 'Account Created & Logged In');
    
    return newUser;
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem(CURRENT_USER_KEY);
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Files
  uploadFile(file: File): FileMetadata {
    if (!this.currentUser) throw new Error('Unauthorized');
    
    const newFile: FileMetadata = {
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
      uploadedAt: new Date().toISOString(),
      ownerId: this.currentUser.id,
      ownerName: this.currentUser.username,
      isPublic: false,
      sharedWith: []
    };

    this.files.unshift(newFile);
    this.save();
    this.logActivity(this.currentUser.id, this.currentUser.username, 'UPLOAD', newFile.id, newFile.name);
    return newFile;
  }

  getFiles(): FileMetadata[] {
    if (!this.currentUser) return [];
    if (this.currentUser.role === UserRole.ADMIN) return this.files;
    
    return this.files.filter(f => 
      f.ownerId === this.currentUser?.id || 
      f.sharedWith.some(s => s.userId === this.currentUser?.id)
    );
  }

  deleteFile(fileId: string) {
    if (!this.currentUser) return;
    const file = this.files.find(f => f.id === fileId);
    if (!file) return;

    // Check permissions
    if (file.ownerId !== this.currentUser.id && this.currentUser.role !== UserRole.ADMIN) {
      throw new Error('Access Denied');
    }

    this.files = this.files.filter(f => f.id !== fileId);
    this.save();
    this.logActivity(this.currentUser.id, this.currentUser.username, 'DELETE', fileId, file.name);
  }

  shareFile(fileId: string, email: string, level: PermissionLevel) {
    if (!this.currentUser) return;
    const file = this.files.find(f => f.id === fileId);
    const targetUser = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!file || !targetUser) throw new Error('File or User not found');
    if (file.ownerId !== this.currentUser.id) throw new Error('Not the owner');

    const existing = file.sharedWith.find(s => s.userId === targetUser.id);
    if (existing) {
      existing.level = level;
    } else {
      file.sharedWith.push({
        userId: targetUser.id,
        userEmail: targetUser.email,
        level
      });
    }

    this.save();
    this.logActivity(this.currentUser.id, this.currentUser.username, 'SHARE', fileId, `${file.name} with ${email}`);
  }

  // Logs & Analytics
  private logActivity(userId: string, username: string, action: any, targetId: string, targetName: string) {
    const log: ActivityLog = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      username,
      action,
      targetId,
      targetName,
      timestamp: new Date().toISOString()
    };
    this.logs.unshift(log);
    this.save();
  }

  getAllLogs(): ActivityLog[] {
    return this.logs;
  }

  getStats() {
    return {
      totalUsed: this.files.reduce((acc, f) => acc + f.size, 0),
      fileCount: this.files.length,
      userCount: this.users.length,
      activityCount: this.logs.length
    };
  }
}

export const storageService = new StorageService();
