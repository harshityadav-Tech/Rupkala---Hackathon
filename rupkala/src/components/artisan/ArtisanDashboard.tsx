import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Product, InventoryItem, Lead } from '../../types';
import { AIProductUploadSection } from './AIProductUploadSection';
import { 
  Camera, Package, TrendingUp, RefreshCw, Mic, MessageSquare, 
  AlertTriangle, ChevronRight, Sparkles, Award, MapPin, CheckCircle2,
  ShieldCheck, ArrowUpRight, Plus, Heart, Compass, Feather, Star
} from 'lucide-react';

interface ArtisanDashboardProps {
  onNavigateTab: (tab: 'wizard' | 'products' | 'business' | 'leads' | 'subscription') => void;
}

export const ArtisanDashboard: React.FC<ArtisanDashboardProps> = ({ onNavigateTab }) => {
  const { 
    activeArtisan, language, t, 
    setIsProductWizardOpen, setIsRestockModalOpen, 
    setRestockTargetProduct, setIsVoiceAdvisorOpen,
    setArtisanTab
  } = useApp();

  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<(InventoryItem & { product?: Product })[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    if (!activeArtisan) return;
    try {
      setLoading(true);
      const [prods, inv, lds] = await Promise.all([
        api.getProducts({ artisan_id: activeArtisan.id }),
        api.getInventory(activeArtisan.id),
        api.getLeads({ artisan_id: activeArtisan.id })
      ]);
      setProducts(prods);
      setInventory(inv);
      setLeads(lds);
    } catch (err) {
      console.error('Failed loading artisan dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [activeArtisan?.id]);

  const lowStockItems = inventory.filter(i => i.status === 'LOW_STOCK' || i.available_qty <= i.min_threshold);
  const activeLeads = leads.filter(l => l.status === 'NEW' || l.status === 'INTERESTED');
  const totalStockUnits = inventory.reduce((sum, i) => sum + i.available_qty, 0);

  const artisanFirstName = (activeArtisan?.business_name || 'कारीगर').split(' ')[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-16">
      
      {/* ========================================================= */}
      {/* 1. DASHBOARD HERO: Personalized Artisan Workspace Arch */}
      {/* ========================================================= */}
      <div className="relative rounded-3xl bg-gradient-to-br from-maroon-900 via-maroon-800 to-charcoal-900 text-white p-6 sm:p-8 shadow-xl border border-antiqueGold-400/40 overflow-hidden arch-frame">
        
        {/* Subtle Palace Arch Top Shimmer Accent */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-antiqueGold-400 to-transparent" />
        
        {/* Background Decorative Faint Traditional Watermark */}
        <div className="absolute -right-8 -bottom-8 w-64 h-64 rounded-full bg-antiqueGold-500/5 blur-3xl pointer-events-none" />
        <div className="absolute right-8 top-1/2 -translate-y-1/2 text-8xl opacity-10 select-none font-serif hidden md:block">
          🪔
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          {/* Artisan Identity Card */}
          <div className="flex items-start sm:items-center gap-4 sm:gap-5">
            <div className="relative shrink-0">
              <img
                src={activeArtisan?.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'}
                alt={activeArtisan?.business_name}
                className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-antiqueGold-400 shadow-md"
              />
              <div className="absolute -bottom-1.5 -right-1.5 bg-forestGreen-700 text-antiqueGold-300 p-1 rounded-full border border-antiqueGold-400 shadow-xs" title="Verified Artisan">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-3xl font-black font-marcellus tracking-wide text-parchment-100">
                  {t.namaste}, {artisanFirstName} Ji 🙏
                </h1>
                <span className="verified-trust-badge bg-forestGreen-900/80 border-forestGreen-500 text-emerald-200">
                  <ShieldCheck className="w-3 h-3 text-emerald-300" />
                  <span>Verified Master Artisan ✓</span>
                </span>
              </div>

              <p className="text-xs sm:text-sm text-antiqueGold-200/90 font-medium mt-1">
                {language === 'hi' 
                  ? `${activeArtisan?.business_name_hi || activeArtisan?.business_name} • पारंपरिक हस्तशिल्प कार्यशाला`
                  : `${activeArtisan?.business_name} • Master Craft Workshop`
                }
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-parchment-300">
                <span className="flex items-center gap-1 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-antiqueGold-400" />
                  {activeArtisan?.location}, {activeArtisan?.state}
                </span>
                <span>•</span>
                <span className="text-antiqueGold-300 font-semibold">
                  “Let's grow your craft into a digital business.”
                </span>
              </div>
            </div>
          </div>

          {/* Primary Quick CTAs */}
          <div className="flex items-center gap-2.5 sm:self-start lg:self-center shrink-0">
            <button
              onClick={() => setIsVoiceAdvisorOpen(true)}
              className="flex items-center gap-2 px-4 sm:px-5 py-3 rounded-2xl bg-gradient-to-r from-antiqueGold-500 via-antiqueGold-400 to-amber-400 text-maroon-950 font-black text-xs sm:text-sm shadow-lg shadow-antiqueGold-500/20 hover:opacity-95 transition-all active:scale-95 border border-antiqueGold-300 cursor-pointer"
            >
              <Mic className="w-4 h-4 text-maroon-900 animate-pulse" />
              <span>{language === 'hi' ? '🎙️ AI सहायक से पूछें' : '🎙️ Ask AI Advisor'}</span>
            </button>

            <button
              onClick={() => setIsProductWizardOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 transition-all active:scale-95 cursor-pointer"
            >
              <Camera className="w-4 h-4 text-antiqueGold-300" />
              <span className="hidden sm:inline">{language === 'hi' ? 'नया उत्पाद जोड़ें' : 'Add Product'}</span>
            </button>
          </div>

        </div>
      </div>

      {/* Low Stock Urgent Alert Banner (if any) */}
      {lowStockItems.length > 0 && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-maroon-500/5 to-amber-500/10 border border-antiqueGold-400/80 p-4 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-maroon-700 text-antiqueGold-300 mt-0.5">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-black text-maroon-900">
                  {language === 'hi' 
                    ? `⚠️ कम स्टॉक चेतावनी: ${lowStockItems.length} उत्पाद समाप्त होने वाले हैं!` 
                    : `⚠️ Low Stock Warning: ${lowStockItems.length} craft item(s) running low!`
                  }
                </h4>
                <p className="text-xs text-charcoal-700 mt-0.5">
                  {lowStockItems.map(i => `${language === 'hi' ? (i.product?.title_hi || i.product?.title_en) : i.product?.title_en} (${i.available_qty} left)`).join(' • ')}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                if (lowStockItems[0]?.product) {
                  setRestockTargetProduct(lowStockItems[0].product);
                }
                setIsRestockModalOpen(true);
              }}
              className="shrink-0 px-3.5 py-2 rounded-xl bg-maroon-800 hover:bg-maroon-900 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              {t.action_restock}
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. PRIMARY HERO ENTRY POINT: AI PRODUCT UPLOAD SECTION */}
      {/* ========================================================= */}
      <AIProductUploadSection 
        onProductCreated={() => loadDashboardData()} 
        onNavigateToProducts={() => onNavigateTab('products')} 
      />

      {/* ========================================================= */}
      {/* 3. DASHBOARD KEY METRICS (Section 10) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        
        {/* Card 1: Total Products */}
        <div className="heritage-card p-4 rounded-3xl relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-charcoal-600">
              {language === 'hi' ? 'कुल उत्पाद' : 'Total Products'}
            </span>
            <span className="text-lg">🧵</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-maroon-900 font-marcellus">
              {String(products.length).padStart(2, '0')}
            </span>
            <span className="text-[11px] font-bold text-forestGreen-700">
              +2 this month
            </span>
          </div>
          <p className="text-[10px] text-charcoal-400 mt-1">Live in digital catalogue</p>
        </div>

        {/* Card 2: Ready Stock */}
        <div className="heritage-card p-4 rounded-3xl relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-charcoal-600">
              {language === 'hi' ? 'तैयार स्टॉक' : 'Ready Stock'}
            </span>
            <span className="text-lg">📦</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-forestGreen-800 font-marcellus">
              {totalStockUnits}
            </span>
            <span className="text-[11px] font-bold text-charcoal-500">
              units
            </span>
          </div>
          <p className="text-[10px] text-charcoal-400 mt-1">Ready for direct dispatch</p>
        </div>

        {/* Card 3: Active Buyer Leads */}
        <div className="heritage-card p-4 rounded-3xl relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-charcoal-600">
              {language === 'hi' ? 'सक्रिय ग्राहक लीड्स' : 'Buyer Leads'}
            </span>
            <span className="text-lg">🎯</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-terracotta-700 font-marcellus">
              {String(activeLeads.length).padStart(2, '0')}
            </span>
            <span className="text-[11px] font-bold text-amber-700 bg-amber-100/80 px-1.5 py-0.2 rounded">
              High intent
            </span>
          </div>
          <p className="text-[10px] text-charcoal-400 mt-1">Wholesale & retail buyers</p>
        </div>

        {/* Card 4: Artisan Rating & Trust */}
        <div className="heritage-card p-4 rounded-3xl relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-charcoal-600">
              {language === 'hi' ? 'कारीगर रेटिंग' : 'Craft Rating'}
            </span>
            <span className="text-lg">⭐</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-antiqueGold-600 font-marcellus">
              {activeArtisan?.rating || 4.9}
            </span>
            <span className="text-[11px] font-bold text-forestGreen-700">
              (48 reviews)
            </span>
          </div>
          <p className="text-[10px] text-charcoal-400 mt-1">100% Verified authenticity</p>
        </div>

      </div>

      {/* ========================================================= */}
      {/* 3. ARTISAN ACTION CENTER (Section 11 - Visually Prominent!) */}
      {/* ========================================================= */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <span className="text-xl">🪷</span>
            <h2 className="text-base sm:text-lg font-black font-marcellus text-maroon-900 tracking-wide">
              {language === 'hi' ? 'कारीगर मुख्य कार्य केंद्र' : 'Your Artisan Action Center'}
            </h2>
          </div>
          <span className="text-xs text-forestGreen-800 font-bold bg-forestGreen-50 px-2.5 py-1 rounded-full border border-forestGreen-200">
            {language === 'hi' ? 'फोटो लें → बोलें → बेचें' : 'Photo → Speak → Sell'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Action 1: Add Product */}
          <button
            onClick={() => setIsProductWizardOpen(true)}
            className="heritage-card text-left p-5 rounded-3xl border-2 border-antiqueGold-300 hover:border-maroon-700 transition-all group active:scale-98 cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-start justify-between">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-maroon-800 to-terracotta-700 text-white flex items-center justify-center text-2xl shadow-md group-hover:scale-105 transition-transform">
                📷
              </div>
              <span className="ai-sparkle-pill">
                AI Voice ✨
              </span>
            </div>
            <h3 className="text-base font-black text-maroon-950 font-marcellus mt-4 group-hover:text-maroon-700 transition-colors">
              {language === 'hi' ? 'नया उत्पाद जोड़ें' : 'Add Product'}
            </h3>
            <p className="text-xs text-charcoal-600 mt-1 leading-relaxed">
              {language === 'hi' ? 'फोटो खींचें और बोलकर उत्पाद लिस्ट करें' : 'Take a photo & speak to list'}
            </p>
          </button>

          {/* Action 2: My Products */}
          <button
            onClick={() => onNavigateTab('products')}
            className="heritage-card text-left p-5 rounded-3xl hover:border-antiqueGold-500 transition-all group active:scale-98 cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-start justify-between">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-forestGreen-800 to-forestGreen-700 text-white flex items-center justify-center text-2xl shadow-md group-hover:scale-105 transition-transform">
                🧵
              </div>
              <span className="text-xs font-bold text-forestGreen-800 bg-forestGreen-50 px-2 py-0.5 rounded-full">
                {products.length} {language === 'hi' ? 'उत्पाद' : 'items'}
              </span>
            </div>
            <h3 className="text-base font-black text-maroon-950 font-marcellus mt-4 group-hover:text-forestGreen-800 transition-colors">
              {language === 'hi' ? 'मेरे उत्पाद' : 'My Products'}
            </h3>
            <p className="text-xs text-charcoal-600 mt-1 leading-relaxed">
              {language === 'hi' ? 'अपनी कैटलॉग और मूल्य सूची देखें' : 'View and manage catalogue'}
            </p>
          </button>

          {/* Action 3: Restock Inventory */}
          <button
            onClick={() => {
              setRestockTargetProduct(products[0] || null);
              setIsRestockModalOpen(true);
            }}
            className="heritage-card text-left p-5 rounded-3xl hover:border-antiqueGold-500 transition-all group active:scale-98 cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-start justify-between">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-terracotta-600 to-amber-600 text-white flex items-center justify-center text-2xl shadow-md group-hover:scale-105 transition-transform">
                📦
              </div>
              <span className="text-xs font-bold text-terracotta-800 bg-terracotta-50 px-2 py-0.5 rounded-full">
                1-Tap Voice
              </span>
            </div>
            <h3 className="text-base font-black text-maroon-950 font-marcellus mt-4 group-hover:text-terracotta-700 transition-colors">
              {language === 'hi' ? 'स्टॉक रीस्टॉक' : 'Restock'}
            </h3>
            <p className="text-xs text-charcoal-600 mt-1 leading-relaxed">
              {language === 'hi' ? 'बोलकर स्टॉक की संख्या अपडेट करें' : 'Update inventory by voice'}
            </p>
          </button>

          {/* Action 4: Buyer Leads */}
          <button
            onClick={() => onNavigateTab('leads')}
            className="heritage-card text-left p-5 rounded-3xl hover:border-antiqueGold-500 transition-all group active:scale-98 cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-start justify-between">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-charcoal-800 to-maroon-800 text-white flex items-center justify-center text-2xl shadow-md group-hover:scale-105 transition-transform">
                🎯
              </div>
              {activeLeads.length > 0 && (
                <span className="text-xs text-white bg-maroon-700 px-2 py-0.5 rounded-full font-bold animate-pulse">
                  {activeLeads.length} {language === 'hi' ? 'नई लीड्स' : 'New'}
                </span>
              )}
            </div>
            <h3 className="text-base font-black text-maroon-950 font-marcellus mt-4 group-hover:text-maroon-800 transition-colors">
              {language === 'hi' ? 'ग्राहक लीड्स' : 'Buyer Leads'}
            </h3>
            <p className="text-xs text-charcoal-600 mt-1 leading-relaxed">
              {language === 'hi' ? 'इच्छुक थोक एवं खुदरा ग्राहकों से जुड़ें' : 'See customers interested in craft'}
            </p>
          </button>

        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. CULTURAL STORYTELLING & TRUST CARDS (Section 15 & 16) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* Storytelling: From the Workshop */}
        <div className="lg:col-span-2 heritage-card p-5 sm:p-6 rounded-3xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">🦚</span>
              <h3 className="text-sm sm:text-base font-black font-marcellus text-maroon-900">
                {language === 'hi' ? 'कार्यशाला की विरासत (Heritage of the Craft)' : 'From the Workshop • Craft Legacy'}
              </h3>
            </div>
            <span className="text-[11px] text-antiqueGold-700 font-bold bg-amber-50 px-2.5 py-0.5 rounded-full border border-antiqueGold-300">
              Heritage Craft
            </span>
          </div>

          <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed">
            {language === 'hi'
              ? 'प्रत्येक हस्तनिर्मित उत्पाद के पीछे पीढ़ियों का ज्ञान, समर्पण और पारंपरिक भारतीय तकनीक होती है। रूपकला AI आपकी कला की कहानी को सीधे वैश्विक ग्राहकों तक पहुंचाती है।'
              : 'Every handcrafted product carries generational knowledge, dedication, and traditional Indian artistry. Rupkala AI translates your workshop voice into verified global commerce.'
            }
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-4 pt-3 border-t border-antiqueGold-200/70 text-xs">
            <span className="flex items-center gap-1 text-forestGreen-800 font-bold">
              <span>✓</span> 100% Authentic Handcraft
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-maroon-800 font-bold">
              <span>✓</span> AI-Assisted, Artisan Approved
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-antiqueGold-800 font-bold">
              <span>✓</span> Direct Buyer Connection
            </span>
          </div>
        </div>

        {/* Quick Advisor Insight Chip */}
        <div className="heritage-card p-5 rounded-3xl flex flex-col justify-between bg-gradient-to-br from-amber-50/70 via-white to-parchment-100 border border-antiqueGold-300">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-maroon-800 mb-2">
              <Sparkles className="w-4 h-4 text-antiqueGold-600" />
              <span>{language === 'hi' ? 'आज का AI व्यापार सुझाव' : 'AI Workshop Recommendation'}</span>
            </div>
            <p className="text-xs text-charcoal-700 leading-relaxed font-medium">
              {language === 'hi'
                ? 'त्योहारी सीज़न के लिए मिट्टी की कलाकृतियों की थोक मांग 35% बढ़ रही है। अपनी सूची का स्टॉक जांचें।'
                : 'Diwali festive bulk demand is trending +35% for handcrafted ceramic & terracotta sets. Consider restocking.'
              }
            </p>
          </div>

          <button
            onClick={() => setIsVoiceAdvisorOpen(true)}
            className="mt-3 flex items-center justify-between text-xs font-bold text-maroon-900 hover:text-maroon-700 pt-2 border-t border-antiqueGold-200 cursor-pointer"
          >
            <span>{language === 'hi' ? 'AI से विस्तृत चर्चा करें →' : 'Discuss with AI Advisor →'}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
};
