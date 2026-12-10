import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { 
  aiProductUploadService, 
  calculateFairMarketPricing,
  CRAFT_PRESET_SAMPLES, 
  GOVERNMENT_SCHEMES_DATABASE 
} from '../../services/aiProductUploadService';
import { downloadEnhancedImage } from '../../services/imageEnhancementService';
import { CameraCaptureModal } from '../common/CameraCaptureModal';
import { 
  AIProductUploadAnalysis, 
  AIBackgroundScene, 
  GovernmentScheme, 
  Product,
  CraftCostInputs,
  PricingTiers
} from '../../types';
import { 
  Camera, Image as ImageIcon, Sparkles, Wand2, CheckCircle2, 
  Sliders, ArrowRight, RefreshCw, Layers, ShieldCheck, Share2, 
  Save, Eye, Award, DollarSign, Tag, Globe2, ExternalLink, 
  Copy, MessageCircle, X, ChevronDown, ChevronUp, AlertCircle, 
  Check, HelpCircle, Palette, Sparkle, Feather, Flame, Download, 
  Columns, ArrowLeftRight, TrendingUp, Info, Calculator
} from 'lucide-react';

interface AIProductUploadSectionProps {
  onProductCreated?: (product: Product) => void;
  onNavigateToProducts?: () => void;
}

