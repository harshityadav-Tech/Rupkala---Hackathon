import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { SubscriptionPlan, Subscription, AIUsageQuota } from '../../types';
import { 
  Sparkles, CheckCircle2, ShieldCheck, Zap, 
  ArrowUpRight, RefreshCw, CreditCard 
} from 'lucide-react';

export const ArtisanSubscription: React.FC = () => {
  const { activeArtisan, language, t, addToast } = useApp();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [quota, setQuota] = useState<AIUsageQuota | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);

  const loadSubData = async () => {
    if (!activeArtisan) return;
    try {
      setLoading(true);
      const [allPlans, myData] = await Promise.all([
        api.getSubscriptionPlans(),
        api.getMySubscription(activeArtisan.id)
      ]);
      setPlans(allPlans);
      setSubscription(myData.subscription);
      setQuota(myData.quota);
    } catch (err) {
      console.error('Failed loading subscription info:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubData();
  }, [activeArtisan?.id]);

  const handleUpgrade = async (planId: string) => {
    if (!activeArtisan) return;
    try {
      setUpgrading(true);
      await api.upgradeSubscription(activeArtisan.id, planId);
      addToast(
        language === 'hi' ? '🎉 प्लान अपग्रेड सफल!' : '🎉 Plan Upgraded Successfully!',
        'Your subscription tier and increased AI quotas are active immediately.',
        'success'
      );
      await loadSubData();
    } catch (err: any) {
      addToast('Upgrade Error', err.message, 'warning');
    } finally {
      setUpgrading(false);
    }
  };

  const currentPlan = plans.find(p => p.id === subscription?.plan_id) || plans[1] || plans[0];

  return (
    <div className="space-y-5 animate-in fade-in pb-12">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs">
        <h3 className="text-lg font-black text-indigoCraft-600">
          {language === 'hi' ? 'सदस्यता प्लान एवं AI कोटा' : 'Subscription & AI Quota Limits'}
        </h3>
        <p className="text-xs text-gray-500">
          {language === 'hi' ? 'कारीगरों के लिए किफायती और पारदर्शी डिजिटल शुल्क' : 'Ultra-affordable and scalable pricing designed specifically for local artisans'}
        </p>
      </div>

      {/* Current Active Plan Card */}
      <div className="rounded-3xl bg-gradient-to-br from-indigoCraft-700 via-indigoCraft-800 to-terracotta-700 text-white p-6 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400 text-indigoCraft-950">
                ACTIVE PLAN
              </span>
              <span className="text-xs text-amber-200 font-medium">
                Renews on {subscription ? new Date(subscription.renewal_date).toLocaleDateString() : 'Next Month'}
              </span>
            </div>

            <h2 className="text-2xl font-black mt-2">
              {language === 'hi' ? currentPlan.name_hi : currentPlan.name}
            </h2>
            <p className="text-xs text-gray-200 mt-0.5">
              {currentPlan.price_monthly === 0 ? 'Free Forever' : `₹${currentPlan.price_monthly} / month (Inclusive of all taxes)`}
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-gray-300 block">Payment Method</span>
            <span className="text-sm font-bold text-amber-300">
              {subscription?.payment_method || 'UPI AutoPay'}
            </span>
          </div>
        </div>
      </div>

      {/* AI Usage Quota Meters */}
      <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-indigoCraft-600 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-terracotta-500" />
            <span>{language === 'hi' ? 'इस माह का AI उपयोग कोटा (Monthly AI Quotas)' : 'Current Month AI Usage Quotas'}</span>
          </h4>
          <span className="text-[11px] text-gray-400">Resets monthly</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          
          {/* Image Enhancements */}
          <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100">
            <div className="flex items-center justify-between mb-1.5 font-bold">
              <span className="text-gray-700">📷 AI Image Enhancements</span>
              <span className="text-terracotta-600">
                {quota?.image_enhancements_used || 14} / {currentPlan.max_image_enhancements}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-terracotta-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, ((quota?.image_enhancements_used || 14) / currentPlan.max_image_enhancements) * 100)}%` }}
              />
            </div>
          </div>

          {/* Voice Minutes */}
          <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100">
            <div className="flex items-center justify-between mb-1.5 font-bold">
              <span className="text-gray-700">🎙️ Voice Input Minutes</span>
              <span className="text-indigoCraft-600">
                {quota?.voice_minutes_used || 12} / {currentPlan.max_voice_minutes} min
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-indigoCraft-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, ((quota?.voice_minutes_used || 12) / currentPlan.max_voice_minutes) * 100)}%` }}
              />
            </div>
          </div>

          {/* Catalogue Gen */}
          <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100">
            <div className="flex items-center justify-between mb-1.5 font-bold">
              <span className="text-gray-700">✨ AI Catalogue Generations</span>
              <span className="text-amber-600">
                {quota?.catalogue_gen_used || 18} / {currentPlan.max_catalogue_gen}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-amber-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, ((quota?.catalogue_gen_used || 18) / currentPlan.max_catalogue_gen) * 100)}%` }}
              />
            </div>
          </div>

          {/* Chatbot Messages */}
          <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100">
            <div className="flex items-center justify-between mb-1.5 font-bold">
              <span className="text-gray-700">💬 Customer AI Chatbot Messages</span>
              <span className="text-emerald-600">
                {quota?.chat_messages_used || 64} / {currentPlan.max_chat_messages}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, ((quota?.chat_messages_used || 64) / currentPlan.max_chat_messages) * 100)}%` }}
              />
            </div>
          </div>

        </div>
      </div>

      {/* Available Plans Grid */}
      <div>
        <h4 className="text-sm font-bold text-indigoCraft-600 mb-3">
          {language === 'hi' ? 'सभी सदस्यता विकल्प (All Subscription Tiers)' : 'All Subscription Plans'}
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans.map(plan => {
            const isCurrent = plan.id === currentPlan.id;

            return (
              <div
                key={plan.id}
                className={`p-5 rounded-3xl bg-white border-2 flex flex-col justify-between transition-all ${
                  isCurrent
                    ? 'border-terracotta-500 shadow-warm-sm bg-terracotta-50/20'
                    : 'border-[#E8DBC0] hover:border-terracotta-300 shadow-2xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black uppercase text-terracotta-700 tracking-wider">
                      {plan.tier}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-terracotta-500 text-white">
                        Active
                      </span>
                    )}
                  </div>

                  <h5 className="text-base font-black text-indigoCraft-600">
                    {language === 'hi' ? plan.name_hi : plan.name}
                  </h5>

                  <div className="my-3">
                    <span className="text-2xl font-black text-indigoCraft-600">
                      ₹{plan.price_monthly}
                    </span>
                    <span className="text-xs text-gray-500 ml-1">/ month</span>
                  </div>

                  <div className="space-y-2 text-xs text-gray-600 border-t border-gray-100 pt-3">
                    {(language === 'hi' ? plan.features_hi : plan.features_en).map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-gray-100">
                  {isCurrent ? (
                    <button
                      disabled
                      className="w-full py-2.5 rounded-xl bg-gray-100 text-gray-400 font-bold text-xs cursor-default"
                    >
                      Current Plan
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpgrade(plan.id)}
                      disabled={upgrading}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-terracotta-500 to-amber-500 text-white font-bold text-xs shadow-xs hover:opacity-95 transition-all"
                    >
                      {plan.price_monthly > currentPlan.price_monthly ? 'Upgrade Plan' : 'Switch Plan'}
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
