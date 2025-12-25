
import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { analyzeSecurityHealth } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

const AdminPanel: React.FC = () => {
  const [stats, setStats] = useState(storageService.getStats());
  const [securityData, setSecurityData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    runSecurityScan();
  }, []);

  const runSecurityScan = async () => {
    setLoading(true);
    const files = storageService.getFiles();
    const logs = storageService.getAllLogs();
    const analysis = await analyzeSecurityHealth(files, logs);
    setSecurityData(analysis);
    setLoading(false);
  };

  const activityData = [
    { name: 'Uploads', value: storageService.getAllLogs().filter(l => l.action === 'UPLOAD').length },
    { name: 'Downloads', value: storageService.getAllLogs().filter(l => l.action === 'DOWNLOAD').length },
    { name: 'Deletions', value: storageService.getAllLogs().filter(l => l.action === 'DELETE').length },
    { name: 'Logins', value: storageService.getAllLogs().filter(l => l.action === 'LOGIN').length },
  ];

  const COLORS = ['#6366f1', '#10b981', '#f43f5e', '#f59e0b'];

  const formatSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return mb.toFixed(2) + ' MB';
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Total Files</p>
          <h4 className="text-3xl font-bold text-slate-800 mt-1">{stats.fileCount}</h4>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Total Storage</p>
          <h4 className="text-3xl font-bold text-slate-800 mt-1">{formatSize(stats.totalUsed)}</h4>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Active Users</p>
          <h4 className="text-3xl font-bold text-slate-800 mt-1">{stats.userCount}</h4>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">System Actions</p>
          <h4 className="text-3xl font-bold text-slate-800 mt-1">{stats.activityCount}</h4>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Activity Chart */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <h5 className="text-lg font-bold text-slate-800 mb-6">Action Distribution</h5>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {activityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gemini Security Insights */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h5 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-microchip text-indigo-600"></i>
              Security Intelligence
            </h5>
            <button 
              onClick={runSecurityScan}
              disabled={loading}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-widest disabled:opacity-50"
            >
              {loading ? 'Analyzing...' : 'Refresh AI Scan'}
            </button>
          </div>

          {securityData ? (
            <div className="space-y-6">
              <div className="flex items-center gap-6">
                <div className={`w-24 h-24 rounded-full border-8 flex items-center justify-center ${
                  securityData.riskScore < 30 ? 'border-emerald-500 text-emerald-600' : 'border-amber-500 text-amber-600'
                }`}>
                  <span className="text-2xl font-black">{securityData.riskScore}</span>
                </div>
                <div>
                  <p className="text-sm text-slate-500 uppercase font-bold tracking-tighter">AI Risk Score</p>
                  <p className="text-slate-700 text-sm leading-relaxed mt-1">
                    {securityData.summary}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Detected Threats</p>
                <div className="space-y-2">
                  {securityData.threats.map((t: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-slate-600 bg-red-50 p-2 rounded-lg border border-red-100">
                      <i className="fa-solid fa-triangle-exclamation text-red-500"></i>
                      {t}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-2">AI Recommendations</p>
                <ul className="list-disc list-inside text-sm text-slate-600 space-y-1 pl-2">
                  {securityData.recommendations.map((r: string, i: number) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-4">
               <i className="fa-solid fa-robot text-5xl animate-pulse"></i>
               <p className="text-sm font-medium">Warming up intelligence engines...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
