import { 
  Artisan, Product, InventoryItem, InventoryTransaction, Lead, 
  SubscriptionPlan, Subscription, AIRequestLog, AIUsageQuota, Notification,
  ImageEnhanceResult, VoiceExtractResult, CatalogueGenResult, PricingAnalysisResult,
  ChatbotResponseResult 
} from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL 
  ? `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/api/v1` 
  : '/api/v1');

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {})
    }
  });

  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(json.error || `Request failed with status ${res.status}`);
  }
  return json.data !== undefined ? json.data : json;
}

export const api = {
  // Artisans
  getArtisans: () => request<Artisan[]>('/artisans'),
  getArtisanById: (id: string) => request<Artisan & { products: Product[]; subscription: Subscription }>(`/artisans/${id}`),
  updateArtisan: (id: string, updates: Partial<Artisan>) => 
    request<Artisan>(`/artisans/${id}`, { method: 'PUT', body: JSON.stringify(updates) }),

  // Products
  getProducts: (params?: { artisan_id?: string; category?: string; search?: string; status?: string; moderation_status?: string }) => {
    const query = new URLSearchParams();
    if (params?.artisan_id) query.append('artisan_id', params.artisan_id);
    if (params?.category) query.append('category', params.category);
    if (params?.search) query.append('search', params.search);
    if (params?.status) query.append('status', params.status);
    if (params?.moderation_status) query.append('moderation_status', params.moderation_status);
    return request<Product[]>(`/products?${query.toString()}`);
  },
  getProductById: (id: string) => request<Product>(`/products/${id}`),
  createProduct: (product: Partial<Product> & { initial_stock?: number }) => 
    request<Product>('/products', { method: 'POST', body: JSON.stringify(product) }),
  updateProduct: (id: string, updates: Partial<Product>) =>
    request<Product>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(updates) }),
  deleteProduct: (id: string) => request<{ success: boolean }>(`/products/${id}`, { method: 'DELETE' }),

  // Inventory & Restock
  getInventory: (artisanId?: string) => {
    const query = artisanId ? `?artisan_id=${artisanId}` : '';
    return request<(InventoryItem & { product?: Product })[]>(`/inventory${query}`);
  },
  restockProduct: (productId: string, quantity: number, notes?: string, voiceTranscript?: string) =>
    request<{ inventory: InventoryItem; transaction: InventoryTransaction }>('/inventory/restock', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity, notes, voice_transcription: voiceTranscript })
    }),
  getInventoryTransactions: (artisanId?: string, productId?: string) => {
    const query = new URLSearchParams();
    if (artisanId) query.append('artisan_id', artisanId);
    if (productId) query.append('product_id', productId);
    return request<InventoryTransaction[]>(`/inventory/transactions?${query.toString()}`);
  },

  // Leads CRM
  getLeads: (params?: { artisan_id?: string; status?: string; lead_type?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.artisan_id) query.append('artisan_id', params.artisan_id);
    if (params?.status) query.append('status', params.status);
    if (params?.lead_type) query.append('lead_type', params.lead_type);
    if (params?.search) query.append('search', params.search);
    return request<Lead[]>(`/leads?${query.toString()}`);
  },
  getLeadById: (id: string) => request<Lead>(`/leads/${id}`),
  createLead: (lead: Partial<Lead>) =>
    request<Lead>('/leads', { method: 'POST', body: JSON.stringify(lead) }),
  updateLeadStatus: (id: string, status: string, notes?: string) =>
    request<Lead>(`/leads/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, notes })
    }),

  // AI Suite
  analyzePhoto: (imageDataUrl: string, artisanContext?: any, artisanId?: string) =>
    request<any>('/ai/analyze-photo', {
      method: 'POST',
      body: JSON.stringify({ image_data_url: imageDataUrl, artisan_context: artisanContext, artisan_id: artisanId })
    }),
  enhanceImage: (imageDataUrl: string, artisanId?: string) =>
    request<ImageEnhanceResult>('/ai/image-enhance', {
      method: 'POST',
      body: JSON.stringify({ image_data_url: imageDataUrl, artisan_id: artisanId })
    }),
  extractVoiceToProduct: (transcript: string, artisanId?: string) =>
    request<VoiceExtractResult>('/ai/voice-to-product', {
      method: 'POST',
      body: JSON.stringify({ transcript, artisan_id: artisanId })
    }),
  generateCatalogue: (voiceAttributes: Partial<VoiceExtractResult>, imageHint?: string, artisanId?: string) =>
    request<CatalogueGenResult>('/ai/generate-catalogue', {
      method: 'POST',
      body: JSON.stringify({ voice_attributes: voiceAttributes, image_hint: imageHint, artisan_id: artisanId })
    }),
  recommendPricing: (pricingInput: {
    material_cost?: number;
    labour_cost?: number;
    packaging_cost?: number;
    shipping_cost?: number;
    desired_margin_percent?: number;
    category?: string;
    craft_technique?: string;
    artisan_id?: string;
  }) =>
    request<PricingAnalysisResult>('/ai/price-recommendation', {
      method: 'POST',
      body: JSON.stringify(pricingInput)
    }),
  askBusinessQuery: (query: string, artisanId?: string) =>
    request<{ answer_en: string; answer_hi: string; action_type?: string; action_data?: any }>('/ai/business-query', {
      method: 'POST',
      body: JSON.stringify({ query, artisan_id: artisanId })
    }),

  // Customer Chatbot RAG with Lead Creation
  sendCustomerChatMessage: (params: {
    message: string;
    product_id?: string;
    artisan_id?: string;
    customer_name?: string;
    customer_phone?: string;
    customer_email?: string;
    customer_session_id?: string;
  }) =>
    request<ChatbotResponseResult>('/chat', {
      method: 'POST',
      body: JSON.stringify(params)
    }),

  // Subscriptions & Plans
  getSubscriptionPlans: () => request<SubscriptionPlan[]>('/subscriptions/plans'),
  getMySubscription: (artisanId?: string) => {
    const query = artisanId ? `?artisan_id=${artisanId}` : '';
    return request<{ subscription: Subscription; quota: AIUsageQuota }>(`/subscriptions/my${query}`);
  },
  upgradeSubscription: (artisanId: string, planId: string) =>
    request<Subscription>('/subscriptions/upgrade', {
      method: 'POST',
      body: JSON.stringify({ artisan_id: artisanId, plan_id: planId })
    }),
  updateSubscriptionPlan: (planId: string, updates: Partial<SubscriptionPlan>) =>
    request<SubscriptionPlan>(`/subscriptions/plans/${planId}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  // Notifications
  getNotifications: (artisanId?: string) => {
    const query = artisanId ? `?artisan_id=${artisanId}` : '';
    return request<Notification[]>(`/notifications${query}`);
  },
  markNotificationRead: (id: string) =>
    request<{ success: boolean }>(`/notifications/${id}/read`, { method: 'PUT' }),

  // Admin
  getAdminAnalytics: () => request<any>('/admin/analytics'),
  getAIRequestLogs: (artisanId?: string, limit?: number) => {
    const query = new URLSearchParams();
    if (artisanId) query.append('artisan_id', artisanId);
    if (limit) query.append('limit', limit.toString());
    return request<AIRequestLog[]>(`/admin/ai-requests?${query.toString()}`);
  },
  getAdminConfig: () => request<any>('/admin/config'),
  updateAdminConfig: (updates: any) =>
    request<any>('/admin/config', { method: 'PUT', body: JSON.stringify(updates) })
};
