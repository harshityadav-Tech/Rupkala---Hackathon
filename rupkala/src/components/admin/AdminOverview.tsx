import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { 
  TrendingUp, Users, Package, Briefcase, DollarSign, 
  Sparkles, CheckCircle2, ShieldCheck, ArrowUpRight, Zap 
} from 'lucide-react';

export const AdminOverview: React.FC = () => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await api.getAdminAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed loading admin analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading || !analytics) {
    return <div className="p-12 text-center text-gray-400 text-xs">Loading analytics...</div>;
  }

  const { overview, categories, leadFunnel, aiFeatureBreakdown } = analytics;

  return (
    <div className="space-y-6 animate-in fade-in">
      
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        
        {/* Total Artisans */}
        <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">Registered Artisans</span>
            <div className="w-8 h-8 rounded-xl bg-indigoCraft-100 text-indigoCraft-800 flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-indigoCraft-600">{overview.totalArtisans}</span>
            <span className="text-xs font-bold text-emerald-600">({overview.activeArtisans} active)</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Heritage craft workshops</p>
        </div>

        {/* Total Products */}
        <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">Catalogued Products</span>
            <div className="w-8 h-8 rounded-xl bg-terracotta-100 text-terracotta-800 flex items-center justify-center font-bold">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-indigoCraft-600">{overview.totalProducts}</span>
            <span className="text-xs font-bold text-terracotta-600">items live</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">100% AI enhanced copy</p>
        </div>

        {/* Total Leads & Converted Value */}
        <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">Pipeline Leads Value</span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-600">₹{overview.totalLeadValue.toLocaleString('en-IN')}</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">{overview.totalLeads} total leads ({overview.conversionRate}% won)</p>
        </div>

        {/* Subscription MRR & AI Cost */}
        <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">Subscription MRR</span>
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-purple-700">₹{overview.subscriptionMRR}</span>
            <span className="text-xs text-gray-400">/ mo</span>
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">AI Cost: ₹{overview.totalAICostINR} ({overview.totalAIRequests} reqs)</p>
        </div>

      </div>

      {/* AI Operations & Latency Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* AI Feature Breakdown */}
        <div className="bg-white p-6 rounded-3xl border border-[#E8DBC0] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-indigoCraft-600 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-terracotta-500" />
              <span>AI Operations & Cost Breakdown</span>
            </h4>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              {overview.aiSuccessRate}% Success Rate
            </span>
          </div>

          <div className="space-y-3">
            {aiFeatureBreakdown.map((feat: any, idx: number) => (
              <div key={idx} className="p-3 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-indigoCraft-600 block">{feat.feature}</span>
                  <span className="text-[10px] text-gray-400">{feat.count} requests executed</span>
                </div>
                <div className="text-right">
                  <span className="font-black text-gray-800 block">₹{feat.cost.toFixed(2)}</span>
                  <span className="text-[10px] text-gray-400">~{overview.avgLatencyMs}ms avg</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lead Funnel Pipeline */}
        <div className="bg-white p-6 rounded-3xl border border-[#E8DBC0] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-indigoCraft-600 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-amber-500" />
              <span>Lead Conversion Funnel</span>
            </h4>
            <span className="text-xs text-gray-400 font-semibold">{overview.totalLeads} total inquiries</span>
          </div>

          <div className="space-y-2.5">
            {leadFunnel.map((item: any, idx: number) => {
              const pct = overview.totalLeads > 0 ? Math.round((item.count / overview.totalLeads) * 100) : 0;
              return (
                <div key={idx} className="text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-gray-700">{item.status}</span>
                    <span className="font-bold text-indigoCraft-600">{item.count} leads ({pct}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full ${
                        item.status === 'CONVERTED' ? 'bg-emerald-500' : item.status === 'NEW' ? 'bg-blue-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.max(5, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Craft Category Distribution */}
      <div className="bg-white p-6 rounded-3xl border border-[#E8DBC0] shadow-xs">
        <h4 className="text-sm font-bold text-indigoCraft-600 mb-3">
          Craft Category Distribution Across India
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {categories.map((cat: any, idx: number) => (
            <div key={idx} className="p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#E8DBC0] text-xs">
              <span className="text-[11px] font-bold text-gray-500 block truncate">{cat.name}</span>
              <span className="text-lg font-black text-terracotta-600 mt-1 block">{cat.count} products</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
