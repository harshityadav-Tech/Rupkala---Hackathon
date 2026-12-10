import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { 
  Camera, Mic, Sparkles, CheckCircle2, ArrowRight, ArrowLeft, 
  Upload, Sliders, DollarSign, Package, AlertCircle, X 
} from 'lucide-react';
import { VoiceInputButton } from '../common/VoiceInputButton';
import { ImageEnhanceSlider } from '../common/ImageEnhanceSlider';
import { 
  ImageEnhanceResult, VoiceExtractResult, CatalogueGenResult, PricingAnalysisResult 
} from '../../types';

interface ProductCreationWizardProps {
  onSuccess?: () => void;
  onClose?: () => void;
}

const PRESET_SAMPLE_PHOTOS = [
  {
    name: 'Khurja Terracotta Tea Set',
    url: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    voiceText: 'यह हाथ से बनाया हुआ शुद्ध टेराकोटा चाय सेट है। इसमें 6 कुल्हड़ और 1 केतली है। हमने खुर्जा की शुद्ध मिट्टी से चाक पर बनाया है। 20 नग तैयार हैं।'
  },
  {
    name: 'Terracotta Water Dispenser Pot',
    url: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
    voiceText: 'Yeh 8 liter ka terracotta water dispenser matka hai jisme brass ki tap lagi hai. Natural water chilling karta hai. 15 pieces ready hain.'
  },
  {
    name: 'Handloom Chanderi Silk Saree',
    url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    voiceText: 'This is an authentic pure Chanderi silk saree with real gold zari peacock border and blouse piece. Handcrafted on traditional pit loom in Chanderi.'
  },
  {
    name: 'Jaipur Blue Pottery Vase',
    url: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    voiceText: 'यह जयपुर की प्रसिद्ध ब्लू पॉटरी का 10 इंच का हस्त-चित्रित फूलदान है। क्वार्ट्ज पत्थर से बिना मिट्टी के बनाया गया है। 12 नग तैयार हैं।'
  }
];