export const AIProductUploadSection: React.FC<AIProductUploadSectionProps> = ({
  onProductCreated,
  onNavigateToProducts
}) => {
  const { activeArtisan, language, t, addToast, refreshAllData } = useApp();

  // File Inputs Ref
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Camera Modal State
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);

  // Studio Flow State
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingStage, setProcessingStage] = useState<number>(1);
  const [analysisData, setAnalysisData] = useState<AIProductUploadAnalysis | null>(null);
  const [activeBackgroundId, setActiveBackgroundId] = useState<string>('enhanced');
  const [currentUploadedImageUrl, setCurrentUploadedImageUrl] = useState<string | null>(null);

  // Image View Comparison Mode: 'enhanced' | 'original' | 'split'
  const [imageViewMode, setImageViewMode] = useState<'enhanced' | 'original' | 'split'>('enhanced');

  // Artisan Editable Cost Inputs (Bug 2 & Bug 3)
  const [rawMaterialName, setRawMaterialName] = useState<string>('Pure Natural Raw Material');
  const [quantityUsed, setQuantityUsed] = useState<string>('1 Unit');
  const [materialCost, setMaterialCost] = useState<number>(180);
  const [labourCost, setLabourCost] = useState<number>(220);
  const [packagingCost, setPackagingCost] = useState<number>(40);
  const [shippingCost, setShippingCost] = useState<number>(50);
  const [otherExpenses, setOtherExpenses] = useState<number>(20);
  const [desiredMargin, setDesiredMargin] = useState<number>(45);

  // Dynamic Calculated Pricing Tiers
  const [pricingTiers, setPricingTiers] = useState<PricingTiers | null>(null);

  // Form Editing State
  const [formLanguage, setFormLanguage] = useState<'en' | 'hi' | 'gu' | 'bn' | 'ta' | 'mr' | 'raj'>('en');
  const [editedTitle, setEditedTitle] = useState<string>('');
  const [editedCategory, setEditedCategory] = useState<string>('');
  const [editedCraftTechnique, setEditedCraftTechnique] = useState<string>('');
  const [editedMaterials, setEditedMaterials] = useState<string>('');
  const [editedDimensions, setEditedDimensions] = useState<string>('');
  const [editedColors, setEditedColors] = useState<string>('');
  const [editedRetailPrice, setEditedRetailPrice] = useState<number>(999);
  const [editedWholesalePrice, setEditedWholesalePrice] = useState<number>(650);
  const [editedStock, setEditedStock] = useState<number>(15);
  const [editedDescription, setEditedDescription] = useState<string>('');
  const [editedTags, setEditedTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState<string>('');

  // Action / Modal State
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [savedProduct, setSavedProduct] = useState<Product | null>(null);
  const [activeTab, setActiveTab] = useState<'preview' | 'edit' | 'schemes'>('preview');

  // Drag & drop state
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Recalculate pricing whenever any cost input or category changes
  const updatePricingCalculations = (
    mat = materialCost,
    lab = labourCost,
    pkg = packagingCost,
    shp = shippingCost,
    oth = otherExpenses,
    margin = desiredMargin,
    category = editedCategory || analysisData?.detected_category || 'Handicrafts',
    craft = editedCraftTechnique || analysisData?.craft_technique || 'Traditional Handcraft'
  ) => {
    const costInputs: CraftCostInputs = {
      raw_material_name: rawMaterialName,
      quantity_used: quantityUsed,
      material_cost: mat,
      labour_cost: lab,
      packaging_cost: pkg,
      shipping_cost: shp,
      other_expenses: oth,
      desired_margin_percent: margin
    };

    const tiers = calculateFairMarketPricing(costInputs, category, craft);
    setPricingTiers(tiers);
    setEditedRetailPrice(tiers.recommended_price);
    setEditedWholesalePrice(tiers.wholesale_price);
  };

  // Synchronize form values when analysis completes
  const populateFormData = (data: AIProductUploadAnalysis, lang: string = 'en') => {
    if (lang === 'hi') {
      setEditedTitle(data.title_hi || data.title_en);
      setEditedDescription(data.description_hi || data.description_en);
    } else if (data.title_regional && data.title_regional[lang]) {
      setEditedTitle(data.title_regional[lang]);
      setEditedDescription(data.description_regional?.[lang] || data.description_en);
    } else {
      setEditedTitle(data.title_en);
      setEditedDescription(data.description_en);
    }

    setEditedCategory(data.detected_category);
    setEditedCraftTechnique(data.craft_technique);
    setEditedMaterials(data.materials);
    setEditedDimensions(data.dimensions);
    setEditedColors(data.colors.join(', '));
    setEditedTags([...data.recommended_tags]);

    if (data.cost_inputs) {
      setRawMaterialName(data.cost_inputs.raw_material_name);
      setQuantityUsed(data.cost_inputs.quantity_used);
      setMaterialCost(data.cost_inputs.material_cost);
      setLabourCost(data.cost_inputs.labour_cost);
      setPackagingCost(data.cost_inputs.packaging_cost);
      setShippingCost(data.cost_inputs.shipping_cost);
      setOtherExpenses(data.cost_inputs.other_expenses);
      setDesiredMargin(data.cost_inputs.desired_margin_percent);
    }

    if (data.pricing_tiers) {
      setPricingTiers(data.pricing_tiers);
      setEditedRetailPrice(data.pricing_tiers.recommended_price);
      setEditedWholesalePrice(data.pricing_tiers.wholesale_price);
    } else {
      setEditedRetailPrice(data.suggested_retail_price);
      setEditedWholesalePrice(data.suggested_wholesale_price);
    }
  };

  // Language toggle handler in editable form
  const handleFormLanguageChange = (lang: 'en' | 'hi' | 'gu' | 'bn' | 'ta' | 'mr' | 'raj') => {
    setFormLanguage(lang);
    if (!analysisData) return;

    if (lang === 'hi') {
      setEditedTitle(analysisData.title_hi || analysisData.title_en);
      setEditedDescription(analysisData.description_hi || analysisData.description_en);
    } else if (analysisData.title_regional && analysisData.title_regional[lang]) {
      setEditedTitle(analysisData.title_regional[lang]);
      setEditedDescription(analysisData.description_regional?.[lang] || analysisData.description_en);
    } else {
      setEditedTitle(analysisData.title_en);
      setEditedDescription(analysisData.description_en);
    }
  };

  // Process selected image with 7-Stage Progress Pipeline
  const processImage = async (imageUrl: string, fileData?: { name?: string; size?: number }) => {
    try {
      setIsProcessing(true);
      setCurrentUploadedImageUrl(imageUrl);
      setProcessingStage(1);

      // Stage 1: Uploading & Normalizing Image
      await new Promise(r => setTimeout(r, 450));
      setProcessingStage(2);

      // Stage 2: Detecting Craft Category & Technique
      await new Promise(r => setTimeout(r, 450));
      setProcessingStage(3);

      // Stage 3: Enhancing Image & Sharpening Details
      await new Promise(r => setTimeout(r, 550));
      setProcessingStage(4);

      // Stage 4: Removing Background & Creating Studio Scenes
      await new Promise(r => setTimeout(r, 500));
      setProcessingStage(5);

      // Stage 5: Generating Multilingual Catalogue
      await new Promise(r => setTimeout(r, 450));
      setProcessingStage(6);

      // Stage 6: Calculating Price & Cost Breakdown
      await new Promise(r => setTimeout(r, 450));
      setProcessingStage(7);

      // Stage 7: Matching Government Schemes
      await new Promise(r => setTimeout(r, 400));

      const analysis = await aiProductUploadService.analyzeAndEnhanceProduct(
        imageUrl, 
        fileData, 
        {
          business_name: activeArtisan?.business_name,
          location: activeArtisan?.location,
          craft_category: activeArtisan?.craft_category
        }
      );

      setAnalysisData(analysis);
      setActiveBackgroundId('enhanced');
      setImageViewMode('enhanced');
      populateFormData(analysis, formLanguage);

      addToast(
        language === 'hi' ? '✨ AI स्टूडियो विश्लेषण पूर्ण' : '✨ AI Studio Analysis Ready',
        language === 'hi' ? `${analysis.detected_category} सफलतापूर्वक विश्लेषित (गुणवत्ता ${analysis.quality_score}/100)` : `Detected: ${analysis.detected_category} (${analysis.quality_score}/100 Quality)`,
        'success'
      );
    } catch (err: any) {
      console.error('AI Upload Error:', err);
      addToast('Upload Error', err.message || 'Failed to analyze product image', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle File Upload from Gallery Input
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      processImage(result, { name: file.name, size: file.size });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Handle Drag & Drop
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        processImage(result, { name: file.name, size: file.size });
      };
      reader.readAsDataURL(file);
    }
  };

  // Add Tag
  const handleAddTag = () => {
    if (!newTagInput.trim()) return;
    const clean = newTagInput.trim().toLowerCase().replace(/^#/, '');
    if (!editedTags.includes(clean)) {
      setEditedTags([...editedTags, clean]);
    }
    setNewTagInput('');
  };

  // Remove Tag
  const handleRemoveTag = (tagToRemove: string) => {
    setEditedTags(editedTags.filter(t => t !== tagToRemove));
  };

  // Download Enhanced Photo Handler
  const handleDownloadEnhanced = () => {
    const downloadUrl = analysisData?.enhanced_image_data_url || activeImageUrl;
    if (!downloadUrl) return;
    downloadEnhancedImage(downloadUrl, `${(editedTitle || 'rupkala_craft').toLowerCase().replace(/\s+/g, '_')}_enhanced.jpg`);
    addToast(
      language === 'hi' ? '📥 फोटो डाउनलोड शुरू' : '📥 Photo Downloaded',
      language === 'hi' ? 'उच्च-गुणवत्ता संवर्धित फोटो आपके डिवाइस में सुरक्षित हो गई है।' : 'High-definition enhanced craft photo saved to your device.',
      'success'
    );
  };

  // Active Background Scene
  const activeScene = analysisData?.background_scenes.find(s => s.id === activeBackgroundId) || analysisData?.background_scenes[0];
  const activeImageUrl = activeScene?.url || currentUploadedImageUrl || '';
  const originalImageUrl = analysisData?.background_scenes.find(s => s.id === 'original')?.url || currentUploadedImageUrl || '';

  // 1. Action: Save as Draft
  const handleSaveDraft = async () => {
    if (!activeArtisan || !analysisData) return;
    try {
      setIsSavingDraft(true);
      const draftPayload: Partial<Product> & { initial_stock?: number } = {
        artisan_id: activeArtisan.id,
        title_en: editedTitle || analysisData.title_en,
        title_hi: analysisData.title_hi,
        short_desc_en: analysisData.short_desc_en,
        short_desc_hi: analysisData.short_desc_hi,
        description_en: editedDescription || analysisData.description_en,
        description_hi: analysisData.description_hi,
        b2b_description: `Direct artisan batch available from ${activeArtisan.business_name}. Custom specifications supported.`,
        category: editedCategory || analysisData.detected_category,
        category_hi: analysisData.detected_category_hi,
        craft_technique: editedCraftTechnique || analysisData.craft_technique,
        craft_technique_hi: analysisData.craft_technique_hi,
        material: editedMaterials || analysisData.materials,
        material_hi: analysisData.materials_hi,
        color: editedColors || analysisData.colors.join(', '),
        dimensions: editedDimensions || analysisData.dimensions,
        weight: analysisData.estimated_weight,
        origin: `${activeArtisan.location}, ${activeArtisan.state}`,
        base_cost: pricingTiers?.total_production_cost || analysisData.production_cost,
        suggested_retail_price: editedRetailPrice,
        final_price: editedRetailPrice,
        wholesale_price: editedWholesalePrice,
        min_wholesale_qty: 5,
        highlights: analysisData.highlights,
        tags: editedTags,
        care_instructions_en: 'Handle with care. Clean using soft dry cloth.',
        care_instructions_hi: 'मुलायम सूखे कपड़े से साफ करें।',
        status: 'DRAFT',
        moderation_status: 'PENDING',
        primary_image_url: activeImageUrl,
        enhanced_image_url: analysisData.enhanced_image_data_url || activeImageUrl,
        image_quality_score: analysisData.quality_score,
        initial_stock: editedStock
      };

      const newProd = await api.createProduct(draftPayload);
      setSavedProduct(newProd);
      await refreshAllData();
      if (onProductCreated) onProductCreated(newProd);

      addToast(
        language === 'hi' ? '💾 ड्राफ्ट सुरक्षित किया गया' : '💾 Draft Saved Successfully',
        language === 'hi' ? 'उत्पाद ड्राफ्ट सूची में जोड़ दिया गया है' : `"${draftPayload.title_en}" saved to drafts`,
        'success'
      );
    } catch (err: any) {
      console.error('Failed saving draft:', err);
      addToast('Draft Error', err.message || 'Failed to save product draft', 'error');
    } finally {
      setIsSavingDraft(false);
    }
  };

  // 2. Action: Publish to Marketplace
  const handlePublishMarketplace = async () => {
    if (!activeArtisan || !analysisData) return;
    try {
      setIsPublishing(true);
      const publishPayload: Partial<Product> & { initial_stock?: number } = {
        artisan_id: activeArtisan.id,
        title_en: editedTitle || analysisData.title_en,
        title_hi: analysisData.title_hi,
        short_desc_en: analysisData.short_desc_en,
        short_desc_hi: analysisData.short_desc_hi,
        description_en: editedDescription || analysisData.description_en,
        description_hi: analysisData.description_hi,
        b2b_description: `Direct artisan batch available from ${activeArtisan.business_name}. Custom specifications supported.`,
        category: editedCategory || analysisData.detected_category,
        category_hi: analysisData.detected_category_hi,
        craft_technique: editedCraftTechnique || analysisData.craft_technique,
        craft_technique_hi: analysisData.craft_technique_hi,
        material: editedMaterials || analysisData.materials,
        material_hi: analysisData.materials_hi,
        color: editedColors || analysisData.colors.join(', '),
        dimensions: editedDimensions || analysisData.dimensions,
        weight: analysisData.estimated_weight,
        origin: `${activeArtisan.location}, ${activeArtisan.state}`,
        base_cost: pricingTiers?.total_production_cost || analysisData.production_cost,
        suggested_retail_price: editedRetailPrice,
        final_price: editedRetailPrice,
        wholesale_price: editedWholesalePrice,
        min_wholesale_qty: 5,
        highlights: analysisData.highlights,
        tags: editedTags,
        care_instructions_en: 'Handle with care. Clean using soft dry cloth.',
        care_instructions_hi: 'मुलायम सूखे कपड़े से साफ करें।',
        status: 'ACTIVE',
        moderation_status: 'APPROVED',
        primary_image_url: activeImageUrl,
        enhanced_image_url: analysisData.enhanced_image_data_url || activeImageUrl,
        image_quality_score: analysisData.quality_score,
        initial_stock: editedStock
      };

      const newProd = await api.createProduct(publishPayload);
      setSavedProduct(newProd);
      await refreshAllData();
      if (onProductCreated) onProductCreated(newProd);

      addToast(
        language === 'hi' ? '🚀 बाज़ार में प्रकाशित!' : '🚀 Published to Marketplace!',
        language === 'hi' ? 'आपका उत्पाद अब सीधे ग्राहकों के लिए लाइव है।' : `"${publishPayload.title_en}" is now live on Rupkala Storefront!`,
        'success'
      );
    } catch (err: any) {
      console.error('Failed publishing product:', err);
      addToast('Publish Error', err.message || 'Failed to publish to marketplace', 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  // Reset Studio
  const handleReset = () => {
    setAnalysisData(null);
    setCurrentUploadedImageUrl(null);
    setActiveBackgroundId('enhanced');
    setSavedProduct(null);
    setPricingTiers(null);
  };

  // Get share URL and message
  const shareTitle = editedTitle || analysisData?.title_en || 'Handcrafted Heritage Art';
  const sharePrice = editedRetailPrice || 999;
  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/?product=${savedProduct?.id || 'demo'}` : 'https://rupkala.in';
  const whatsappText = encodeURIComponent(
    `Namaste! 🙏 Look at this authentic handcrafted craft from our workshop:\n\n✨ *${shareTitle}*\n💰 Price: ₹${sharePrice}\n🧵 Craft: ${editedCraftTechnique || 'Traditional Indian Handcraft'}\n\n👉 View & Order direct on Rupkala:\n${shareUrl}`
  );

  return (
    <div className="space-y-6">
      
      {/* Hidden File Inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Live Camera Modal (Bug 1 Fix) */}
      <CameraCaptureModal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
        onCapture={(dataUrl) => processImage(dataUrl, { name: 'artisan_camera_capture.jpg' })}
        onFallbackToGallery={() => galleryInputRef.current?.click()}
        language={language}
      />

      {/* ========================================================= */}
      {/* 1. HERO ENTRY UPLOAD CARD */}
      {/* ========================================================= */}
      {!analysisData && !isProcessing && (
        <div 
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative rounded-3xl transition-all duration-300 overflow-hidden ${
            isDragging 
              ? 'border-2 border-dashed border-antiqueGold-500 bg-amber-50/90 scale-[1.01] shadow-2xl' 
              : 'heritage-card p-6 sm:p-8 border-2 border-antiqueGold-300/80 shadow-xl'
          }`}
        >
          {/* Subtle Royal jaali motif corner accents */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-radial from-antiqueGold-400/15 via-transparent to-transparent pointer-events-none" />
          <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-radial from-maroon-700/10 via-transparent to-transparent pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            
            {/* Left Narrative */}
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-100 to-amber-50 text-maroon-900 border border-antiqueGold-400/60 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-antiqueGold-600 animate-pulse" />
                <span className="text-xs font-black tracking-wide font-marcellus">
                  {language === 'hi' ? 'AI उत्पाद अपलोड एवं संवर्धन स्टूडियो' : 'AI Product Upload & Studio'}
                </span>
                <span className="bg-forestGreen-700 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  v2.0
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black font-marcellus text-maroon-950 tracking-tight">
                {language === 'hi'
                  ? 'फोटो खींचें → AI बनाएगा बाज़ार-तैयार लिस्टिंग ✨'
                  : 'Capture Photo → AI Creates Marketplace Ready Listing ✨'
                }
              </h2>

              <p className="text-xs sm:text-sm text-charcoal-700 max-w-xl leading-relaxed">
                {language === 'hi'
                  ? 'अपनी कार्यशाला की सामान्य फोटो अपलोड करें। रूपकला AI छवि की स्पष्टता बढ़ाएगा, 4 स्टूडियो दृश्य बनाएगा, आपकी वास्तविक लागत के आधार पर पारदर्शी मूल्य तय करेगा और सरकारी योजनाओं से जोड़ेगा।'
                  : 'Capture or upload a raw workshop photo. Rupkala AI enhances image sharpness, composites studio scenes, calculates fair market pricing from your actual costs, and matches Government artisan schemes.'
                }
              </p>
            </div>

            {/* Right: Two Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full md:w-auto shrink-0">
              
              {/* Button 1: Capture Photo (Opens Live Camera) */}
              <button
                type="button"
                id="btn-capture-photo"
                onClick={() => setIsCameraModalOpen(true)}
                className="w-full sm:w-auto flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-maroon-900 via-maroon-800 to-terracotta-800 hover:from-maroon-950 hover:to-terracotta-900 text-white font-black text-sm shadow-xl shadow-maroon-900/20 hover:shadow-maroon-900/30 hover:scale-[1.02] active:scale-98 transition-all border border-antiqueGold-400/50 cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center group-hover:rotate-6 transition-transform">
                  <Camera className="w-5 h-5 text-antiqueGold-300" />
                </div>
                <div className="text-left">
                  <div className="text-xs text-antiqueGold-200 font-medium">
                    {language === 'hi' ? 'कैमरे से फोटो लें' : 'Device Camera'}
                  </div>
                  <div className="text-sm font-black tracking-wide">
                    📷 {language === 'hi' ? 'फोटो खींचें' : 'Capture Photo'}
                  </div>
                </div>
              </button>

              {/* Button 2: Upload from Gallery */}
              <button
                type="button"
                id="btn-upload-gallery"
                onClick={() => galleryInputRef.current?.click()}
                className="w-full sm:w-auto flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-white hover:bg-amber-50/80 text-maroon-950 font-black text-sm shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-98 transition-all border-2 border-antiqueGold-400/80 cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center group-hover:-rotate-6 transition-transform">
                  <ImageIcon className="w-5 h-5 text-maroon-800" />
                </div>
                <div className="text-left">
                  <div className="text-xs text-charcoal-500 font-medium">
                    {language === 'hi' ? 'गैलरी / फाइल से चुनें' : 'Device Storage'}
                  </div>
                  <div className="text-sm font-black tracking-wide text-maroon-900">
                    🖼️ {language === 'hi' ? 'गैलरी से अपलोड' : 'Upload from Gallery'}
                  </div>
                </div>
              </button>

            </div>

          </div>

          {/* Quick Preset Sample Shortcuts */}
          <div className="mt-6 pt-5 border-t border-antiqueGold-200/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-charcoal-600">
              <Sparkle className="w-3.5 h-3.5 text-antiqueGold-600" />
              <span>{language === 'hi' ? 'या तुरंत आज़माएं (Quick Sample):' : 'Or try sample craft preset:'}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {CRAFT_PRESET_SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  onClick={() => processImage(sample.url, { name: sample.id })}
                  className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100/90 text-maroon-900 text-xs font-bold border border-antiqueGold-300 hover:border-maroon-600 shadow-2xs transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <span>
                    {sample.id.includes('tea') ? '🫖' : sample.id.includes('saree') ? '🥻' : sample.id.includes('pottery') ? '🏺' : sample.id.includes('brass') ? '🪔' : '🪵'}
                  </span>
                  <span>{language === 'hi' ? sample.name_hi : sample.name}</span>
                </button>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ========================================================= */}
      {/* 2. LOADING ANIMATION (7-Step Transparent Progress Pipeline) */}
      {/* ========================================================= */}
      {isProcessing && (
        <div className="heritage-card p-6 sm:p-8 rounded-3xl border-2 border-antiqueGold-400 shadow-2xl relative overflow-hidden text-center animate-in fade-in duration-300">
          
          <div className="max-w-lg mx-auto space-y-6">
            
            {/* Spinning AI Orb */}
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-antiqueGold-400 via-maroon-600 to-amber-300 animate-spin blur-md opacity-70" />
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white flex items-center justify-center shadow-inner border border-antiqueGold-300">
                <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-maroon-800 animate-pulse" />
              </div>
            </div>

            {/* Main Status Text */}
            <div className="space-y-1.5">
              <h3 className="text-xl sm:text-2xl font-black font-marcellus text-maroon-950">
                {language === 'hi'
                  ? 'AI आपके उत्पाद का विश्लेषण और संवर्धन कर रहा है...'
                  : 'AI is analyzing and enhancing your handcrafted product...'
                }
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-600">
                {language === 'hi'
                  ? 'कृपया कुछ क्षण प्रतीक्षा करें। 7-चरणीय प्रसंस्करण प्रगति पर है।'
                  : 'Please wait a moment while we process image pixels, detect craft, and structure the listing.'
                }
              </p>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-amber-100 rounded-full h-2.5 overflow-hidden border border-antiqueGold-300">
              <div 
                className="bg-gradient-to-r from-maroon-800 via-antiqueGold-500 to-forestGreen-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${Math.round((processingStage / 7) * 100)}%` }}
              />
            </div>
            <div className="text-[11px] font-bold text-maroon-900 text-right">
              {Math.round((processingStage / 7) * 100)}% Complete
            </div>

            {/* 7-Step Progress Pipeline */}
            <div className="space-y-2 text-left bg-amber-50/70 p-4 rounded-2xl border border-antiqueGold-300/80">
              {[
                { step: 1, en: 'Uploading Image & Loading Canvas Pixels', hi: '1. फोटो अपलोड एवं कैनवास पिक्सल लोडिंग' },
                { step: 2, en: 'Detecting Craft Category & Artisan Technique', hi: '2. शिल्प श्रेणी एवं कारीगरी तकनीक की पहचान' },
                { step: 3, en: 'Enhancing Image & Sharpening Fine Textures', hi: '3. चमक, कंट्रास्ट और नक्काशी विवरण संवर्धन (Unsharp Mask)' },
                { step: 4, en: 'Removing Background & Generating 4 Studio Scenes', hi: '4. बैकग्राउंड हटाना एवं 4 स्टूडियो दृश्य निर्माण' },
                { step: 5, en: 'Generating Multilingual SEO Catalogue & Stories', hi: '5. बहुभाषी SEO विवरण एवं कला कहानी निर्माण' },
                { step: 6, en: 'Calculating Production Cost & Market Benchmarks', hi: '6. निर्माण लागत एवं बाज़ार मूल्य बेंचमार्क गणना' },
                { step: 7, en: 'Matching Government Schemes & Subsidies', hi: '7. उपयुक्त सरकारी योजनाओं एवं सब्सिडी का मिलान' }
              ].map((item) => {
                const isDone = processingStage > item.step;
                const isCurrent = processingStage === item.step;

                return (
                  <div key={item.step} className="flex items-center gap-3 text-xs">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 transition-colors ${
                      isDone 
                        ? 'bg-forestGreen-700 text-white' 
                        : isCurrent 
                          ? 'bg-maroon-800 text-white animate-pulse ring-2 ring-antiqueGold-400' 
                          : 'bg-charcoal-200 text-charcoal-600'
                    }`}>
                      {isDone ? '✓' : item.step}
                    </div>
                    <span className={`transition-colors ${
                      isCurrent 
                        ? 'text-maroon-950 font-black' 
                        : isDone 
                          ? 'text-forestGreen-900 font-semibold' 
                          : 'text-charcoal-400'
                    }`}>
                      {language === 'hi' ? item.hi : item.en}
                    </span>
                  </div>
                );
              })}
            </div>

          </div>

        </div>
      )}

      {/* ========================================================= */}
      {/* 3. AI STUDIO WORKSPACE */}
      {/* ========================================================= */}
      {analysisData && !isProcessing && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-400">
          
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-3xl bg-gradient-to-r from-maroon-950 via-maroon-900 to-charcoal-900 text-white shadow-lg border border-antiqueGold-400/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-antiqueGold-400/20 border border-antiqueGold-400 flex items-center justify-center text-xl">
                ✨
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-black font-marcellus text-parchment-100">
                    {language === 'hi' ? 'AI उत्पाद स्टूडियो' : 'AI Product Studio'}
                  </h3>
                  <span className="text-[11px] font-bold bg-forestGreen-800 text-emerald-200 px-2 py-0.5 rounded-full border border-forestGreen-500">
                    Quality: {analysisData.quality_score}/100 ✓
                  </span>
                </div>
                <p className="text-xs text-antiqueGold-200/90">
                  {editedCategory || analysisData.detected_category} • {editedCraftTechnique || analysisData.craftsmanship_style}
                </p>
              </div>
            </div>

            {/* Header Buttons: Retake, Download Enhanced, Reset */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleDownloadEnhanced}
                className="px-3 py-1.5 rounded-xl bg-forestGreen-800 hover:bg-forestGreen-700 text-xs font-bold text-white border border-forestGreen-400/50 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                title={language === 'hi' ? 'संवर्धित फोटो डाउनलोड करें' : 'Download Enhanced HD Photo'}
              >
                <Download className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'फोटो डाउनलोड' : 'Download Photo'}</span>
              </button>

              <button
                onClick={() => setIsCameraModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white border border-white/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-antiqueGold-300" />
                <span>{language === 'hi' ? 'नई फोटो लें' : 'Retake Photo'}</span>
              </button>

              <button
                onClick={handleReset}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white border border-white/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'रीसेट' : 'Reset'}</span>
              </button>
            </div>
          </div>

          {/* Missing AI Dependency Alert Banner (when GEMINI_API_KEY is not configured) */}
          {analysisData.gemini_warning && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 text-charcoal-800 flex items-start gap-3 shadow-xs animate-in fade-in duration-300">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <div className="font-black text-maroon-950 flex items-center gap-2">
                  <span>{language === 'hi' ? 'सूचना: बाह्य AI मॉडल निर्भरता (Gemini Vision)' : 'External AI Dependency Notice (Gemini 1.5 Flash Vision)'}</span>
                  <span className="text-[10px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full font-bold">Unconfigured Key</span>
                </div>
                <p className="text-charcoal-700 leading-relaxed">
                  {analysisData.gemini_warning}
                </p>
                <p className="text-[11px] text-maroon-800 font-semibold">
                  {language === 'hi' 
                    ? '💡 लाइव पिक्सल संवर्धन (Unsharp Mask), 4 स्टूडियो दृश्य, एवं वास्तविक लागत-आधारित मूल्य निर्धारण पूर्णतः सक्रिय हैं। आप नीचे दिए गए फ़ॉर्म में सभी विवरण संपादित कर सकते हैं।' 
                    : '💡 Live client-side pixel enhancement (Unsharp Mask), 4 studio compositions, and transparent cost-based pricing are active. You can edit all craft details in the form below.'}
                </p>
              </div>
            </div>
          )}

          {/* Studio Tabs Navigation */}
          <div className="flex items-center justify-between border-b border-antiqueGold-300/80 pb-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'preview'
                    ? 'bg-maroon-900 text-white shadow-md'
                    : 'bg-white/80 text-charcoal-700 hover:bg-amber-50 border border-antiqueGold-300'
                }`}
              >
                <Eye className="w-4 h-4 text-antiqueGold-400" />
                <span>{language === 'hi' ? '1. फोटो संवर्धन व पूर्वावलोकन' : '1. Image Studio & Preview'}</span>
              </button>

              <button
                onClick={() => setActiveTab('edit')}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'edit'
                    ? 'bg-maroon-900 text-white shadow-md'
                    : 'bg-white/80 text-charcoal-700 hover:bg-amber-50 border border-antiqueGold-300'
                }`}
              >
                <Calculator className="w-4 h-4 text-antiqueGold-400" />
                <span>{language === 'hi' ? '2. लागत, मूल्य एवं विवरण' : '2. Costs, Pricing & Details'}</span>
              </button>

              <button
                onClick={() => setActiveTab('schemes')}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'schemes'
                    ? 'bg-maroon-900 text-white shadow-md'
                    : 'bg-white/80 text-charcoal-700 hover:bg-amber-50 border border-antiqueGold-300'
                }`}
              >
                <Award className="w-4 h-4 text-antiqueGold-400" />
                <span>{language === 'hi' ? '3. सरकारी योजनाएं' : '3. Govt Schemes'}</span>
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              </button>
            </div>
          </div>

          {/* ========================================================= */}
          {/* TAB 1: PREVIEW, SIDE-BY-SIDE IMAGE COMPARISON & BACKGROUNDS */}
          {/* ========================================================= */}
          {activeTab === 'preview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column (7 cols): Main View with Comparison Toggle */}
              <div className="lg:col-span-7 space-y-4">
                
                {/* View Comparison Mode Selector Bar */}
                <div className="flex items-center justify-between p-2 rounded-2xl bg-amber-50 border border-antiqueGold-300 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-maroon-900">
                    <Wand2 className="w-4 h-4 text-antiqueGold-600" />
                    <span>{language === 'hi' ? 'फोटो दृश्य मोड:' : 'Image View Mode:'}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setImageViewMode('enhanced')}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        imageViewMode === 'enhanced'
                          ? 'bg-maroon-900 text-white shadow-xs'
                          : 'bg-white text-charcoal-700 hover:bg-amber-100 border border-antiqueGold-300'
                      }`}
                    >
                      <Sparkles className="w-3 h-3 text-amber-300" />
                      <span>{language === 'hi' ? '✨ AI संवर्धित' : '✨ Enhanced'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setImageViewMode('original')}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        imageViewMode === 'original'
                          ? 'bg-maroon-900 text-white shadow-xs'
                          : 'bg-white text-charcoal-700 hover:bg-amber-100 border border-antiqueGold-300'
                      }`}
                    >
                      <Camera className="w-3 h-3 text-charcoal-500" />
                      <span>{language === 'hi' ? '📷 मूल फोटो' : '📷 Original'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setImageViewMode('split')}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        imageViewMode === 'split'
                          ? 'bg-maroon-900 text-white shadow-xs'
                          : 'bg-white text-charcoal-700 hover:bg-amber-100 border border-antiqueGold-300'
                      }`}
                    >
                      <Columns className="w-3 h-3 text-antiqueGold-600" />
                      <span>{language === 'hi' ? '↔️ तुलना (Side-by-Side)' : '↔️ Side-by-Side'}</span>
                    </button>
                  </div>
                </div>

                {/* Main Image Display Box */}
                <div className="heritage-card p-4 rounded-3xl border-2 border-antiqueGold-400 overflow-hidden relative group">
                  
                  {/* Single View (Enhanced or Original) */}
                  {imageViewMode !== 'split' && (
                    <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden bg-charcoal-900 flex items-center justify-center shadow-inner">
                      <img
                        src={imageViewMode === 'original' ? originalImageUrl : activeImageUrl}
                        alt={editedTitle}
                        className="w-full h-full object-contain transition-all duration-300"
                      />

                      {/* Mode Badge */}
                      <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-xl border border-white/20 font-bold flex items-center gap-1.5">
                        <span>{imageViewMode === 'original' ? '📷 Original Raw Photo' : activeScene?.icon}</span>
                        <span>{imageViewMode === 'original' ? (language === 'hi' ? 'मूल कार्यशाला फोटो' : 'Original Capture') : (language === 'hi' ? activeScene?.name_hi : activeScene?.name)}</span>
                      </div>

                      <div className="absolute top-3 right-3 bg-forestGreen-900/90 backdrop-blur-md text-emerald-200 text-xs px-2.5 py-1.5 rounded-xl border border-forestGreen-500 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>AI Score {analysisData.quality_score}%</span>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 bg-maroon-950/85 backdrop-blur-md text-parchment-200 text-[11px] p-2 rounded-xl border border-antiqueGold-400/40 flex items-center justify-between">
                        <span>{imageViewMode === 'original' ? 'Raw photo before AI texture sharpening & lighting normalization' : activeScene?.description}</span>
                        <button
                          type="button"
                          onClick={handleDownloadEnhanced}
                          className="text-antiqueGold-300 hover:text-white font-bold flex items-center gap-1 cursor-pointer shrink-0 ml-2"
                        >
                          <Download className="w-3 h-3" />
                          <span>Download</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Side-by-Side Comparison View (Bug 4 Fix) */}
                  {imageViewMode === 'split' && (
                    <div className="grid grid-cols-2 gap-2 aspect-4/3 w-full rounded-2xl overflow-hidden bg-charcoal-950 p-2 shadow-inner">
                      
                      {/* Left: Original */}
                      <div className="relative w-full h-full rounded-xl overflow-hidden bg-charcoal-900 flex items-center justify-center border border-white/10">
                        <img
                          src={originalImageUrl}
                          alt="Original"
                          className="w-full h-full object-contain"
                        />
                        <div className="absolute top-2 left-2 bg-black/80 backdrop-blur-xs text-white text-[10px] px-2 py-1 rounded-md font-bold border border-white/20">
                          📷 Before (Original)
                        </div>
                      </div>

                      {/* Right: Enhanced */}
                      <div className="relative w-full h-full rounded-xl overflow-hidden bg-charcoal-900 flex items-center justify-center border border-antiqueGold-400">
                        <img
                          src={analysisData.enhanced_image_data_url || activeImageUrl}
                          alt="Enhanced"
                          className="w-full h-full object-contain"
                        />
                        <div className="absolute top-2 left-2 bg-forestGreen-900/90 backdrop-blur-xs text-emerald-200 text-[10px] px-2 py-1 rounded-md font-bold border border-forestGreen-500 flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5 text-amber-300" />
                          <span>✨ After (AI Sharpened)</span>
                        </div>

                        <div className="absolute bottom-2 right-2">
                          <button
                            type="button"
                            onClick={handleDownloadEnhanced}
                            className="bg-antiqueGold-500 hover:bg-antiqueGold-600 text-maroon-950 text-[10px] font-bold px-2 py-1 rounded-md shadow-md flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>Save HD</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  )}

                </div>

                {/* 6 Studio Scene Variations */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black text-maroon-900 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-antiqueGold-600" />
                      <span>{language === 'hi' ? 'AI बैकग्राउंड और दृश्य विकल्प चुनें:' : 'Select AI Background Scene Variation:'}</span>
                    </span>
                    <span className="text-[11px] text-charcoal-500">
                      {language === 'hi' ? 'क्लिक करके प्राथमिक फोटो बनाएं' : 'Click to set as listing hero'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {analysisData.background_scenes.map((scene) => {
                      const isSelected = activeBackgroundId === scene.id;
                      return (
                        <button
                          key={scene.id}
                          onClick={() => {
                            setActiveBackgroundId(scene.id);
                            if (imageViewMode === 'original' && scene.id !== 'original') {
                              setImageViewMode('enhanced');
                            }
                          }}
                          className={`p-2 rounded-2xl text-left transition-all border-2 cursor-pointer flex flex-col items-center text-center ${
                            isSelected
                              ? 'bg-amber-100 border-maroon-800 shadow-md scale-102 ring-2 ring-antiqueGold-400'
                              : 'bg-white border-antiqueGold-200 hover:border-antiqueGold-400 hover:bg-amber-50/50'
                          }`}
                        >
                          <span className="text-xl mb-1">{scene.icon}</span>
                          <span className="text-[11px] font-black text-maroon-950 leading-tight">
                            {language === 'hi' ? scene.name_hi.split(' ')[0] : scene.name}
                          </span>
                          {isSelected && (
                            <span className="text-[9px] font-bold text-forestGreen-800 bg-forestGreen-100 px-1.5 rounded mt-1">
                              Active ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Right Column (5 cols): Live Listing Card Preview */}
              <div className="lg:col-span-5 space-y-4">
                
                <div className="heritage-card p-5 sm:p-6 rounded-3xl border-2 border-antiqueGold-400 space-y-4 shadow-lg">
                  
                  <div className="flex items-center justify-between border-b border-antiqueGold-200/80 pb-3">
                    <span className="text-xs font-black text-maroon-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-antiqueGold-600" />
                      <span>{language === 'hi' ? 'ग्राहक स्टोर पूर्वावलोकन' : 'Live Storefront Preview'}</span>
                    </span>
                    <span className="text-xs text-forestGreen-800 font-bold bg-forestGreen-50 px-2 py-0.5 rounded-full border border-forestGreen-200">
                      Marketplace Ready
                    </span>
                  </div>

                  {/* Category & Origin */}
                  <div className="flex items-center justify-between text-xs text-charcoal-600">
                    <span className="font-bold text-maroon-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-antiqueGold-300">
                      {editedCategory || analysisData.detected_category}
                    </span>
                    <span>{activeArtisan?.location}, {activeArtisan?.state}</span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base sm:text-lg font-black font-marcellus text-maroon-950 leading-snug">
                    {editedTitle || analysisData.title_en}
                  </h3>

                  {/* Craft Technique & Material */}
                  <div className="p-3 rounded-2xl bg-parchment-100/80 border border-antiqueGold-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-charcoal-500">{language === 'hi' ? 'शिल्प तकनीक:' : 'Technique:'}</span>
                      <span className="font-bold text-maroon-900">{editedCraftTechnique || analysisData.craft_technique}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-charcoal-500">{language === 'hi' ? 'सामग्री:' : 'Materials:'}</span>
                      <span className="font-bold text-maroon-900">{editedMaterials || analysisData.materials}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-charcoal-500">{language === 'hi' ? 'अनुमानित आयाम:' : 'Dimensions:'}</span>
                      <span className="font-bold text-maroon-900">{editedDimensions || analysisData.dimensions}</span>
                    </div>
                  </div>

                  {/* Description Preview */}
                  <p className="text-xs text-charcoal-700 leading-relaxed line-clamp-3">
                    {editedDescription || analysisData.description_en}
                  </p>

                  {/* Pricing Breakdown Card */}
                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 to-parchment-100 border border-antiqueGold-300 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-charcoal-500">
                          {language === 'hi' ? 'सुझाया गया खुदरा मूल्य (MRP)' : 'Recommended Retail Price'}
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-black text-maroon-900 font-marcellus">
                            ₹{editedRetailPrice}
                          </span>
                          <span className="text-[11px] font-bold text-forestGreen-700">
                            ({pricingTiers?.actual_margin_percent || analysisData.margin_percent}% margin)
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-[10px] text-charcoal-500 font-medium">Wholesale B2B</div>
                        <div className="text-sm font-black text-terracotta-800">
                          ₹{editedWholesalePrice}
                        </div>
                      </div>
                    </div>

                    {/* Non-random Market Pricing Notice */}
                    <div className="text-[10px] text-charcoal-600 bg-white/80 p-2 rounded-xl border border-antiqueGold-200/80 flex items-start gap-1.5">
                      <Info className="w-3.5 h-3.5 text-antiqueGold-600 shrink-0 mt-0.5" />
                      <span>
                        {pricingTiers?.explanation || 'This price is based on production cost + current market trends.'}
                      </span>
                    </div>
                  </div>

                  {/* Tags Pill */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {editedTags.slice(0, 5).map((t, i) => (
                      <span key={i} className="text-[10px] font-bold text-maroon-900 bg-amber-100/70 px-2 py-0.5 rounded-md border border-antiqueGold-300">
                        #{t}
                      </span>
                    ))}
                  </div>

                  {/* Matched Scheme Pill Teaser */}
                  <div 
                    onClick={() => setActiveTab('schemes')}
                    className="p-2.5 rounded-xl bg-forestGreen-50 hover:bg-forestGreen-100 text-forestGreen-900 text-xs border border-forestGreen-300 flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <Award className="w-4 h-4 text-forestGreen-700" />
                      <span>{language === 'hi' ? '3 सरकारी योजनाएं पात्र हैं' : '3 Matching Govt Schemes Available'}</span>
                    </div>
                    <span className="text-[11px] font-bold text-maroon-800 underline">
                      {language === 'hi' ? 'देखें →' : 'View →'}
                    </span>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: EDITABLE FORM WITH ARTISAN COST & PRICING ENGINE */}
          {/* ========================================================= */}
          {activeTab === 'edit' && (
            <div className="heritage-card p-6 sm:p-8 rounded-3xl border-2 border-antiqueGold-400 space-y-8 shadow-lg">
              
              {/* SECTION A: ARTISAN COST INPUTS (Fix for Bug 2 & Bug 3) */}
              <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-amber-50/90 via-amber-100/40 to-parchment-100 border-2 border-antiqueGold-400 space-y-5">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-antiqueGold-300/80 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-maroon-900 text-antiqueGold-300 flex items-center justify-center font-bold">
                      <Calculator className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm sm:text-base font-black font-marcellus text-maroon-950">
                        {language === 'hi' ? '🎨 कारीगर वास्तविक लागत एवं पारदर्शी मूल्य निर्धारण' : '🎨 Artisan Production Costs & Fair Market Pricing'}
                      </h4>
                      <p className="text-[11px] text-charcoal-600">
                        {language === 'hi' 
                          ? 'AI कोई मनमाना मूल्य नहीं बनाता — अपनी वास्तविक लागत दर्ज करें, AI बाजार के अनुसार उचित मूल्य सुझाएगा।'
                          : 'AI never assumes costs — enter your actual workshop expenses below to get fair, market-tested pricing.'}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-forestGreen-800 bg-forestGreen-100 px-2.5 py-1 rounded-full border border-forestGreen-300 self-start sm:self-auto">
                    Confidence: {analysisData.quality_score}%
                  </span>
                </div>

                {/* Grid of 6 Cost Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  
                  {/* 1. Raw Material Name & Batch */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-maroon-950">
                      {language === 'hi' ? 'कच्चा माल (Raw Material Name)' : 'Raw Material Used'}
                    </label>
                    <input
                      type="text"
                      value={rawMaterialName}
                      onChange={(e) => {
                        setRawMaterialName(e.target.value);
                        setEditedMaterials(e.target.value);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-antiqueGold-300 text-xs font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                      placeholder="e.g. Alluvial River Clay / Pure Silk"
                    />
                  </div>

                  {/* 2. Quantity / Units per Batch */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-maroon-950">
                      {language === 'hi' ? 'मात्रा / बैच (Quantity Used)' : 'Quantity / Batch Size'}
                    </label>
                    <input
                      type="text"
                      value={quantityUsed}
                      onChange={(e) => setQuantityUsed(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-antiqueGold-300 text-xs font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                      placeholder="e.g. 1 Unit / 10 Pieces"
                    />
                  </div>

                  {/* 3. Raw Material Cost (₹) */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-maroon-950 flex items-center justify-between">
                      <span>{language === 'hi' ? 'कच्चा माल लागत (Material Cost ₹)' : 'Material Cost (₹)'}</span>
                      <span className="text-[10px] text-maroon-800 font-black">₹{materialCost}</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400 font-bold text-xs">₹</span>
                      <input
                        type="number"
                        min="0"
                        value={materialCost}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setMaterialCost(val);
                          updatePricingCalculations(val, labourCost, packagingCost, shippingCost, otherExpenses, desiredMargin);
                        }}
                        className="w-full pl-7 pr-3 py-2 rounded-xl bg-white border border-antiqueGold-300 text-xs font-bold text-maroon-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                      />
                    </div>
                  </div>

                  {/* 4. Craft Labour Cost (₹) */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-maroon-950 flex items-center justify-between">
                      <span>{language === 'hi' ? 'कारीगरी मेहनत / मजदूरी (Labour Cost ₹)' : 'Craft Labour Cost (₹)'}</span>
                      <span className="text-[10px] text-maroon-800 font-black">₹{labourCost}</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400 font-bold text-xs">₹</span>
                      <input
                        type="number"
                        min="0"
                        value={labourCost}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setLabourCost(val);
                          updatePricingCalculations(materialCost, val, packagingCost, shippingCost, otherExpenses, desiredMargin);
                        }}
                        className="w-full pl-7 pr-3 py-2 rounded-xl bg-white border border-antiqueGold-300 text-xs font-bold text-maroon-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                      />
                    </div>
                  </div>

                  {/* 5. Packaging Cost (₹) */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-maroon-950 flex items-center justify-between">
                      <span>{language === 'hi' ? 'पैकेजिंग लागत (Packaging ₹)' : 'Packaging Cost (₹)'}</span>
                      <span className="text-[10px] text-maroon-800 font-black">₹{packagingCost}</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400 font-bold text-xs">₹</span>
                      <input
                        type="number"
                        min="0"
                        value={packagingCost}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setPackagingCost(val);
                          updatePricingCalculations(materialCost, labourCost, val, shippingCost, otherExpenses, desiredMargin);
                        }}
                        className="w-full pl-7 pr-3 py-2 rounded-xl bg-white border border-antiqueGold-300 text-xs font-bold text-maroon-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                      />
                    </div>
                  </div>

                  {/* 6. Shipping & Delivery (₹, optional) */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-maroon-950 flex items-center justify-between">
                      <span>{language === 'hi' ? 'शिपिंग / डिलीवरी (Shipping ₹)' : 'Shipping Cost (₹, optional)'}</span>
                      <span className="text-[10px] text-maroon-800 font-black">₹{shippingCost}</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400 font-bold text-xs">₹</span>
                      <input
                        type="number"
                        min="0"
                        value={shippingCost}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setShippingCost(val);
                          updatePricingCalculations(materialCost, labourCost, packagingCost, val, otherExpenses, desiredMargin);
                        }}
                        className="w-full pl-7 pr-3 py-2 rounded-xl bg-white border border-antiqueGold-300 text-xs font-bold text-maroon-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                      />
                    </div>
                  </div>

                  {/* 7. Other Expenses (₹) */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-maroon-950 flex items-center justify-between">
                      <span>{language === 'hi' ? 'अन्य कार्यशाला खर्च (Other ₹)' : 'Other Workshop Expenses (₹)'}</span>
                      <span className="text-[10px] text-maroon-800 font-black">₹{otherExpenses}</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400 font-bold text-xs">₹</span>
                      <input
                        type="number"
                        min="0"
                        value={otherExpenses}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setOtherExpenses(val);
                          updatePricingCalculations(materialCost, labourCost, packagingCost, shippingCost, val, desiredMargin);
                        }}
                        className="w-full pl-7 pr-3 py-2 rounded-xl bg-white border border-antiqueGold-300 text-xs font-bold text-maroon-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                      />
                    </div>
                  </div>

                  {/* 8. Desired Profit Margin (%) */}
                  <div className="space-y-1 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-maroon-950">
                        {language === 'hi' ? 'वांछित लाभ मार्जिन (Desired Profit Margin %):' : 'Desired Profit Margin (%):'}
                      </label>
                      <span className="text-xs font-black text-forestGreen-800 bg-forestGreen-100 px-2 py-0.5 rounded-md">
                        {desiredMargin}%
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="range"
                        min="20"
                        max="80"
                        step="5"
                        value={desiredMargin}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setDesiredMargin(val);
                          updatePricingCalculations(materialCost, labourCost, packagingCost, shippingCost, otherExpenses, val);
                        }}
                        className="flex-1 accent-maroon-800 cursor-pointer"
                      />
                      <div className="flex items-center gap-1">
                        {[30, 45, 60].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              setDesiredMargin(preset);
                              updatePricingCalculations(materialCost, labourCost, packagingCost, shippingCost, otherExpenses, preset);
                            }}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                              desiredMargin === preset
                                ? 'bg-maroon-900 text-white'
                                : 'bg-white text-charcoal-700 hover:bg-amber-100 border border-antiqueGold-300'
                            }`}
                          >
                            {preset}%
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>

                {/* Real-time Dynamic Pricing Recommendation Cards (3 Tiers) */}
                <div className="pt-3 border-t border-antiqueGold-300/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-maroon-950 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-forestGreen-700" />
                      <span>
                        {language === 'hi' ? 'कुल उत्पादन लागत एवं सुझाई गई मूल्य श्रेणियां:' : 'Calculated Production Cost & Recommended Pricing Tiers:'}
                      </span>
                    </span>
                    <span className="text-xs font-black text-maroon-950 bg-amber-200/80 px-2.5 py-1 rounded-lg border border-antiqueGold-400">
                      Total Cost: ₹{(materialCost + labourCost + packagingCost + shippingCost + otherExpenses)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    
                    {/* Tier 1: Minimum Price */}
                    <button
                      type="button"
                      onClick={() => setEditedRetailPrice(pricingTiers?.minimum_price || 499)}
                      className={`p-3 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                        editedRetailPrice === pricingTiers?.minimum_price
                          ? 'bg-amber-100 border-maroon-800 shadow-md ring-2 ring-antiqueGold-400'
                          : 'bg-white border-antiqueGold-200 hover:border-antiqueGold-400'
                      }`}
                    >
                      <div className="text-[10px] uppercase font-bold text-charcoal-500">
                        🥉 {language === 'hi' ? 'न्यूनतम सुरक्षित मूल्य' : 'Minimum Safe Price'}
                      </div>
                      <div className="text-lg font-black text-maroon-900 font-marcellus">
                        ₹{pricingTiers?.minimum_price || (materialCost + labourCost + packagingCost + shippingCost + otherExpenses)}
                      </div>
                      <div className="text-[10px] text-charcoal-600 mt-0.5">
                        Break-even + 25% safety
                      </div>
                    </button>

                    {/* Tier 2: Recommended Price (Optimal) */}
                    <button
                      type="button"
                      onClick={() => setEditedRetailPrice(pricingTiers?.recommended_price || 899)}
                      className={`p-3 rounded-2xl text-left border-2 transition-all cursor-pointer relative overflow-hidden ${
                        editedRetailPrice === pricingTiers?.recommended_price
                          ? 'bg-emerald-50 border-forestGreen-700 shadow-md ring-2 ring-forestGreen-500'
                          : 'bg-white border-forestGreen-300 hover:border-forestGreen-500'
                      }`}
                    >
                      <div className="absolute top-0 right-0 bg-forestGreen-700 text-white text-[9px] font-bold px-2 py-0.5 rounded-bl-lg">
                        Best Choice ★
                      </div>
                      <div className="text-[10px] uppercase font-bold text-forestGreen-800">
                        🥈 {language === 'hi' ? 'सुझाया गया खुदरा मूल्य' : 'Recommended Retail Price'}
                      </div>
                      <div className="text-xl font-black text-forestGreen-900 font-marcellus">
                        ₹{pricingTiers?.recommended_price || 899}
                      </div>
                      <div className="text-[10px] text-forestGreen-700 font-bold mt-0.5">
                        {pricingTiers?.actual_margin_percent || desiredMargin}% margin (Optimal market fit)
                      </div>
                    </button>

                    {/* Tier 3: Premium Boutique Price */}
                    <button
                      type="button"
                      onClick={() => setEditedRetailPrice(pricingTiers?.premium_price || 1499)}
                      className={`p-3 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                        editedRetailPrice === pricingTiers?.premium_price
                          ? 'bg-amber-100 border-maroon-800 shadow-md ring-2 ring-antiqueGold-400'
                          : 'bg-white border-antiqueGold-200 hover:border-antiqueGold-400'
                      }`}
                    >
                      <div className="text-[10px] uppercase font-bold text-charcoal-500">
                        🥇 {language === 'hi' ? 'प्रीमियम / बुटीक मूल्य' : 'Premium / Boutique Price'}
                      </div>
                      <div className="text-lg font-black text-maroon-900 font-marcellus">
                        ₹{pricingTiers?.premium_price || 1499}
                      </div>
                      <div className="text-[10px] text-charcoal-600 mt-0.5">
                        High-end craft exhibitions
                      </div>
                    </button>

                  </div>

                  {/* Pricing explanation statement */}
                  <div className="p-3 rounded-xl bg-white border border-antiqueGold-300 text-xs text-charcoal-700 flex items-start gap-2">
                    <Info className="w-4 h-4 text-forestGreen-700 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-maroon-950 font-bold">
                        {language === 'hi' ? 'मूल्य निर्धारण का आधार:' : 'Pricing Rationale:'}
                      </strong>{' '}
                      {pricingTiers?.explanation || `This price is based on production cost (₹${materialCost + labourCost + packagingCost + shippingCost + otherExpenses}) + current market trends for handcrafted ${editedCategory || 'art'}.`}
                    </div>
                  </div>
                </div>

              </div>

              {/* SECTION B: GENERAL LISTING DETAILS & TRANSLATIONS */}
              <div className="space-y-5">
                
                {/* Form Language Toggle */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-amber-50/70 border border-antiqueGold-300">
                  <div className="flex items-center gap-2">
                    <Globe2 className="w-4 h-4 text-maroon-800" />
                    <div>
                      <span className="text-xs font-black text-maroon-950">
                        {language === 'hi' ? 'विवरण की भाषा चुनें (Translate & Edit Language):' : 'Language of Form Fields:'}
                      </span>
                      <p className="text-[11px] text-charcoal-600">
                        AI translates automatically — you can review and customize in any language.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: 'en', label: 'English' },
                      { id: 'hi', label: 'हिन्दी' },
                      { id: 'gu', label: 'ગુજરાતી' },
                      { id: 'bn', label: 'বাংলা' },
                      { id: 'ta', label: 'தமிழ்' },
                      { id: 'mr', label: 'मराठी' },
                      { id: 'raj', label: 'राजस्थानी' }
                    ].map((l) => (
                      <button
                        key={l.id}
                        onClick={() => handleFormLanguageChange(l.id as any)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          formLanguage === l.id
                            ? 'bg-maroon-800 text-white shadow-xs'
                            : 'bg-white text-charcoal-700 hover:bg-amber-100 border border-antiqueGold-300'
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Form Fields Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  
                  {/* Title */}
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-black text-maroon-950 flex items-center justify-between">
                      <span>{language === 'hi' ? 'उत्पाद शीर्षक (Product Title)' : 'Product Title'}</span>
                      <span className="text-[10px] text-charcoal-400 font-normal">Auto-generated by AI</span>
                    </label>
                    <input
                      type="text"
                      value={editedTitle}
                      onChange={(e) => setEditedTitle(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-antiqueGold-300 text-sm font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                    />
                  </div>

                  {/* Category */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-maroon-950">
                      {language === 'hi' ? 'शिल्प श्रेणी (Craft Category)' : 'Craft Category'}
                    </label>
                    <input
                      type="text"
                      value={editedCategory}
                      onChange={(e) => {
                        setEditedCategory(e.target.value);
                        updatePricingCalculations(materialCost, labourCost, packagingCost, shippingCost, otherExpenses, desiredMargin, e.target.value);
                      }}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-antiqueGold-300 text-xs font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                    />
                  </div>

                  {/* Craft Technique */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-maroon-950">
                      {language === 'hi' ? 'कारीगरी तकनीक (Craft Technique)' : 'Craft Technique'}
                    </label>
                    <input
                      type="text"
                      value={editedCraftTechnique}
                      onChange={(e) => {
                        setEditedCraftTechnique(e.target.value);
                        updatePricingCalculations(materialCost, labourCost, packagingCost, shippingCost, otherExpenses, desiredMargin, editedCategory, e.target.value);
                      }}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-antiqueGold-300 text-xs font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                    />
                  </div>

                  {/* Materials */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-maroon-950">
                      {language === 'hi' ? 'प्राकृतिक सामग्री (Materials)' : 'Materials Used'}
                    </label>
                    <input
                      type="text"
                      value={editedMaterials}
                      onChange={(e) => setEditedMaterials(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-antiqueGold-300 text-xs font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                    />
                  </div>

                  {/* Dimensions */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-maroon-950">
                      {language === 'hi' ? 'आयाम (Dimensions)' : 'Dimensions'}
                    </label>
                    <input
                      type="text"
                      value={editedDimensions}
                      onChange={(e) => setEditedDimensions(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-antiqueGold-300 text-xs font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                    />
                  </div>

                  {/* Colors */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-maroon-950">
                      {language === 'hi' ? 'रंग (Colors)' : 'Color Palette'}
                    </label>
                    <input
                      type="text"
                      value={editedColors}
                      onChange={(e) => setEditedColors(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-antiqueGold-300 text-xs font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                    />
                  </div>

                  {/* Initial Stock */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-maroon-950">
                      {language === 'hi' ? 'कार्यशाला में तैयार स्टॉक (Stock Units)' : 'Ready Stock in Workshop (Units)'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={editedStock}
                      onChange={(e) => setEditedStock(Number(e.target.value) || 1)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-antiqueGold-300 text-xs font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                    />
                  </div>

                  {/* Pricing Row */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-maroon-950">
                      {language === 'hi' ? 'अंतिम खुदरा मूल्य (MRP ₹)' : 'Final Selling Price (₹)'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-500 font-bold">₹</span>
                      <input
                        type="number"
                        value={editedRetailPrice}
                        onChange={(e) => setEditedRetailPrice(Number(e.target.value) || 0)}
                        className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-white border border-antiqueGold-300 text-xs font-bold text-maroon-900 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-maroon-950">
                      {language === 'hi' ? 'थोक मूल्य (Wholesale B2B ₹)' : 'Wholesale B2B Price (₹)'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-500 font-bold">₹</span>
                      <input
                        type="number"
                        value={editedWholesalePrice}
                        onChange={(e) => setEditedWholesalePrice(Number(e.target.value) || 0)}
                        className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-white border border-antiqueGold-300 text-xs font-bold text-terracotta-800 focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                      />
                    </div>
                  </div>

                  {/* SEO Description */}
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-black text-maroon-950 flex items-center justify-between">
                      <span>{language === 'hi' ? 'SEO उत्पाद विवरण एवं कला कहानी (Craft Story)' : 'SEO Product Description & Generational Story'}</span>
                      <span className="text-[10px] text-forestGreen-700 font-bold">Optimized for Google & Marketplace Search</span>
                    </label>
                    <textarea
                      rows={4}
                      value={editedDescription}
                      onChange={(e) => setEditedDescription(e.target.value)}
                      className="w-full p-3.5 rounded-xl bg-white border border-antiqueGold-300 text-xs text-charcoal-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-antiqueGold-500 shadow-xs"
                    />
                  </div>

                  {/* Tags Management */}
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-xs font-black text-maroon-950">
                      {language === 'hi' ? 'सर्च टैग्स एवं कीवर्ड्स (Search Tags)' : 'Search Tags & Keywords'}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Add custom tag (e.g. handmade, diwali gift)..."
                        value={newTagInput}
                        onChange={(e) => setNewTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                        className="flex-1 px-3 py-2 rounded-xl bg-white border border-antiqueGold-300 text-xs focus:outline-none focus:ring-2 focus:ring-antiqueGold-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddTag}
                        className="px-3.5 py-2 rounded-xl bg-maroon-800 hover:bg-maroon-900 text-white font-bold text-xs shadow-xs cursor-pointer"
                      >
                        + Add Tag
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {editedTags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-xs font-bold bg-amber-100 text-maroon-900 px-2.5 py-1 rounded-lg border border-antiqueGold-300"
                        >
                          #{tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            className="hover:text-red-700 ml-1 text-xs cursor-pointer font-black"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: RECOMMENDED GOVERNMENT SCHEMES & SUBSIDIES */}
          {/* ========================================================= */}
          {activeTab === 'schemes' && (
            <div className="space-y-4">
              
              <div className="p-4 rounded-2xl bg-forestGreen-900 text-white shadow-md flex items-center justify-between border border-forestGreen-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl">
                    🏛️
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-black font-marcellus text-emerald-200">
                      {language === 'hi' ? 'कारीगरों के लिए अनुशंसित सरकारी योजनाएं' : 'Tailored Government Schemes & Subsidies'}
                    </h4>
                    <p className="text-xs text-emerald-300/90">
                      Matched to your craft category ({editedCategory || analysisData.detected_category}) & profile.
                    </p>
                  </div>
                </div>

                <span className="text-xs font-bold bg-emerald-800 text-emerald-100 px-3 py-1 rounded-full border border-emerald-600">
                  Govt of India Verified
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {GOVERNMENT_SCHEMES_DATABASE.map((scheme) => (
                  <div 
                    key={scheme.id}
                    className="heritage-card p-5 rounded-3xl border-2 border-antiqueGold-300 hover:border-forestGreen-600 transition-all space-y-3 shadow-md flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-black uppercase text-forestGreen-800 bg-forestGreen-50 px-2 py-0.5 rounded-md border border-forestGreen-200">
                          {scheme.tag}
                        </span>
                        <span className="text-xs text-charcoal-400 font-medium">
                          {scheme.ministry.split(',')[0]}
                        </span>
                      </div>

                      <h4 className="text-sm font-black text-maroon-950 font-marcellus">
                        {language === 'hi' ? scheme.name_hi : scheme.name}
                      </h4>

                      <div className="p-2.5 rounded-xl bg-amber-50/80 border border-antiqueGold-300 text-xs">
                        <div className="font-black text-maroon-900 mb-0.5">
                          {scheme.subsidy_or_loan}
                        </div>
                        <p className="text-charcoal-700 text-[11px] leading-relaxed">
                          {language === 'hi' ? scheme.benefits_hi : scheme.benefits}
                        </p>
                      </div>

                      <div className="text-[11px] text-charcoal-600">
                        <strong className="text-maroon-900">{language === 'hi' ? 'पात्रता: ' : 'Eligibility: '}</strong>
                        {scheme.eligibility}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-antiqueGold-200 flex items-center justify-between">
                      <span className="text-[11px] text-forestGreen-800 font-bold">
                        ✓ Eligible for {editedCategory || analysisData.detected_category}
                      </span>
                      {scheme.apply_url && (
                        <a
                          href={scheme.apply_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-maroon-800 hover:bg-maroon-900 text-white font-bold text-xs shadow-2xs transition-colors cursor-pointer"
                        >
                          <span>{language === 'hi' ? 'पोर्टल पर आवेदन करें' : 'Apply on Portal'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* 4. THREE PROMINENT ACTION BUTTONS */}
          {/* ========================================================= */}
          <div className="p-4 sm:p-5 rounded-3xl bg-white/90 backdrop-blur-md border-2 border-antiqueGold-400 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {/* Left: Summary Note */}
            <div className="flex items-center gap-3 text-xs text-charcoal-700">
              <div className="w-8 h-8 rounded-full bg-forestGreen-100 flex items-center justify-center text-forestGreen-800 shrink-0 font-bold">
                ✓
              </div>
              <div>
                <span className="font-black text-maroon-950">
                  {language === 'hi' ? 'सभी विवरण तैयार हैं' : 'Listing is Ready for Customers'}
                </span>
                <p className="text-[11px] text-charcoal-500">
                  {language === 'hi' ? 'ड्राफ्ट सहेजें या सीधे बाज़ार में लाइव करें।' : 'Save as draft to edit later or publish live instantly.'}
                </p>
              </div>
            </div>

            {/* Right: Three Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              
              {/* Button 1: Save as Draft */}
              <button
                type="button"
                id="btn-save-draft"
                onClick={handleSaveDraft}
                disabled={isSavingDraft || isPublishing}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white hover:bg-amber-50 text-maroon-900 font-bold text-xs sm:text-sm border-2 border-antiqueGold-400 shadow-xs active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSavingDraft ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-antiqueGold-600" />}
                <span>{language === 'hi' ? 'ड्राफ्ट सहेजें' : 'Save as Draft'}</span>
              </button>

              {/* Button 2: Publish to Marketplace */}
              <button
                type="button"
                id="btn-publish-marketplace"
                onClick={handlePublishMarketplace}
                disabled={isPublishing || isSavingDraft}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-forestGreen-800 via-forestGreen-700 to-emerald-700 hover:from-forestGreen-900 hover:to-emerald-800 text-white font-black text-xs sm:text-sm shadow-lg shadow-forestGreen-900/20 active:scale-95 transition-all border border-forestGreen-500 cursor-pointer disabled:opacity-50"
              >
                {isPublishing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-antiqueGold-300" />}
                <span>{language === 'hi' ? '🚀 बाज़ार में प्रकाशित करें' : '🚀 Publish to Marketplace'}</span>
              </button>

              {/* Button 3: Share Product */}
              <button
                type="button"
                id="btn-share-product"
                onClick={() => setIsShareModalOpen(true)}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-antiqueGold-500 via-antiqueGold-400 to-amber-400 hover:opacity-95 text-maroon-950 font-black text-xs sm:text-sm shadow-md active:scale-95 transition-all border border-antiqueGold-300 cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-maroon-900" />
                <span>{language === 'hi' ? '🔗 साझा करें' : '🔗 Share Product'}</span>
              </button>

            </div>

          </div>

        </div>
      )}

      {/* ========================================================= */}
      {/* 5. SHARE PRODUCT MODAL */}
      {/* ========================================================= */}
      {isShareModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 border-2 border-antiqueGold-400 shadow-2xl relative">
            
            <button
              onClick={() => setIsShareModalOpen(false)}
              className="absolute top-4 right-4 text-charcoal-400 hover:text-charcoal-800 p-1.5 rounded-full hover:bg-amber-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-antiqueGold-500 flex items-center justify-center text-maroon-950 text-xl font-bold shadow-xs">
                🔗
              </div>
              <div>
                <h3 className="text-lg font-black font-marcellus text-maroon-950">
                  {language === 'hi' ? 'उत्पाद साझा करें (Share Product)' : 'Share Handcrafted Product'}
                </h3>
                <p className="text-xs text-charcoal-600">
                  Direct WhatsApp link, social cards & buyers connection.
                </p>
              </div>
            </div>

            {/* Product Snapshot Card */}
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-antiqueGold-300 flex items-center gap-3">
              <img
                src={activeImageUrl || 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=200&q=80'}
                alt={shareTitle}
                className="w-16 h-16 rounded-xl object-cover border border-antiqueGold-400"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-maroon-900 truncate">
                  {shareTitle}
                </h4>
                <div className="text-xs font-black text-forestGreen-800 mt-0.5">
                  ₹{sharePrice}
                </div>
                <div className="text-[10px] text-charcoal-500">
                  By {activeArtisan?.business_name}
                </div>
              </div>
            </div>

            {/* Action 1: WhatsApp 1-Click Share */}
            <a
              href={`https://wa.me/?text=${whatsappText}`}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-md transition-all active:scale-98 cursor-pointer"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
              <span>{language === 'hi' ? 'व्हाट्सएप पर शेयर करें' : 'Share via WhatsApp'}</span>
            </a>

            {/* Action 2: Copy Link */}
            <button
              onClick={() => {
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(shareUrl);
                  addToast(
                    language === 'hi' ? '📋 लिंक कॉपी किया गया' : '📋 Link Copied',
                    'Product link ready to paste',
                    'success'
                  );
                }
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-white hover:bg-amber-50 text-maroon-900 font-bold text-xs border-2 border-antiqueGold-300 transition-all active:scale-98 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>{language === 'hi' ? 'उत्पाद लिंक कॉपी करें' : 'Copy Direct Link'}</span>
            </button>

            {/* Close */}
            <button
              onClick={() => setIsShareModalOpen(false)}
              className="w-full text-center text-xs font-bold text-charcoal-500 hover:text-maroon-900 pt-1 cursor-pointer"
            >
              {language === 'hi' ? 'बंद करें' : 'Close'}
            </button>

          </div>
        </div>
      )}

    </div>
  );
};
