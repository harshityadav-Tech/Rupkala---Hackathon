import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Product, Artisan, InventoryItem } from '../../types';
import { 
  ArrowLeft, MessageSquare, Briefcase, Sparkles, MapPin, 
  CheckCircle2, ShieldCheck, Heart, Share2, Award, Clock 
} from 'lucide-react';

interface ProductDetailPageProps {
  productId: string;
  onBack: () => void;
  onRequestB2BQuote: (prod: Product) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  productId,
  onBack,
  onRequestB2BQuote
}) => {
  const { 
    language, t, setIsChatbotOpen, setChatbotContextProduct, 
    addToast 
  } = useApp();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'en' | 'hi' | 'story'>('en');

  useEffect(() => {
    setLoading(true);
    api.getProductById(productId)
      .then(data => {
        setProduct(data);
        setChatbotContextProduct(data);
      })
      .catch(err => console.error('Failed loading product detail:', err))
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading || !product) {
    return (
      <div className="p-16 text-center text-gray-400">
        <p className="text-sm">Loading product details...</p>
      </div>
    );
  }

  const artisan = product.artisan;
  const inventory = product.inventory;
  const availableStock = inventory ? inventory.available_qty : 10;

  const handleInstantBuyQuery = () => {
    setChatbotContextProduct(product);
    setIsChatbotOpen(true);
    addToast(
      '🤖 AI Assistant Ready',
      language === 'hi' 
        ? 'AI चैटबॉट में अपनी मात्रा बताएं, लीड तुरंत बन जाएगी।' 
        : 'Ask quantity in AI Chatbot to create your direct artisan order lead!',
      'info'
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in pb-16">
      
      {/* Navigation Breadcrumb */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#DAC59E] hover:border-terracotta-400 text-xs font-bold text-gray-700 transition-colors shadow-2xs"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{language === 'hi' ? '← सभी उत्पादों पर लौटें' : '← Back to Storefront'}</span>
      </button>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 bg-white p-5 sm:p-8 rounded-3xl border border-[#E8DBC0] shadow-sm">
        
        {/* Left Column: Image Viewer */}
        <div className="space-y-3">
          <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-gray-100 border border-gray-200">
            <img
              src={product.enhanced_image_url || product.primary_image_url}
              alt={product.title_en}
              className="w-full h-full object-cover"
            />

            {product.image_quality_score && (
              <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/65 text-amber-300 text-xs font-bold backdrop-blur-xs flex items-center gap-1 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Studio Verified ({product.image_quality_score}/100)</span>
              </span>
            )}
          </div>

          {/* Artisan Workshop Trust Banner */}
          {artisan && (
            <div className="p-4 rounded-2xl bg-[#FAF5EE] border border-[#E8DBC0] flex items-center gap-3.5">
              <img
                src={artisan.avatar_url}
                alt={artisan.business_name}
                className="w-13 h-13 rounded-2xl object-cover border-2 border-amber-300"
              />
              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <h5 className="text-xs font-black text-indigoCraft-600">
                    {language === 'hi' ? artisan.business_name_hi : artisan.business_name}
                  </h5>
                  <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-1.5 py-0.5 rounded-full">
                    {artisan.badge}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-terracotta-500" />
                  {artisan.location}, {artisan.state} • {artisan.experience_years}+ Years Craft Heritage
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Product Specs & Actions */}
        <div className="space-y-4 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-terracotta-600 uppercase tracking-wider">
              {product.category}
            </span>

            <h1 className="text-xl sm:text-2xl font-black text-indigoCraft-600 mt-1 leading-snug">
              {language === 'hi' ? product.title_hi : product.title_en}
            </h1>

            {/* Price Box */}
            <div className="my-3 p-4 rounded-2xl bg-gradient-to-r from-terracotta-50/80 to-amber-50/50 border border-terracotta-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-gray-500 uppercase font-bold block">
                  Direct Artisan Price
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-2xl sm:text-3xl font-black text-indigoCraft-600">
                    ₹{product.final_price.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-gray-400 line-through">
                    ₹{Math.round(product.final_price * 1.3)}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-amber-800 font-bold block">
                  Wholesale MOQ: {product.min_wholesale_qty} units
                </span>
                <span className="text-sm font-black text-amber-700">
                  ₹{product.wholesale_price} / unit
                </span>
              </div>
            </div>

            {/* Stock Availability Pill */}
            <div className="flex items-center gap-2 mb-3">
              {availableStock > 0 ? (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{availableStock} units ready in workshop stock</span>
                </span>
              ) : (
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Handcrafted on order (~{inventory?.production_time_days || 7} days)</span>
                </span>
              )}
            </div>

            {/* Description Tabs */}
            <div className="flex items-center gap-2 border-b border-gray-200 pb-2 mb-3">
              <button
                onClick={() => setActiveTab('en')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'en' ? 'bg-indigoCraft-600 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                🇬🇧 English Description
              </button>
              <button
                onClick={() => setActiveTab('hi')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'hi' ? 'bg-terracotta-500 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                🇮🇳 हिंदी विवरण
              </button>
              <button
                onClick={() => setActiveTab('story')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'story' ? 'bg-amber-600 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                📜 Craft Heritage
              </button>
            </div>

            {/* Tab Content */}
            <div className="text-xs text-gray-700 leading-relaxed space-y-3">
              {activeTab === 'en' && (
                <p className="whitespace-pre-line">{product.description_en}</p>
              )}
              {activeTab === 'hi' && (
                <p className="whitespace-pre-line font-devanagari">{product.description_hi}</p>
              )}
              {activeTab === 'story' && (
                <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-200 text-xs">
                  <h6 className="font-bold text-amber-900 mb-1">Artisan Workshop Heritage</h6>
                  <p>{artisan?.story_en}</p>
                </div>
              )}
            </div>

            {/* Structured Specifications Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-gray-100 mt-4">
              <div className="bg-gray-50 p-2 rounded-xl">
                <span className="text-[10px] text-gray-400 block font-medium">Material</span>
                <span className="font-bold text-indigoCraft-600">{product.material}</span>
              </div>
              <div className="bg-gray-50 p-2 rounded-xl">
                <span className="text-[10px] text-gray-400 block font-medium">Craft Technique</span>
                <span className="font-bold text-indigoCraft-600">{product.craft_technique}</span>
              </div>
              <div className="bg-gray-50 p-2 rounded-xl">
                <span className="text-[10px] text-gray-400 block font-medium">Origin</span>
                <span className="font-bold text-indigoCraft-600">{product.origin}</span>
              </div>
              <div className="bg-gray-50 p-2 rounded-xl">
                <span className="text-[10px] text-gray-400 block font-medium">Dimensions / Weight</span>
                <span className="font-bold text-indigoCraft-600">{product.dimensions} ({product.weight})</span>
              </div>
            </div>

            {/* Highlights */}
            <div className="space-y-1 pt-3">
              {product.highlights.map((h, i) => (
                <div key={i} className="flex items-center gap-1.5 text-xs text-gray-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Triggers */}
          <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={handleInstantBuyQuery}
              className="w-full sm:flex-1 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-terracotta-500 to-amber-500 text-white font-black text-xs sm:text-sm shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{language === 'hi' ? 'AI चैटबॉट से पूछताछ / खरीदें' : 'Inquire / Buy with AI Chatbot'}</span>
            </button>

            <button
              onClick={() => onRequestB2BQuote(product)}
              className="w-full sm:w-auto py-3.5 px-5 rounded-2xl bg-indigoCraft-600 hover:bg-indigoCraft-700 text-white font-bold text-xs sm:text-sm shadow-md transition-colors flex items-center justify-center gap-2"
            >
              <Briefcase className="w-4 h-4" />
              <span>{t.request_b2b_quote}</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
