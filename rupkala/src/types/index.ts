export type ViewMode = 'ARTISAN_VIEW' | 'CUSTOMER_VIEW' | 'ADMIN_VIEW';
export type AppLanguage = 'hi' | 'en';
export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'ARTISAN' | 'CUSTOMER' | 'B2B_BUYER';
export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'PRE_ORDER';
export type ModerationStatus = 'APPROVED' | 'PENDING' | 'REJECTED';
export type LeadStatus = 'NEW' | 'CONTACTED' | 'INTERESTED' | 'NEGOTIATION' | 'CONVERTED' | 'LOST';
export type LeadType = 'B2C' | 'B2B';
export type SubscriptionTier = 'STARTER' | 'BASIC' | 'GROWTH';
export type AIFeature = 'IMAGE_ENHANCE' | 'VOICE_TO_PRODUCT' | 'CATALOGUE_GEN' | 'PRICING' | 'CHAT_RAG' | 'BUSINESS_ASSISTANT';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  language_pref: AppLanguage;
  avatar_url: string;
  created_at: string;
}

export interface Artisan {
  id: string;
  user_id: string;
  business_name: string;
  business_name_hi: string;
  story_en: string;
  story_hi: string;
  location: string;
  state: string;
  craft_category: string;
  craft_category_hi: string;
  upi_id: string;
  phone: string;
  badge: string;
  banner_url: string;
  avatar_url: string;
  experience_years: number;
  rating: number;
  total_sales: number;
  created_at: string;
  products?: Product[];
  subscription?: Subscription & { plan?: SubscriptionPlan };
}

export interface SubscriptionPlan {
  id: string;
  tier: SubscriptionTier;
  name: string;
  name_hi: string;
  price_monthly: number;
  max_products: number;
  max_image_enhancements: number;
  max_voice_minutes: number;
  max_catalogue_gen: number;
  max_chat_messages: number;
  b2b_enabled: boolean;
  analytics_level: 'BASIC' | 'ADVANCED' | 'ENTERPRISE';
  features_en: string[];
  features_hi: string[];
}

export interface Subscription {
  id: string;
  artisan_id: string;
  plan_id: string;
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  start_date: string;
  renewal_date: string;
  payment_method: string;
  auto_renew: boolean;
  plan?: SubscriptionPlan;
}

export interface Product {
  id: string;
  artisan_id: string;
  sku: string;
  title_en: string;
  title_hi: string;
  short_desc_en: string;
  short_desc_hi: string;
  description_en: string;
  description_hi: string;
  b2b_description: string;
  category: string;
  category_hi: string;
  craft_technique: string;
  craft_technique_hi: string;
  material: string;
  material_hi: string;
  color: string;
  dimensions: string;
  weight: string;
  origin: string;
  base_cost: number;
  suggested_retail_price: number;
  final_price: number;
  wholesale_price: number;
  min_wholesale_qty: number;
  highlights: string[];
  tags: string[];
  care_instructions_en: string;
  care_instructions_hi: string;
  status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
  moderation_status: ModerationStatus;
  primary_image_url: string;
  enhanced_image_url?: string;
  image_quality_score?: number;
  created_at: string;
  updated_at: string;
  artisan?: Artisan;
  inventory?: InventoryItem;
}

export interface InventoryItem {
  id: string;
  product_id: string;
  artisan_id: string;
  available_qty: number;
  reserved_qty: number;
  sold_qty: number;
  min_threshold: number;
  restock_quantity_suggested: number;
  production_time_days: number;
  status: StockStatus;
  updated_at: string;
  product?: Product;
}

export interface InventoryTransaction {
  id: string;
  product_id: string;
  artisan_id: string;
  type: 'RESTOCK' | 'SALE' | 'ADJUSTMENT' | 'INITIAL';
  qty_change: number;
  previous_qty: number;
  new_qty: number;
  notes: string;
  voice_transcription?: string;
  created_at: string;
}

export interface Lead {
  id: string;
  lead_code: string;
  product_id: string;
  artisan_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  customer_location?: string;
  quantity_requested: number;
  estimated_value: number;
  lead_type: LeadType;
  status: LeadStatus;
  conversation_id?: string;
  notes: string;
  source: 'CUSTOMER_CHAT_AI' | 'STOREFRONT_DIRECT' | 'B2B_PORTAL';
  created_at: string;
  updated_at: string;
  product?: Product;
  artisan?: Artisan;
}

export interface AIRequestLog {
  id: string;
  request_id: string;
  artisan_id: string;
  feature: AIFeature;
  provider: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  duration_ms: number;
  estimated_cost_inr: number;
  status: 'SUCCESS' | 'FAILED';
  error_message?: string;
  created_at: string;
}

export interface AIUsageQuota {
  id: string;
  artisan_id: string;
  month_year: string;
  image_enhancements_used: number;
  voice_minutes_used: number;
  catalogue_gen_used: number;
  chat_messages_used: number;
  pricing_used: number;
  updated_at: string;
}

export interface Notification {
  id: string;
  artisan_id: string;
  type: 'NEW_LEAD' | 'LOW_STOCK' | 'RESTOCK_CONFIRMED' | 'NEW_ENQUIRY' | 'SUBSCRIPTION_ALERT' | 'INSIGHT';
  title_en: string;
  title_hi: string;
  message_en: string;
  message_hi: string;
  is_read: boolean;
  link?: string;
  data_json?: string;
  created_at: string;
}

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
  detected_intent: string;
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

export interface GovernmentScheme {
  id: string;
  name: string;
  name_hi: string;
  ministry: string;
  benefits: string;
  benefits_hi: string;
  subsidy_or_loan: string;
  eligibility: string;
  category_match: string;
  apply_url?: string;
  tag: string;
}

export interface AIBackgroundScene {
  id: 'original' | 'enhanced' | 'white' | 'wood' | 'studio' | 'lifestyle';
  name: string;
  name_hi: string;
  icon: string;
  description: string;
  url: string;
}

export interface CraftCostInputs {
  raw_material_name: string;
  quantity_used: string;
  material_cost: number;
  labour_cost: number;
  packaging_cost: number;
  shipping_cost: number;
  other_expenses: number;
  desired_margin_percent: number;
}

export interface PricingTiers {
  total_production_cost: number;
  market_benchmark_min: number;
  market_benchmark_max: number;
  minimum_price: number;
  recommended_price: number;
  premium_price: number;
  wholesale_price: number;
  actual_margin_percent: number;
  explanation: string;
}

export interface AIProductUploadAnalysis {
  detected_category: string;
  detected_category_hi: string;
  craft_technique: string;
  craft_technique_hi: string;
  materials: string;
  materials_hi: string;
  dimensions: string;
  colors: string[];
  estimated_weight: string;
  craftsmanship_style: string;
  title_en: string;
  title_hi: string;
  title_regional?: { [lang: string]: string };
  short_desc_en: string;
  short_desc_hi: string;
  description_en: string;
  description_hi: string;
  description_regional?: { [lang: string]: string };
  highlights: string[];
  suggested_retail_price: number;
  suggested_wholesale_price: number;
  production_cost: number;
  margin_percent: number;
  recommended_tags: string[];
  quality_score: number;
  background_scenes: AIBackgroundScene[];
  recommended_schemes: GovernmentScheme[];
  enhanced_image_data_url?: string;
  cost_inputs?: CraftCostInputs;
  pricing_tiers?: PricingTiers;
  gemini_configured?: boolean;
  gemini_warning?: string;
}


