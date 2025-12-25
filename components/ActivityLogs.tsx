
import React from 'react';
import { storageService } from '../services/storageService';

const ActivityLogs: React.FC = () => {
  const logs = storageService.getAllLogs();

  const getActionStyles = (action: string) => {
    switch(action) {
      case 'UPLOAD': return 'bg-indigo-100 text-indigo-700';
      case 'DELETE': return 'bg-rose-100 text-rose-700';
      case 'SHARE': return 'bg-amber-100 text-amber-700';
      case 'LOGIN': return 'bg-emerald-100 text-emerald-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-bold text-slate-800">System Audit Trail</h3>
          <p className="text-xs text-slate-500 uppercase font-black tracking-widest mt-1">Real-time security logs</p>
        </div>
        <div className="divide-y divide-slate-50">
          {logs.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <i className="fa-solid fa-list-check text-4xl mb-4"></i>
              <p>No activity recorded yet</p>
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="p-6 flex items-center gap-6 hover:bg-slate-50 transition-colors">
                <div className="w-12 text-slate-400 font-mono text-xs">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-black tracking-widest ${getActionStyles(log.action)}`}>
                      {log.action}
                    </span>
                    <p className="text-sm font-semibold text-slate-700">
                      {log.username} <span className="font-normal text-slate-500">performed action on</span> {log.targetName}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-slate-400 italic">
                  ID: {log.id}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityLogs;
