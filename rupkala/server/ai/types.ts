import { AIFeature } from '../db/schema';

export interface ImageEnhanceResult {
  product_detected: boolean;
  image_quality_score: number;
  background_removed: boolean;
  lighting_corrected: boolean;
  recommended_crop: boolean;
  confidence: number;
  enhanced_image_url: string;
  detected_category?: string;
  detected_colors?: string[];
  detected_material_hint?: string;
  recommendations: string[];
}

export interface VoiceExtractResult {
  raw_transcript: string;
  detected_language: string;
  category: string;
  craft_technique: string;
  material: string;
  color: string;
  size_dimensions: string;
  weight: string;
  origin: string;
  batch_quantity: number;
  artisan_notes: string;
  confidence: number;
  missing_critical_fields: string[];
  suggested_followup_question?: {
    en: string;
    hi: string;
  };
}

export interface CatalogueGenResult {
  title_en: string;
  title_hi: string;
  short_desc_en: string;
  short_desc_hi: string;
  description_en: string;
  description_hi: string;
  b2b_description: string;
  highlights: string[];
  category: string;
  craft_technique: string;
  material: string;
  suggested_keywords: string[];
  search_tags: string[];
  care_instructions_en: string;
  care_instructions_hi: string;
  confidence_score: number;
  uncertain_fields: string[];
}

export interface PricingAnalysisResult {
  production_cost: number;
  material_cost: number;
  labour_cost: number;
  packaging_shipping: number;
  artisan_margin_percent: number;
  artisan_profit_inr: number;
  market_benchmark_min: number;
  market_benchmark_max: number;
  suggested_retail_price: number;
  suggested_wholesale_price: number;
  recommended_price_range: {
    min: number;
    max: number;
  };
  confidence_score: number;
  explanation_en: string;
  explanation_hi: string;
}

export interface ChatbotResponseResult {
  message: string;
  detected_intent: 'INQUIRY' | 'AVAILABILITY' | 'PRICE_QUERY' | 'BULK_QUOTE' | 'PURCHASE_INTENT' | 'CARE_QUERY' | 'GENERAL';
  confidence: number;
  sources_used: string[];
  lead_created?: {
    lead_id: string;
    lead_code: string;
    customer_name: string;
    customer_phone: string;
    quantity: number;
    estimated_value: number;
    lead_type: 'B2C' | 'B2B';
  };
}
