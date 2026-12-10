import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { SubscriptionPlan } from '../../types';
import { CreditCard, CheckCircle2, Save, Sliders, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AdminSubscriptionPlans: React.FC = () => {
  const { addToast } = useApp();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingPlanId, setSavingPlanId] = useState<string | null>(null);

  const loadPlans = async () => {
    try {
      setLoading(true);
      const data = await api.getSubscriptionPlans();
      setPlans(data);
    } catch (err) {
      console.error('Failed loading plans:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const handleUpdateField = (planId: string, field: keyof SubscriptionPlan, value: any) => {
    setPlans(prev => prev.map(p => p.id === planId ? { ...p, [field]: value } : p));
  };

  const handleSavePlan = async (plan: SubscriptionPlan) => {
    try {
      setSavingPlanId(plan.id);
      await api.updateSubscriptionPlan(plan.id, plan);
      addToast('Plan Updated', `${plan.name} limits and pricing saved.`, 'success');
    } catch (err: any) {
      addToast('Save Error', err.message, 'warning');
    } finally {
      setSavingPlanId(null);
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-indigoCraft-600 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-terracotta-500" />
            <span>Subscription Plans & AI Quota Limits Manager</span>
          </h3>
          <p className="text-xs text-gray-500">
            Dynamically adjust subscription prices, product listings limits, and monthly AI quotas
          </p>
        </div>
      </div>

      {/* Plans Config Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {plans.map(plan => (
          <div
            key={plan.id}
            className="bg-white rounded-3xl border-2 border-[#E8DBC0] p-5 shadow-xs space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3.5">
              
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <span className="text-xs font-black uppercase text-terracotta-600 tracking-wider">
                  {plan.tier} PLAN
                </span>
                <span className="text-[10px] bg-gray-100 text-gray-600 font-bold px-2 py-0.5 rounded-full font-mono">
                  {plan.id}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Plan Display Name (English)</label>
                <input
                  type="text"
                  value={plan.name}
                  onChange={(e) => handleUpdateField(plan.id, 'name', e.target.value)}
                  className="w-full p-2 rounded-xl border border-gray-300 text-xs font-bold text-indigoCraft-600 focus:outline-none focus:ring-1 focus:ring-terracotta-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Monthly Price (₹ INR)</label>
                <input
                  type="number"
                  min="0"
                  value={plan.price_monthly}
                  onChange={(e) => handleUpdateField(plan.id, 'price_monthly', Number(e.target.value))}
                  className="w-full p-2 rounded-xl border border-gray-300 text-sm font-black text-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">Max Products</label>
                  <input
                    type="number"
                    min="1"
                    value={plan.max_products}
                    onChange={(e) => handleUpdateField(plan.id, 'max_products', Number(e.target.value))}
                    className="w-full p-2 rounded-xl border border-gray-200 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">AI Image Enhances/mo</label>
                  <input
                    type="number"
                    min="1"
                    value={plan.max_image_enhancements}
                    onChange={(e) => handleUpdateField(plan.id, 'max_image_enhancements', Number(e.target.value))}
                    className="w-full p-2 rounded-xl border border-gray-200 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">Voice Minutes/mo</label>
                  <input
                    type="number"
                    min="1"
                    value={plan.max_voice_minutes}
                    onChange={(e) => handleUpdateField(plan.id, 'max_voice_minutes', Number(e.target.value))}
                    className="w-full p-2 rounded-xl border border-gray-200 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">Catalogue Gen/mo</label>
                  <input
                    type="number"
                    min="1"
                    value={plan.max_catalogue_gen}
                    onChange={(e) => handleUpdateField(plan.id, 'max_catalogue_gen', Number(e.target.value))}
                    className="w-full p-2 rounded-xl border border-gray-200 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id={`b2b_${plan.id}`}
                  checked={plan.b2b_enabled}
                  onChange={(e) => handleUpdateField(plan.id, 'b2b_enabled', e.target.checked)}
                  className="rounded text-terracotta-500 focus:ring-terracotta-500"
                />
                <label htmlFor={`b2b_${plan.id}`} className="text-xs font-bold text-gray-700 cursor-pointer">
                  Enable B2B Wholesale Leads
                </label>
              </div>

            </div>

            <div className="pt-3 border-t border-gray-100">
              <button
                onClick={() => handleSavePlan(plan)}
                disabled={savingPlanId === plan.id}
                className="w-full py-2.5 rounded-xl bg-indigoCraft-600 hover:bg-indigoCraft-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingPlanId === plan.id ? 'Saving...' : 'Save Plan Settings'}</span>
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