export const ProductCreationWizard: React.FC<ProductCreationWizardProps> = ({ onSuccess, onClose }) => {
  const { activeArtisan, language, t, addToast, setIsProductWizardOpen } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Photo & Image AI state
  const [photoUrl, setPhotoUrl] = useState<string>(PRESET_SAMPLE_PHOTOS[0].url);
  const [isEnhancingImage, setIsEnhancingImage] = useState<boolean>(false);
  const [imageEnhanceResult, setImageEnhanceResult] = useState<ImageEnhanceResult | null>(null);

  // Step 2: Voice AI state
  const [voiceTranscript, setVoiceTranscript] = useState<string>('');
  const [isProcessingVoice, setIsProcessingVoice] = useState<boolean>(false);
  const [voiceAttributes, setVoiceAttributes] = useState<VoiceExtractResult | null>(null);

  // Step 3: AI Catalogue state
  const [isGeneratingCatalogue, setIsGeneratingCatalogue] = useState<boolean>(false);
  const [catalogueData, setCatalogueData] = useState<CatalogueGenResult | null>(null);
  const [catalogueTab, setCatalogueTab] = useState<'en' | 'hi' | 'b2b'>('en');

  // Step 4: AI Pricing & Stock state
  const [isCalculatingPricing, setIsCalculatingPricing] = useState<boolean>(false);
  const [pricingData, setPricingData] = useState<PricingAnalysisResult | null>(null);
  const [customFinalPrice, setCustomFinalPrice] = useState<number>(849);
  const [initialStock, setInitialStock] = useState<number>(20);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);

  // Trigger Image Enhancement
  const handleEnhanceImage = async (urlToEnhance: string) => {
    try {
      setIsEnhancingImage(true);
      const res = await api.enhanceImage(urlToEnhance, activeArtisan?.id);
      setImageEnhanceResult(res);
      addToast(
        language === 'hi' ? '✨ AI फोटो तैयार' : '✨ AI Image Enhanced',
        language === 'hi' ? `गुणवत्ता स्कोर: ${res.image_quality_score}/100` : `Quality Score: ${res.image_quality_score}/100`,
        'success'
      );
    } catch (err: any) {
      addToast('Image AI Notice', err.message || 'Continuing with original image', 'warning');
    } finally {
      setIsEnhancingImage(false);
    }
  };

  // Trigger Voice Extraction
  const handleVoiceInput = async (transcript: string) => {
    setVoiceTranscript(transcript);
    try {
      setIsProcessingVoice(true);
      const res = await api.extractVoiceToProduct(transcript, activeArtisan?.id);
      setVoiceAttributes(res);
      if (res.batch_quantity) setInitialStock(res.batch_quantity);
      addToast(
        language === 'hi' ? '🎙️ आवाज़ पहचान सफल' : '🎙️ Voice Extracted',
        language === 'hi' ? `श्रेणी: ${res.category}` : `Detected: ${res.category}`,
        'success'
      );
    } catch (err: any) {
      addToast('Voice AI Error', err.message, 'warning');
    } finally {
      setIsProcessingVoice(false);
    }
  };

  // Trigger Catalogue Generation
  const handleGenerateCatalogue = async () => {
    try {
      setIsGeneratingCatalogue(true);
      const res = await api.generateCatalogue(
        voiceAttributes || {
          category: 'Kitchen & Dining',
          craft_technique: 'Wheel-Thrown Terracotta',
          material: 'Pure River Terracotta Clay',
          origin: activeArtisan?.location || 'India',
          artisan_notes: voiceTranscript
        },
        photoUrl,
        activeArtisan?.id
      );
      setCatalogueData(res);
      setStep(3);
    } catch (err: any) {
      addToast('Catalogue Gen Notice', err.message, 'warning');
    } finally {
      setIsGeneratingCatalogue(false);
    }
  };

  // Trigger Pricing Engine
  const handleProceedToPricing = async () => {
    try {
      setIsCalculatingPricing(true);
      const res = await api.recommendPricing({
        material_cost: 160,
        labour_cost: 200,
        packaging_cost: 40,
        shipping_cost: 40,
        desired_margin_percent: 42,
        category: catalogueData?.category || voiceAttributes?.category,
        craft_technique: catalogueData?.craft_technique || voiceAttributes?.craft_technique,
        artisan_id: activeArtisan?.id
      });
      setPricingData(res);
      setCustomFinalPrice(res.suggested_retail_price);
      setStep(4);
    } catch (err: any) {
      addToast('Pricing Engine Notice', err.message, 'warning');
    } finally {
      setIsCalculatingPricing(false);
    }
  };

  // Confirm & Publish Listing
  const handlePublish = async () => {
    if (!activeArtisan) return;
    try {
      setIsPublishing(true);
      const newProduct = await api.createProduct({
        artisan_id: activeArtisan.id,
        sku: `CRAFT-${Date.now().toString().slice(-6)}`,
        title_en: catalogueData?.title_en || 'Artisanal Handcrafted Product',
        title_hi: catalogueData?.title_hi || 'हस्तनिर्मित शिल्प उत्पाद',
        short_desc_en: catalogueData?.short_desc_en || 'Handmade Indian craft',
        short_desc_hi: catalogueData?.short_desc_hi || 'पारंपरिक भारतीय हस्तशिल्प',
        description_en: catalogueData?.description_en || '',
        description_hi: catalogueData?.description_hi || '',
        b2b_description: catalogueData?.b2b_description || '',
        category: catalogueData?.category || 'Handicrafts',
        category_hi: 'हस्तशिल्प',
        craft_technique: catalogueData?.craft_technique || 'Traditional Craft',
        craft_technique_hi: 'पारंपरिक कला',
        material: catalogueData?.material || 'Natural Clay/Silk',
        material_hi: 'प्राकृतिक सामग्री',
        color: voiceAttributes?.color || 'Natural Earthy Tone',
        dimensions: voiceAttributes?.size_dimensions || 'Standard',
        weight: voiceAttributes?.weight || '1 kg',
        origin: activeArtisan.location || 'India',
        base_cost: pricingData?.production_cost || 440,
        suggested_retail_price: pricingData?.suggested_retail_price || 899,
        final_price: customFinalPrice,
        wholesale_price: pricingData?.suggested_wholesale_price || Math.round(customFinalPrice * 0.65),
        min_wholesale_qty: 15,
        highlights: catalogueData?.highlights || ['100% Handcrafted', 'Natural & Non-toxic'],
        tags: catalogueData?.search_tags || ['handicraft', 'artisan'],
        care_instructions_en: catalogueData?.care_instructions_en || 'Clean with dry cloth',
        care_instructions_hi: catalogueData?.care_instructions_hi || 'सूखे कपड़े से साफ करें',
        status: 'ACTIVE',
        moderation_status: 'APPROVED',
        primary_image_url: photoUrl,
        enhanced_image_url: imageEnhanceResult?.enhanced_image_url || photoUrl,
        image_quality_score: imageEnhanceResult?.image_quality_score || 95,
        initial_stock: initialStock
      });

      addToast(
        language === 'hi' ? '🎉 उत्पाद सफलतापूर्वक प्रकाशित हुआ!' : '🎉 Product Published Successfully!',
        language === 'hi' ? `"${newProduct.title_hi}" अब डिजिटल कैटलॉग में उपलब्ध है।` : `"${newProduct.title_en}" is now live in store.`,
        'success'
      );

      if (onSuccess) onSuccess();
      if (setIsProductWizardOpen) setIsProductWizardOpen(false);
    } catch (err: any) {
      addToast('Publish Error', err.message, 'warning');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-[#E8DBC0] p-4 sm:p-7 max-w-3xl mx-auto animate-in fade-in">
      
      {/* Wizard Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-terracotta-500 to-amber-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
            ✨
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-indigoCraft-600">
              {t.wizard_title}
            </h3>
            <p className="text-xs text-gray-500">
              {t.wizard_subtitle}
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* 4 Step Visual Progress Bar */}
      <div className="py-4">
        <div className="grid grid-cols-4 gap-2 text-center text-xs font-bold">
          <div className={`p-2 rounded-xl border transition-all ${
            step === 1 ? 'bg-terracotta-50 border-terracotta-500 text-terracotta-800' : step > 1 ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-gray-50 border-gray-200 text-gray-400'
          }`}>
            <span className="block text-[10px]">{step > 1 ? '✓ Done' : 'Step 1'}</span>
            <span className="truncate block mt-0.5">{language === 'hi' ? '1. फोटो' : '1. Photo'}</span>
          </div>

          <div className={`p-2 rounded-xl border transition-all ${
            step === 2 ? 'bg-terracotta-50 border-terracotta-500 text-terracotta-800' : step > 2 ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-gray-50 border-gray-200 text-gray-400'
          }`}>
            <span className="block text-[10px]">{step > 2 ? '✓ Done' : 'Step 2'}</span>
            <span className="truncate block mt-0.5">{language === 'hi' ? '2. बोलें' : '2. Voice'}</span>
          </div>

          <div className={`p-2 rounded-xl border transition-all ${
            step === 3 ? 'bg-terracotta-50 border-terracotta-500 text-terracotta-800' : step > 3 ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-gray-50 border-gray-200 text-gray-400'
          }`}>
            <span className="block text-[10px]">{step > 3 ? '✓ Done' : 'Step 3'}</span>
            <span className="truncate block mt-0.5">{language === 'hi' ? '3. कैटलॉग' : '3. Copy'}</span>
          </div>

          <div className={`p-2 rounded-xl border transition-all ${
            step === 4 ? 'bg-terracotta-50 border-terracotta-500 text-terracotta-800' : 'bg-gray-50 border-gray-200 text-gray-400'
          }`}>
            <span className="block text-[10px]">Step 4</span>
            <span className="truncate block mt-0.5">{language === 'hi' ? '4. मूल्य' : '4. Price'}</span>
          </div>
        </div>
      </div>

      {/* --- STEP 1: PHOTO & AI IMAGE ENHANCE --- */}
      {step === 1 && (
        <div className="space-y-4 animate-in fade-in">
          <div>
            <h4 className="text-sm font-bold text-indigoCraft-600">
              {t.photo_prompt}
            </h4>
            <p className="text-xs text-gray-500 mt-0.5">
              {language === 'hi' ? 'AI अपने आप बैकग्राउंड हटाकर लाइटिंग व कंट्रास्ट सुधार देगा।' : 'AI will remove background clutter & balance studio lighting.'}
            </p>
          </div>

          {/* Preset Photo Selector */}
          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-2">
              {language === 'hi' ? 'परीक्षण हेतु तैयार शिल्प फोटो चुनें या अपलोड करें:' : 'Choose a demo craft photo or upload:'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PRESET_SAMPLE_PHOTOS.map((sample, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setPhotoUrl(sample.url);
                    setVoiceTranscript(sample.voiceText);
                    handleEnhanceImage(sample.url);
                  }}
                  className={`cursor-pointer rounded-2xl overflow-hidden border-2 transition-all p-1.5 ${
                    photoUrl === sample.url
                      ? 'border-terracotta-500 bg-terracotta-50 shadow-xs'
                      : 'border-gray-200 hover:border-terracotta-300'
                  }`}
                >
                  <img src={sample.url} alt={sample.name} className="w-full h-20 object-cover rounded-xl" />
                  <p className="text-[10px] font-bold text-indigoCraft-600 mt-1 truncate">
                    {sample.name}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* AI Image Enhancement Slider View */}
          <ImageEnhanceSlider
            originalUrl={photoUrl}
            enhancedUrl={imageEnhanceResult?.enhanced_image_url || photoUrl}
            qualityScore={imageEnhanceResult?.image_quality_score || 95}
            recommendations={imageEnhanceResult?.recommendations}
            isProcessing={isEnhancingImage}
          />

          <div className="flex items-center justify-end pt-3">
            <button
              onClick={() => {
                if (!imageEnhanceResult) {
                  handleEnhanceImage(photoUrl);
                }
                setStep(2);
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-terracotta-500 to-amber-500 text-white font-bold text-sm shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2"
            >
              <span>{language === 'hi' ? 'अगला: बोलकर बताएं →' : 'Proceed to Voice Input →'}</span>
            </button>
          </div>
        </div>
      )}

      {/* --- STEP 2: VOICE DESCRIPTION --- */}
      {step === 2 && (
        <div className="space-y-4 animate-in fade-in">
          <div>
            <h4 className="text-sm font-bold text-indigoCraft-600">
              {t.voice_prompt}
            </h4>
            <p className="text-xs text-gray-500 mt-0.5">
              {t.voice_example}
            </p>
          </div>

          {/* Voice Input Engine */}
          <div className="p-6 rounded-3xl bg-gradient-to-b from-amber-50/60 to-terracotta-50/40 border border-amber-200 shadow-inner flex flex-col items-center justify-center">
            <VoiceInputButton
              onTranscript={handleVoiceInput}
              lang={language}
              size="lg"
            />
          </div>

          {/* Structured Attributes Preview Card */}
          {voiceAttributes && (
            <div className="p-4 rounded-2xl bg-white border border-emerald-200 shadow-xs space-y-2 animate-in fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <h5 className="text-xs font-bold text-emerald-800">
                  {language === 'hi' ? 'AI द्वारा पहचानी गई उत्पाद जानकारी:' : 'AI Extracted Structured Attributes:'}
                </h5>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="bg-gray-50 p-2 rounded-xl">
                  <span className="text-[10px] text-gray-400 block">Category</span>
                  <span className="font-bold text-indigoCraft-600">{voiceAttributes.category}</span>
                </div>
                <div className="bg-gray-50 p-2 rounded-xl">
                  <span className="text-[10px] text-gray-400 block">Material</span>
                  <span className="font-bold text-indigoCraft-600">{voiceAttributes.material}</span>
                </div>
                <div className="bg-gray-50 p-2 rounded-xl">
                  <span className="text-[10px] text-gray-400 block">Craft Technique</span>
                  <span className="font-bold text-indigoCraft-600">{voiceAttributes.craft_technique}</span>
                </div>
                <div className="bg-gray-50 p-2 rounded-xl">
                  <span className="text-[10px] text-gray-400 block">Origin</span>
                  <span className="font-bold text-indigoCraft-600">{voiceAttributes.origin}</span>
                </div>
                <div className="bg-gray-50 p-2 rounded-xl">
                  <span className="text-[10px] text-gray-400 block">Batch Qty</span>
                  <span className="font-bold text-indigoCraft-600">{voiceAttributes.batch_quantity} units</span>
                </div>
                <div className="bg-gray-50 p-2 rounded-xl">
                  <span className="text-[10px] text-gray-400 block">Size / Weight</span>
                  <span className="font-bold text-indigoCraft-600">{voiceAttributes.size_dimensions}</span>
                </div>
              </div>

              {voiceAttributes.suggested_followup_question && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                  <span className="text-sm">💡</span>
                  <div>
                    <span className="font-bold">{language === 'hi' ? 'सुझाव: ' : 'Tip: '}</span>
                    <span>{language === 'hi' ? voiceAttributes.suggested_followup_question.hi : voiceAttributes.suggested_followup_question.en}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-3">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-2.5 rounded-2xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
            >
              ← Back
            </button>

            <button
              onClick={handleGenerateCatalogue}
              disabled={isGeneratingCatalogue}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-terracotta-500 to-amber-500 text-white font-bold text-sm shadow-md hover:opacity-95 transition-all flex items-center gap-2"
            >
              {isGeneratingCatalogue ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>{language === 'hi' ? 'AI कैटलॉग लिख रहा है...' : 'AI Synthesizing Catalogue...'}</span>
                </>
              ) : (
                <span>{language === 'hi' ? 'AI कैटलॉग तैयार करें →' : 'Generate AI Catalogue →'}</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* --- STEP 3: AI CATALOGUE REVIEW --- */}
      {step === 3 && catalogueData && (
        <div className="space-y-4 animate-in fade-in">
          <div>
            <h4 className="text-sm font-bold text-indigoCraft-600">
              {t.catalogue_review_title}
            </h4>
            <p className="text-xs text-gray-500 mt-0.5">
              {t.catalogue_review_sub}
            </p>
          </div>

          {/* Multilingual Tabs */}
          <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
            <button
              onClick={() => setCatalogueTab('en')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                catalogueTab === 'en' ? 'bg-slate-900 text-white shadow-xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>🇬🇧</span>
              <span>English Copy</span>
            </button>
            <button
              onClick={() => setCatalogueTab('hi')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                catalogueTab === 'hi' ? 'bg-[#B54722] text-white shadow-xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>🇮🇳</span>
              <span>हिंदी विवरण (Hindi)</span>
            </button>
            <button
              onClick={() => setCatalogueTab('b2b')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                catalogueTab === 'b2b' ? 'bg-[#9E7818] text-white shadow-xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>💼</span>
              <span>B2B Wholesale Pitch</span>
            </button>
          </div>

          {/* Form Fields for Catalogue */}
          <div className="space-y-3">
            {catalogueTab === 'en' && (
              <>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Product Title (English)</label>
                  <input
                    type="text"
                    value={catalogueData.title_en}
                    onChange={(e) => setCatalogueData({ ...catalogueData, title_en: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs text-indigoCraft-600 font-semibold focus:ring-1 focus:ring-terracotta-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Craft Story & Description (English)</label>
                  <textarea
                    rows={4}
                    value={catalogueData.description_en}
                    onChange={(e) => setCatalogueData({ ...catalogueData, description_en: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs text-gray-700 leading-relaxed focus:ring-1 focus:ring-terracotta-500 focus:outline-none"
                  />
                </div>
              </>
            )}

            {catalogueTab === 'hi' && (
              <>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">उत्पाद शीर्षक (हिंदी)</label>
                  <input
                    type="text"
                    value={catalogueData.title_hi}
                    onChange={(e) => setCatalogueData({ ...catalogueData, title_hi: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs text-indigoCraft-600 font-semibold focus:ring-1 focus:ring-terracotta-500 focus:outline-none font-devanagari"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">विस्तृत शिल्प कहानी व विवरण (हिंदी)</label>
                  <textarea
                    rows={4}
                    value={catalogueData.description_hi}
                    onChange={(e) => setCatalogueData({ ...catalogueData, description_hi: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs text-gray-700 leading-relaxed focus:ring-1 focus:ring-terracotta-500 focus:outline-none font-devanagari"
                  />
                </div>
              </>
            )}

            {catalogueTab === 'b2b' && (
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">B2B Wholesale / Bulk Export Specs</label>
                <textarea
                  rows={4}
                  value={catalogueData.b2b_description}
                  onChange={(e) => setCatalogueData({ ...catalogueData, b2b_description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-xs text-gray-700 leading-relaxed focus:ring-1 focus:ring-amber-500 focus:outline-none"
                />
              </div>
            )}

            {/* Highlights bullet chips */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Key Highlights</label>
              <div className="space-y-1">
                {catalogueData.highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-gray-700 bg-gray-50 p-2 rounded-xl">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Care Instructions */}
            <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-200">
              <label className="text-xs font-bold text-amber-900 block mb-1">
                {language === 'hi' ? 'रखरखाव निर्देश (Care Instructions)' : 'Care Instructions'}
              </label>
              <p className="text-xs text-gray-700">
                {language === 'hi' ? catalogueData.care_instructions_hi : catalogueData.care_instructions_en}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3">
            <button
              onClick={() => setStep(2)}
              className="px-4 py-2.5 rounded-2xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
            >
              ← Back
            </button>

            <button
              onClick={handleProceedToPricing}
              disabled={isCalculatingPricing}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-terracotta-500 to-amber-500 text-white font-bold text-sm shadow-md hover:opacity-95 transition-all flex items-center gap-2"
            >
              {isCalculatingPricing ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Calculating Price...</span>
                </>
              ) : (
                <span>{language === 'hi' ? 'उचित मूल्य निर्धारण पर जाएं →' : 'Proceed to AI Pricing →'}</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* --- STEP 4: EXPLAINABLE PRICING & STOCK --- */}
      {step === 4 && pricingData && (
        <div className="space-y-5 animate-in fade-in">
          <div>
            <h4 className="text-sm font-bold text-indigoCraft-600">
              {t.pricing_title}
            </h4>
            <p className="text-xs text-gray-500 mt-0.5">
              {t.pricing_sub}
            </p>
          </div>

          {/* Cost Breakdown Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] font-bold text-gray-400 block">Raw Materials</span>
              <span className="text-sm font-black text-indigoCraft-600">₹{pricingData.material_cost}</span>
            </div>
            <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] font-bold text-gray-400 block">Craft Labour</span>
              <span className="text-sm font-black text-indigoCraft-600">₹{pricingData.labour_cost}</span>
            </div>
            <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] font-bold text-gray-400 block">Packaging & Ship</span>
              <span className="text-sm font-black text-indigoCraft-600">₹{pricingData.packaging_shipping}</span>
            </div>
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
              <span className="text-[10px] font-bold text-amber-700 block">Total Base Cost</span>
              <span className="text-sm font-black text-terracotta-600">₹{pricingData.production_cost}</span>
            </div>
          </div>

          {/* AI Recommended Pricing Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* Suggested Retail (MRP) */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-terracotta-50 to-amber-50 border-2 border-terracotta-400 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-terracotta-800">
                  {t.suggested_mrp}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-terracotta-500 text-white">
                  {pricingData.artisan_margin_percent}% Margin
                </span>
              </div>

              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-2xl font-black text-indigoCraft-600">₹{customFinalPrice}</span>
                <span className="text-xs text-gray-500 line-through">
                  ₹{Math.round(customFinalPrice * 1.3)}
                </span>
              </div>

              <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                +{pricingData.artisan_profit_inr} profit per unit
              </p>

              {/* Price Customization Slider */}
              <div className="mt-3 pt-2 border-t border-terracotta-200/60">
                <div className="flex items-center justify-between text-[10px] text-gray-500 mb-1">
                  <span>Min: ₹{pricingData.market_benchmark_min}</span>
                  <span className="font-bold text-terracotta-800">Your Final Price</span>
                  <span>Max: ₹{pricingData.market_benchmark_max}</span>
                </div>
                <input
                  type="range"
                  min={pricingData.market_benchmark_min}
                  max={pricingData.market_benchmark_max}
                  step={50}
                  value={customFinalPrice}
                  onChange={(e) => setCustomFinalPrice(Number(e.target.value))}
                  className="w-full accent-terracotta-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Wholesale Price (B2B) */}
            <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigoCraft-600">
                  {t.suggested_wholesale}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigoCraft-100 text-indigoCraft-800">
                  MOQ: 15 units
                </span>
              </div>

              <div className="mt-2">
                <span className="text-2xl font-black text-indigoCraft-600">₹{pricingData.suggested_wholesale_price}</span>
                <span className="text-xs text-gray-500 ml-1">/ unit</span>
              </div>

              <p className="text-[11px] text-gray-500 mt-1">
                Guarantees 35% profit margin on volume orders.
              </p>
            </div>

          </div>

          {/* Bilingual Explainability Box */}
          <div className="p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#E8DBC0] text-xs text-gray-700 leading-relaxed">
            <p className="font-bold text-terracotta-800 mb-1">
              {language === 'hi' ? '💡 AI मूल्य स्पष्टीकरण:' : '💡 AI Price Reasoning:'}
            </p>
            <p>{language === 'hi' ? pricingData.explanation_hi : pricingData.explanation_en}</p>
          </div>

          {/* Workshop Inventory Setup */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
            <label className="text-xs font-bold text-emerald-900 block mb-1">
              {t.initial_stock}
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                max="500"
                value={initialStock}
                onChange={(e) => setInitialStock(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-28 p-2.5 rounded-xl border border-emerald-300 text-sm font-black text-emerald-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
              />
              <span className="text-xs text-emerald-800">
                {language === 'hi' ? 'तैयार नग कार्यशाला में तुरंत सूचीबद्ध होंगे' : 'Ready units added to live inventory'}
              </span>
            </div>
          </div>

          {/* Publish Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <button
              onClick={() => setStep(3)}
              className="px-4 py-2.5 rounded-2xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
            >
              ← Back
            </button>

            <button
              onClick={handlePublish}
              disabled={isPublishing}
              className="px-7 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm shadow-lg shadow-emerald-600/25 hover:opacity-95 transition-all flex items-center gap-2"
            >
              {isPublishing ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>{t.publishing}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t.publish_button}</span>
                </>
              )}
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
