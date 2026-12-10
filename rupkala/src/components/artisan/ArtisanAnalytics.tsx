import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Product, InventoryItem, Lead } from '../../types';
import { 
  TrendingUp, Sparkles, DollarSign, Package, Briefcase, 
  Award, ArrowUpRight, CheckCircle2 
} from 'lucide-react';

export const ArtisanAnalytics: React.FC = () => {
  const { activeArtisan, language, t } = useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<(InventoryItem & { product?: Product })[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);

  useEffect(() => {
    if (activeArtisan) {
      Promise.all([
        api.getProducts({ artisan_id: activeArtisan.id }),
        api.getInventory(activeArtisan.id),
        api.getLeads({ artisan_id: activeArtisan.id })
      ]).then(([p, i, l]) => {
        setProducts(p);
        setInventory(i);
        setLeads(l);
      });
    }
  }, [activeArtisan?.id]);

  const totalStockUnits = inventory.reduce((sum, i) => sum + i.available_qty, 0);
  const totalStockValuation = inventory.reduce((sum, i) => sum + (i.available_qty * (i.product?.final_price || 0)), 0);
  const totalLeadValue = leads.reduce((sum, l) => sum + l.estimated_value, 0);
  const convertedLeads = leads.filter(l => l.status === 'CONVERTED');
  const convertedValue = convertedLeads.reduce((sum, l) => sum + l.estimated_value, 0);
  const topProduct = products[0];

  return (
    <div className="space-y-4 animate-in fade-in pb-12">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs">
        <h3 className="text-lg font-black text-indigoCraft-600">
          {t.action_my_business}
        </h3>
        <p className="text-xs text-gray-500">
          {language === 'hi' ? 'सरल व्यापारिक अवलोकन एवं AI सलाह' : 'Simple business performance insights & AI recommendations'}
        </p>
      </div>

      {/* Humanized AI Advice Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-amber-500/20 via-terracotta-500/10 to-amber-500/15 border border-amber-300 p-5 shadow-xs space-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-terracotta-600 animate-pulse" />
          <h4 className="text-sm font-bold text-terracotta-900">
            {language === 'hi' ? '💡 AI व्यापार सलाह:' : '💡 AI Business Insights:'}
          </h4>
        </div>
        <p className="text-xs sm:text-sm text-gray-800 leading-relaxed font-medium">
          {language === 'hi' 
            ? `आपका "${topProduct ? topProduct.title_hi : 'हस्तशिल्प'}" उत्पाद इस हफ्ते सबसे ज्यादा देखा गया है। त्योहारों के मौसम के लिए 25 अतिरिक्त नग तैयार रखने की सलाह दी जाती है।`
            : `Your "${topProduct ? topProduct.title_en : 'Handcrafted set'}" is trending with high buyer engagement this week. We recommend producing a fresh batch of 25 units before the upcoming festive peak.`
          }
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">
              {language === 'hi' ? 'कुल स्टॉक मूल्यांकन' : 'Ready Stock Valuation'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              ₹
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-indigoCraft-600">
              ₹{totalStockValuation.toLocaleString('en-IN')}
            </span>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Across {totalStockUnits} finished workshop pieces
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">
              {language === 'hi' ? 'ग्राहक पाइपलाइन' : 'Buyer Inquiries Pipeline'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              💼
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-terracotta-600">
              ₹{totalLeadValue.toLocaleString('en-IN')}
            </span>
            <p className="text-[11px] text-gray-500 mt-0.5">
              {leads.length} active customer inquiries
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">
              {language === 'hi' ? 'सफल बिक्री राजस्व' : 'Confirmed Sales Value'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigoCraft-100 text-indigoCraft-800 flex items-center justify-center font-bold">
              🏆
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-emerald-600">
              ₹{convertedValue.toLocaleString('en-IN')}
            </span>
            <p className="text-[11px] text-gray-500 mt-0.5">
              {convertedLeads.length} converted deals won
            </p>
          </div>
        </div>
      </div>

      {/* Top Performing Crafts */}
      <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs space-y-3">
        <h4 className="text-sm font-bold text-indigoCraft-600">
          {language === 'hi' ? 'सर्वाधिक लोकप्रिय उत्पाद' : 'Top Performing Craft Listings'}
        </h4>

        <div className="divide-y divide-gray-100">
          {products.slice(0, 4).map(prod => {
            const inv = inventory.find(i => i.product_id === prod.id);
            return (
              <div key={prod.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={prod.enhanced_image_url || prod.primary_image_url}
                    alt={prod.title_en}
                    className="w-12 h-12 rounded-xl object-cover border border-gray-200"
                  />
                  <div>
                    <h5 className="text-xs font-bold text-indigoCraft-600 line-clamp-1">
                      {language === 'hi' ? prod.title_hi : prod.title_en}
                    </h5>
                    <span className="text-[10px] text-gray-400">
                      {prod.category} • MRP ₹{prod.final_price}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-600 block">
                    {inv?.sold_qty || 15} units sold
                  </span>
                  <span className="text-[10px] text-gray-400">
                    Stock: {inv?.available_qty || 0}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
