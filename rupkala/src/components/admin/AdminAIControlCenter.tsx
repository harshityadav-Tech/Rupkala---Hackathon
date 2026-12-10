import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { AIRequestLog } from '../../types';
import { 
  Sparkles, ShieldCheck, Zap, Activity, Clock, 
  DollarSign, CheckCircle2, AlertTriangle, RefreshCw, Sliders 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AdminAIControlCenter: React.FC = () => {
  const { addToast } = useApp();
  const [logs, setLogs] = useState<AIRequestLog[]>([]);
  const [config, setConfig] = useState<any>({
    active_ai_provider: 'Gemini-1.5-Flash',
    ai_model_name: 'gemini-1.5-flash',
    temperature: 0.7,
    auto_lead_detection: true,
    currency: 'INR'
  });
  const [loading, setLoading] = useState(true);
  const [savingConfig, setSavingConfig] = useState(false);

  const loadAIData = async () => {
    try {
      setLoading(true);
      const [logsData, configData] = await Promise.all([
        api.getAIRequestLogs(undefined, 50),
        api.getAdminConfig()
      ]);
      setLogs(logsData);
      if (configData) setConfig(configData);
    } catch (err) {
      console.error('Failed loading AI observability logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAIData();
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingConfig(true);
      await api.updateAdminConfig(config);
      addToast('AI Configuration Saved', 'Active provider settings and parameters updated.', 'success');
    } catch (err: any) {
      addToast('Config Error', err.message, 'warning');
    } finally {
      setSavingConfig(false);
    }
  };

  const totalCost = logs.reduce((sum, l) => sum + l.estimated_cost_inr, 0);
  const avgDuration = logs.length > 0 ? Math.round(logs.reduce((sum, l) => sum + l.duration_ms, 0) / logs.length) : 0;

  return (
    <div className="space-y-6 animate-in fade-in">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-indigoCraft-600 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-terracotta-500" />
            <span>AI Management & Observability Control Center</span>
          </h3>
          <p className="text-xs text-gray-500">
            Monitor real-time latency, token usage, ₹ INR operational costs, and provider routing
          </p>
        </div>

        <button
          onClick={loadAIData}
          className="px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Logs</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-3xl border border-[#E8DBC0] shadow-2xs">
          <span className="text-[10px] font-bold text-gray-400 block uppercase">Total AI Requests</span>
          <span className="text-xl font-black text-indigoCraft-600 mt-1 block">{logs.length} calls</span>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-[#E8DBC0] shadow-2xs">
          <span className="text-[10px] font-bold text-gray-400 block uppercase">Average Latency</span>
          <span className="text-xl font-black text-amber-600 mt-1 block">{avgDuration} ms</span>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-[#E8DBC0] shadow-2xs">
          <span className="text-[10px] font-bold text-gray-400 block uppercase">Total Estimated Cost</span>
          <span className="text-xl font-black text-emerald-600 mt-1 block">₹{totalCost.toFixed(2)}</span>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-[#E8DBC0] shadow-2xs">
          <span className="text-[10px] font-bold text-gray-400 block uppercase">Security Status</span>
          <span className="text-xs font-black text-emerald-700 mt-1 flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Server Keys Enforced
          </span>
        </div>
      </div>

      {/* Provider Configuration Box */}
      <div className="bg-white p-6 rounded-3xl border border-[#E8DBC0] shadow-xs">
        <h4 className="text-sm font-bold text-indigoCraft-600 mb-4 flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigoCraft-600" />
          <span>AI Engine & Provider Routing Settings</span>
        </h4>

        <form onSubmit={handleSaveConfig} className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="font-bold text-gray-700 block mb-1">Active AI Provider</label>
            <select
              value={config.active_ai_provider}
              onChange={(e) => setConfig({ ...config, active_ai_provider: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-bold text-indigoCraft-600 bg-white focus:outline-none"
            >
              <option value="Gemini-1.5-Flash">Google Gemini 1.5 Flash (Recommended)</option>
              <option value="Rupkala-NeuralEngine">Rupkala Neural Engine (High Speed Fallback)</option>
            </select>
          </div>

          <div>
            <label className="font-bold text-gray-700 block mb-1">Model Identifier</label>
            <input
              type="text"
              value={config.ai_model_name}
              onChange={(e) => setConfig({ ...config, ai_model_name: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-gray-300 text-xs focus:ring-1 focus:ring-terracotta-500 focus:outline-none font-mono"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={savingConfig}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-terracotta-500 to-amber-500 text-white font-bold text-xs shadow-xs hover:opacity-95 transition-all flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{savingConfig ? 'Saving...' : 'Apply Config'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Live AI Request Logs Table */}
      <div className="bg-white rounded-3xl border border-[#E8DBC0] shadow-xs overflow-hidden">
        <div className="p-4 bg-[#FAF5EE] border-b border-[#E8DBC0] flex items-center justify-between">
          <h4 className="text-xs font-bold text-indigoCraft-600">
            Real-Time AI Execution Trace Logs (Last 50 operations)
          </h4>
          <span className="text-[10px] text-gray-400">Zero secrets exposed</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-bold border-b border-gray-100">
              <tr>
                <th className="p-3.5">Request ID</th>
                <th className="p-3.5">Feature</th>
                <th className="p-3.5">Provider & Model</th>
                <th className="p-3.5">Latency</th>
                <th className="p-3.5">Tokens (In/Out)</th>
                <th className="p-3.5">Est. Cost (₹)</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono text-[11px]">
              {logs.map(log => (
                <tr key={log.id} className="hover:bg-amber-50/20 transition-colors">
                  <td className="p-3.5 text-indigoCraft-600 font-bold">
                    {log.request_id}
                  </td>

                  <td className="p-3.5 font-sans font-bold text-gray-700">
                    <span className="px-2 py-0.5 rounded-md bg-gray-100">
                      {log.feature}
                    </span>
                  </td>

                  <td className="p-3.5 text-gray-600">
                    <span className="block font-sans font-semibold text-gray-800">{log.provider}</span>
                    <span className="text-[10px] text-gray-400">{log.model}</span>
                  </td>

                  <td className="p-3.5 text-amber-700 font-bold">
                    {log.duration_ms} ms
                  </td>

                  <td className="p-3.5 text-gray-500">
                    {log.input_tokens} / {log.output_tokens}
                  </td>

                  <td className="p-3.5 text-emerald-600 font-bold">
                    ₹{log.estimated_cost_inr.toFixed(2)}
                  </td>

                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
                      {log.status}
                    </span>
                  </td>

                  <td className="p-3.5 text-gray-400 text-[10px]">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
