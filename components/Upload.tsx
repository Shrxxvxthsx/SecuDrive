
import React, { useState } from 'react';
import { storageService } from '../services/storageService';

const Upload: React.FC = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [lastUploaded, setLastUploaded] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      // Simulate network delay
      setTimeout(() => {
        try {
          storageService.uploadFile(file);
          setLastUploaded(file.name);
          setIsUploading(false);
        } catch (err: any) {
          alert(err.message);
          setIsUploading(false);
        }
      }, 1000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12">
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-12 text-center space-y-8">
        <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto text-4xl mb-6">
          <i className="fa-solid fa-cloud-arrow-up"></i>
        </div>

        <div className="space-y-2">
          <h3 className="text-3xl font-black text-slate-800">Ready to store?</h3>
          <p className="text-slate-500 text-lg">Securely upload any file to your private cloud storage.</p>
        </div>

        <div className="relative group">
          <input 
            type="file" 
            onChange={handleFileChange}
            className="hidden"
            id="file-upload"
            disabled={isUploading}
          />
          <label 
            htmlFor="file-upload"
            className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-3xl transition-all cursor-pointer ${
              isUploading ? 'border-indigo-300 bg-slate-50 cursor-wait' : 'border-slate-200 group-hover:border-indigo-400 group-hover:bg-indigo-50/30'
            }`}
          >
            {isUploading ? (
              <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-indigo-600 font-bold uppercase tracking-widest text-xs">Encrypting & Storing...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <p className="text-slate-700 font-bold text-lg">Click to select files</p>
                <p className="text-slate-400 text-sm">Max file size: 500MB</p>
              </div>
            )}
          </label>
        </div>

        {lastUploaded && !isUploading && (
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-center gap-3 animate-bounce">
            <i className="fa-solid fa-circle-check text-emerald-600"></i>
            <span className="text-emerald-800 font-medium">Successfully uploaded {lastUploaded}</span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-100">
           <div className="text-center">
              <i className="fa-solid fa-lock text-slate-400 mb-2"></i>
              <p className="text-xs font-bold text-slate-600 uppercase">AES-256</p>
           </div>
           <div className="text-center">
              <i className="fa-solid fa-bolt text-slate-400 mb-2"></i>
              <p className="text-xs font-bold text-slate-600 uppercase">Fast Sync</p>
           </div>
           <div className="text-center">
              <i className="fa-solid fa-infinity text-slate-400 mb-2"></i>
              <p className="text-xs font-bold text-slate-600 uppercase">Unlimited</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Upload;
