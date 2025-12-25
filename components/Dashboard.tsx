
import React, { useState, useEffect } from 'react';
import { FileMetadata, PermissionLevel, User } from '../types';
import { storageService } from '../services/storageService';

interface DashboardProps {
  currentUser: User;
}

const Dashboard: React.FC<DashboardProps> = ({ currentUser }) => {
  const [files, setFiles] = useState<FileMetadata[]>([]);
  const [sharingFileId, setSharingFileId] = useState<string | null>(null);
  const [shareEmail, setShareEmail] = useState('');
  const [shareLevel, setShareLevel] = useState<PermissionLevel>(PermissionLevel.VIEWER);

  useEffect(() => {
    refreshFiles();
  }, []);

  const refreshFiles = () => {
    setFiles(storageService.getFiles());
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this file?')) {
      storageService.deleteFile(id);
      refreshFiles();
    }
  };

  const handleShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sharingFileId) return;
    try {
      storageService.shareFile(sharingFileId, shareEmail, shareLevel);
      setSharingFileId(null);
      setShareEmail('');
      alert('File shared successfully!');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-2xl font-bold text-slate-800">Your Drive</h3>
          <p className="text-slate-500 text-sm">Manage and access your stored assets.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Owner</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Uploaded</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Size</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {files.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center gap-2 opacity-40">
                    <i className="fa-solid fa-box-open text-4xl"></i>
                    <p className="text-slate-600 font-medium">No files found</p>
                  </div>
                </td>
              </tr>
            ) : (
              files.map((file) => (
                <tr key={file.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                         <i className={`fa-solid ${file.type.includes('image') ? 'fa-image' : file.type.includes('pdf') ? 'fa-file-pdf' : 'fa-file'} text-lg`}></i>
                      </div>
                      <span className="font-medium text-slate-700">{file.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <img src={`https://picsum.photos/seed/${file.ownerId}/100`} className="w-6 h-6 rounded-full" />
                       <span className="text-sm text-slate-600">{file.ownerName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {new Date(file.uploadedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500 font-mono">
                    {formatSize(file.size)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => setSharingFileId(file.id)}
                        className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                        title="Share"
                      >
                        <i className="fa-solid fa-share-nodes"></i>
                      </button>
                      <button className="p-2 text-slate-400 hover:text-emerald-600 transition-colors" title="Download">
                        <i className="fa-solid fa-download"></i>
                      </button>
                      <button 
                        onClick={() => handleDelete(file.id)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                        title="Delete"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Share Modal */}
      {sharingFileId && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 space-y-6">
            <div className="flex justify-between items-center">
              <h4 className="text-xl font-bold text-slate-800">Share File</h4>
              <button onClick={() => setSharingFileId(null)} className="text-slate-400 hover:text-slate-600">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>

            <form onSubmit={handleShare} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">User Email</label>
                <input 
                  type="email" 
                  required
                  value={shareEmail}
                  onChange={(e) => setShareEmail(e.target.value)}
                  placeholder="collaborator@company.com"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Permission Level</label>
                <select 
                  value={shareLevel}
                  onChange={(e) => setShareLevel(e.target.value as PermissionLevel)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                >
                  <option value={PermissionLevel.VIEWER}>Viewer (Read-only)</option>
                  <option value={PermissionLevel.EDITOR}>Editor (Can edit/delete)</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200">
                Send Invitation
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
