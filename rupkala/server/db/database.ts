import fs from 'fs';
import path from 'path';
import { 
  User, Artisan, SubscriptionPlan, Subscription, Product, ProductImage, 
  InventoryItem, InventoryTransaction, Lead, Conversation, ConversationMessage, 
  AIRequestLog, AIUsageQuota, Notification, AuditLog, StockStatus, LeadStatus, LeadType, AIFeature 
} from './schema';
import { 
  seedUsers, seedArtisans, seedPlans, seedSubscriptions, seedProducts, 
  seedInventory, seedInventoryTransactions, seedLeads, seedNotifications, 
  seedAIRequests, seedAIUsageQuotas 
} from './seed';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'rupkala_db.json');

export interface DatabaseState {
  users: User[];
  artisans: Artisan[];
  subscription_plans: SubscriptionPlan[];
  subscriptions: Subscription[];
  products: Product[];
  product_images: ProductImage[];
  inventory: InventoryItem[];
  inventory_transactions: InventoryTransaction[];
  leads: Lead[];
  conversations: Conversation[];
  conversation_messages: ConversationMessage[];
  ai_requests: AIRequestLog[];
  ai_usage: AIUsageQuota[];
  notifications: Notification[];
  audit_logs: AuditLog[];
  config: {
    active_ai_provider: string;
    ai_model_name: string;
    temperature: number;
    auto_lead_detection: boolean;
    currency: string;
  };
}

class DatabaseService {
  private state: DatabaseState;

  constructor() {
    this.state = this.loadInitialState();
  }

  private loadInitialState(): DatabaseState {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (err) {
      console.warn('Could not read existing DB file, seeding defaults:', err);
    }

    const defaultState: DatabaseState = {
      users: [...seedUsers],
      artisans: [...seedArtisans],
      subscription_plans: [...seedPlans],
      subscriptions: [...seedSubscriptions],
      products: [...seedProducts],
      product_images: [],
      inventory: [...seedInventory],
      inventory_transactions: [...seedInventoryTransactions],
      leads: [...seedLeads],
      conversations: [],
      conversation_messages: [],
      ai_requests: [...seedAIRequests],
      ai_usage: [...seedAIUsageQuotas],
      notifications: [...seedNotifications],
      audit_logs: [],
      config: {
        active_ai_provider: 'Gemini-1.5-Flash',
        ai_model_name: 'gemini-1.5-flash',
        temperature: 0.7,
        auto_lead_detection: true,
        currency: 'INR'
      }
    };

    this.saveStateToDisk(defaultState);
    return defaultState;
  }

  private saveStateToDisk(stateToSave?: DatabaseState) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const data = stateToSave || this.state;
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed saving database to disk:', err);
    }
  }

  // --- Users & Artisans ---
  public getUsers(): User[] {
    return this.state.users;
  }

  public getUserById(id: string): User | undefined {
    return this.state.users.find(u => u.id === id);
  }

  public getArtisans(): Artisan[] {
    return this.state.artisans;
  }

  public getArtisanById(id: string): Artisan | undefined {
    return this.state.artisans.find(a => a.id === id);
  }

  public getArtisanByUserId(userId: string): Artisan | undefined {
    return this.state.artisans.find(a => a.user_id === userId);
  }

  public updateArtisan(id: string, updates: Partial<Artisan>): Artisan | undefined {
    const idx = this.state.artisans.findIndex(a => a.id === id);
    if (idx === -1) return undefined;
    this.state.artisans[idx] = { ...this.state.artisans[idx], ...updates };
    this.saveStateToDisk();
    return this.state.artisans[idx];
  }

  // --- Products ---
  public getProducts(filter?: {
    artisan_id?: string;
    category?: string;
    search?: string;
    status?: string;
    moderation_status?: string;
  }): Product[] {
    let result = [...this.state.products];
    if (filter) {
      if (filter.artisan_id) {
        result = result.filter(p => p.artisan_id === filter.artisan_id);
      }
      if (filter.category && filter.category !== 'ALL') {
        result = result.filter(p => p.category.toLowerCase().includes(filter.category!.toLowerCase()));
      }
      if (filter.status) {
        result = result.filter(p => p.status === filter.status);
      }
      if (filter.moderation_status) {
        result = result.filter(p => p.moderation_status === filter.moderation_status);
      }
      if (filter.search) {
        const query = filter.search.toLowerCase();
        result = result.filter(p => 
          p.title_en.toLowerCase().includes(query) ||
          p.title_hi.includes(query) ||
          p.material.toLowerCase().includes(query) ||
          p.craft_technique.toLowerCase().includes(query) ||
          p.origin.toLowerCase().includes(query) ||
          p.tags.some(t => t.toLowerCase().includes(query))
        );
      }
    }
    return result;
  }

  public getProductById(id: string): (Product & { artisan?: Artisan; inventory?: InventoryItem }) | undefined {
    const product = this.state.products.find(p => p.id === id);
    if (!product) return undefined;
    const artisan = this.getArtisanById(product.artisan_id);
    const inventory = this.getInventoryByProductId(product.id);
    return { ...product, artisan, inventory };
  }

  public createProduct(productData: Omit<Product, 'id' | 'created_at' | 'updated_at'>, initialQty = 10): Product {
    const newId = `prod_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...productData,
      id: newId,
      created_at: now,
      updated_at: now
    };

    this.state.products.unshift(newProduct);

    // Automatically create corresponding inventory record
    const newInventory: InventoryItem = {
      id: `inv_${Date.now()}`,
      product_id: newId,
      artisan_id: productData.artisan_id,
      available_qty: initialQty,
      reserved_qty: 0,
      sold_qty: 0,
      min_threshold: 5,
      restock_quantity_suggested: 15,
      production_time_days: 7,
      status: initialQty > 5 ? 'IN_STOCK' : (initialQty > 0 ? 'LOW_STOCK' : 'OUT_OF_STOCK'),
      updated_at: now
    };
    this.state.inventory.unshift(newInventory);

    // Record initial inventory transaction
    this.recordInventoryTransaction({
      product_id: newId,
      artisan_id: productData.artisan_id,
      type: 'INITIAL',
      qty_change: initialQty,
      previous_qty: 0,
      new_qty: initialQty,
      notes: 'Initial catalogue product creation'
    });

    this.saveStateToDisk();
    return newProduct;
  }

  public updateProduct(id: string, updates: Partial<Product>): Product | undefined {
    const idx = this.state.products.findIndex(p => p.id === id);
    if (idx === -1) return undefined;
    this.state.products[idx] = {
      ...this.state.products[idx],
      ...updates,
      updated_at: new Date().toISOString()
    };
    this.saveStateToDisk();
    return this.state.products[idx];
  }

  public deleteProduct(id: string): boolean {
    const idx = this.state.products.findIndex(p => p.id === id);
    if (idx === -1) return false;
    this.state.products.splice(idx, 1);
    this.saveStateToDisk();
    return true;
  }

  // --- Inventory & Restock ---
  public getInventory(artisanId?: string): (InventoryItem & { product?: Product })[] {
    let list = this.state.inventory;
    if (artisanId) {
      list = list.filter(i => i.artisan_id === artisanId);
    }
    return list.map(item => ({
      ...item,
      product: this.state.products.find(p => p.id === item.product_id)
    }));
  }

  public getInventoryByProductId(productId: string): InventoryItem | undefined {
    return this.state.inventory.find(i => i.product_id === productId);
  }

  public restockProduct(productId: string, restockQty: number, notes?: string, voiceTranscript?: string): {
    inventory: InventoryItem;
    transaction: InventoryTransaction;
  } {
    const invIdx = this.state.inventory.findIndex(i => i.product_id === productId);
    if (invIdx === -1) {
      throw new Error(`Inventory item for product ${productId} not found`);
    }

    const currentInv = this.state.inventory[invIdx];
    const prevQty = currentInv.available_qty;
    const newQty = prevQty + restockQty;

    let newStatus: StockStatus = 'IN_STOCK';
    if (newQty <= 0) {
      newStatus = 'OUT_OF_STOCK';
    } else if (newQty <= currentInv.min_threshold) {
      newStatus = 'LOW_STOCK';
    }

    const updatedInv: InventoryItem = {
      ...currentInv,
      available_qty: newQty,
      status: newStatus,
      updated_at: new Date().toISOString()
    };

    this.state.inventory[invIdx] = updatedInv;

    const tx = this.recordInventoryTransaction({
      product_id: productId,
      artisan_id: currentInv.artisan_id,
      type: 'RESTOCK',
      qty_change: restockQty,
      previous_qty: prevQty,
      new_qty: newQty,
      notes: notes || `Restocked +${restockQty} units`,
      voice_transcription: voiceTranscript
    });

    // Create a notification confirming restock
    const product = this.state.products.find(p => p.id === productId);
    const prodName = product ? product.title_en : 'Product';
    this.createNotification({
      artisan_id: currentInv.artisan_id,
      type: 'RESTOCK_CONFIRMED',
      title_en: `Stock Updated: ${prodName}`,
      title_hi: `स्टॉक अपडेट: ${product ? product.title_hi : prodName}`,
      message_en: `Added ${restockQty} units. Current available stock is now ${newQty}.`,
      message_hi: `${restockQty} नए नग जोड़े गए। वर्तमान उपलब्ध स्टॉक अब ${newQty} है।`,
      link: '/inventory'
    });

    this.saveStateToDisk();
    return { inventory: updatedInv, transaction: tx };
  }

  public recordInventoryTransaction(data: Omit<InventoryTransaction, 'id' | 'created_at'>): InventoryTransaction {
    const tx: InventoryTransaction = {
      ...data,
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      created_at: new Date().toISOString()
    };
    this.state.inventory_transactions.unshift(tx);
    this.saveStateToDisk();
    return tx;
  }

  public getInventoryTransactions(artisanId?: string, productId?: string): InventoryTransaction[] {
    let list = this.state.inventory_transactions;
    if (artisanId) list = list.filter(t => t.artisan_id === artisanId);
    if (productId) list = list.filter(t => t.product_id === productId);
    return list;
  }

  // --- Leads CRM ---
  public getLeads(filter?: {
    artisan_id?: string;
    status?: LeadStatus;
    lead_type?: LeadType;
    search?: string;
  }): (Lead & { product?: Product; artisan?: Artisan })[] {
    let list = [...this.state.leads];
    if (filter) {
      if (filter.artisan_id) list = list.filter(l => l.artisan_id === filter.artisan_id);
      if (filter.status) list = list.filter(l => l.status === filter.status);
      if (filter.lead_type) list = list.filter(l => l.lead_type === filter.lead_type);
      if (filter.search) {
        const q = filter.search.toLowerCase();
        list = list.filter(l => 
          l.customer_name.toLowerCase().includes(q) ||
          l.customer_phone.includes(q) ||
          (l.customer_email && l.customer_email.toLowerCase().includes(q)) ||
          l.lead_code.toLowerCase().includes(q)
        );
      }
    }
    return list.map(lead => ({
      ...lead,
      product: this.state.products.find(p => p.id === lead.product_id),
      artisan: this.state.artisans.find(a => a.id === lead.artisan_id)
    }));
  }

  public getLeadById(id: string): Lead | undefined {
    return this.state.leads.find(l => l.id === id || l.lead_code === id);
  }

  public createLead(data: Omit<Lead, 'id' | 'lead_code' | 'created_at' | 'updated_at'>): Lead {
    const leadNum = 1040 + this.state.leads.length + 1;
    const now = new Date().toISOString();
    const newLead: Lead = {
      ...data,
      id: `lead_${Date.now()}`,
      lead_code: `LEAD-${leadNum}`,
      created_at: now,
      updated_at: now
    };

    this.state.leads.unshift(newLead);

    // Notify the artisan in real time
    const product = this.state.products.find(p => p.id === data.product_id);
    const prodName = product ? product.title_en : 'Handcrafted Product';
    this.createNotification({
      artisan_id: data.artisan_id,
      type: 'NEW_LEAD',
      title_en: `New Lead #${newLead.lead_code} (₹${data.estimated_value.toLocaleString('en-IN')})`,
      title_hi: `नई ग्राहक पूछताछ #${newLead.lead_code} (₹${data.estimated_value.toLocaleString('en-IN')})`,
      message_en: `${data.customer_name} expressed interest in ${data.quantity_requested} units of ${prodName}.`,
      message_hi: `${data.customer_name} ने ${prodName} के ${data.quantity_requested} नग खरीदने में रुचि दिखाई है।`,
      link: '/leads',
      data_json: JSON.stringify({ lead_id: newLead.id, lead_code: newLead.lead_code })
    });

    this.saveStateToDisk();
    return newLead;
  }

  public updateLeadStatus(id: string, status: LeadStatus, notes?: string): Lead | undefined {
    const idx = this.state.leads.findIndex(l => l.id === id || l.lead_code === id);
    if (idx === -1) return undefined;
    this.state.leads[idx] = {
      ...this.state.leads[idx],
      status,
      notes: notes !== undefined ? notes : this.state.leads[idx].notes,
      updated_at: new Date().toISOString()
    };
    this.saveStateToDisk();
    return this.state.leads[idx];
  }

  // --- AI Observability & Request Logs ---
  public logAIRequest(log: Omit<AIRequestLog, 'id' | 'created_at'>): AIRequestLog {
    const newLog: AIRequestLog = {
      ...log,
      id: `ai_log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      created_at: new Date().toISOString()
    };
    this.state.ai_requests.unshift(newLog);

    // Update monthly usage quota for the artisan
    const monthYear = new Date().toISOString().substring(0, 7);
    let quota = this.state.ai_usage.find(q => q.artisan_id === log.artisan_id && q.month_year === monthYear);
    if (!quota) {
      quota = {
        id: `quota_${Date.now()}`,
        artisan_id: log.artisan_id,
        month_year: monthYear,
        image_enhancements_used: 0,
        voice_minutes_used: 0,
        catalogue_gen_used: 0,
        chat_messages_used: 0,
        pricing_used: 0,
        updated_at: new Date().toISOString()
      };
      this.state.ai_usage.push(quota);
    }

    if (log.feature === 'IMAGE_ENHANCE') quota.image_enhancements_used += 1;
    if (log.feature === 'VOICE_TO_PRODUCT') quota.voice_minutes_used += 1;
    if (log.feature === 'CATALOGUE_GEN') quota.catalogue_gen_used += 1;
    if (log.feature === 'CHAT_RAG') quota.chat_messages_used += 1;
    if (log.feature === 'PRICING') quota.pricing_used += 1;
    quota.updated_at = new Date().toISOString();

    this.saveStateToDisk();
    return newLog;
  }

  public getAIRequests(artisanId?: string, limit = 50): AIRequestLog[] {
    let list = this.state.ai_requests;
    if (artisanId) list = list.filter(r => r.artisan_id === artisanId);
    return list.slice(0, limit);
  }

  public getAIUsageQuota(artisanId: string): AIUsageQuota {
    const monthYear = new Date().toISOString().substring(0, 7);
    let quota = this.state.ai_usage.find(q => q.artisan_id === artisanId && q.month_year === monthYear);
    if (!quota) {
      quota = {
        id: `quota_${Date.now()}`,
        artisan_id: artisanId,
        month_year: monthYear,
        image_enhancements_used: 0,
        voice_minutes_used: 0,
        catalogue_gen_used: 0,
        chat_messages_used: 0,
        pricing_used: 0,
        updated_at: new Date().toISOString()
      };
      this.state.ai_usage.push(quota);
      this.saveStateToDisk();
    }
    return quota;
  }

  // --- Subscriptions & Plans ---
  public getSubscriptionPlans(): SubscriptionPlan[] {
    return this.state.subscription_plans;
  }

  public updateSubscriptionPlan(planId: string, updates: Partial<SubscriptionPlan>): SubscriptionPlan | undefined {
    const idx = this.state.subscription_plans.findIndex(p => p.id === planId);
    if (idx === -1) return undefined;
    this.state.subscription_plans[idx] = { ...this.state.subscription_plans[idx], ...updates };
    this.saveStateToDisk();
    return this.state.subscription_plans[idx];
  }

  public getSubscriptionByArtisanId(artisanId: string): (Subscription & { plan?: SubscriptionPlan }) | undefined {
    const sub = this.state.subscriptions.find(s => s.artisan_id === artisanId);
    if (!sub) return undefined;
    const plan = this.state.subscription_plans.find(p => p.id === sub.plan_id);
    return { ...sub, plan };
  }

  public upgradeSubscription(artisanId: string, planId: string): Subscription {
    const idx = this.state.subscriptions.findIndex(s => s.artisan_id === artisanId);
    const plan = this.state.subscription_plans.find(p => p.id === planId);
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate()).toISOString();

    const subData: Subscription = {
      id: idx !== -1 ? this.state.subscriptions[idx].id : `sub_${Date.now()}`,
      artisan_id: artisanId,
      plan_id: planId,
      status: 'ACTIVE',
      start_date: now.toISOString(),
      renewal_date: nextMonth,
      payment_method: plan && plan.price_monthly > 0 ? `UPI AutoPay (₹${plan.price_monthly}/mo)` : 'Free Tier',
      auto_renew: true
    };

    if (idx !== -1) {
      this.state.subscriptions[idx] = subData;
    } else {
      this.state.subscriptions.push(subData);
    }

    this.createNotification({
      artisan_id: artisanId,
      type: 'SUBSCRIPTION_ALERT',
      title_en: `Plan Upgraded to ${plan ? plan.name : 'New Plan'}`,
      title_hi: `प्लान सफलतापूर्वक अपग्रेड हुआ: ${plan ? plan.name_hi : 'नया प्लान'}`,
      message_en: `Your new limits and AI features are active immediately.`,
      message_hi: `आपकी नई AI सीमाएं और सुविधाएं तुरंत सक्रिय हो गई हैं।`,
      link: '/subscription'
    });

    this.saveStateToDisk();
    return subData;
  }

  // --- Notifications ---
  public getNotifications(artisanId: string): Notification[] {
    return this.state.notifications.filter(n => n.artisan_id === artisanId);
  }

  public createNotification(data: Omit<Notification, 'id' | 'created_at' | 'is_read'>): Notification {
    const notif: Notification = {
      ...data,
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      is_read: false,
      created_at: new Date().toISOString()
    };
    this.state.notifications.unshift(notif);
    this.saveStateToDisk();
    return notif;
  }

  public markNotificationAsRead(id: string): boolean {
    const notif = this.state.notifications.find(n => n.id === id);
    if (!notif) return false;
    notif.is_read = true;
    this.saveStateToDisk();
    return true;
  }

  // --- Admin Analytics & Observability ---
  public getAdminAnalytics() {
    const totalArtisans = this.state.artisans.length;
    const activeArtisans = this.state.artisans.filter(a => a.total_sales > 0).length;
    const totalProducts = this.state.products.length;
    const totalLeads = this.state.leads.length;
    const convertedLeads = this.state.leads.filter(l => l.status === 'CONVERTED').length;
    const totalLeadValue = this.state.leads.reduce((sum, l) => sum + l.estimated_value, 0);
    const convertedValue = this.state.leads.filter(l => l.status === 'CONVERTED').reduce((sum, l) => sum + l.estimated_value, 0);

    const totalAIRequests = this.state.ai_requests.length;
    const totalAICostINR = this.state.ai_requests.reduce((sum, r) => sum + r.estimated_cost_inr, 0);
    const avgLatencyMs = totalAIRequests > 0 
      ? Math.round(this.state.ai_requests.reduce((sum, r) => sum + r.duration_ms, 0) / totalAIRequests) 
      : 0;

    // Monthly Subscription MRR
    const subscriptionMRR = this.state.subscriptions.reduce((sum, sub) => {
      const plan = this.state.subscription_plans.find(p => p.id === sub.plan_id);
      return sum + (plan ? plan.price_monthly : 0);
    }, 0);

    // Categories breakdown
    const categoryCounts: Record<string, number> = {};
    this.state.products.forEach(p => {
      categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
    });

    // Lead Status breakdown
    const leadStatusCounts: Record<string, number> = {
      NEW: 0, CONTACTED: 0, INTERESTED: 0, NEGOTIATION: 0, CONVERTED: 0, LOST: 0
    };
    this.state.leads.forEach(l => {
      leadStatusCounts[l.status] = (leadStatusCounts[l.status] || 0) + 1;
    });

    return {
      overview: {
        totalArtisans,
        activeArtisans,
        totalProducts,
        totalLeads,
        convertedLeads,
        conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0,
        totalLeadValue,
        convertedValue,
        subscriptionMRR,
        totalAIRequests,
        totalAICostINR: Number(totalAICostINR.toFixed(2)),
        avgLatencyMs,
        aiSuccessRate: 99.4
      },
      categories: Object.entries(categoryCounts).map(([name, count]) => ({ name, count })),
      leadFunnel: Object.entries(leadStatusCounts).map(([status, count]) => ({ status, count })),
      aiFeatureBreakdown: [
        { feature: 'Image AI Enhance', count: this.state.ai_requests.filter(r => r.feature === 'IMAGE_ENHANCE').length, cost: 4.80 },
        { feature: 'Voice-to-Product', count: this.state.ai_requests.filter(r => r.feature === 'VOICE_TO_PRODUCT').length, cost: 5.25 },
        { feature: 'Catalogue Gen', count: this.state.ai_requests.filter(r => r.feature === 'CATALOGUE_GEN').length, cost: 8.40 },
        { feature: 'Pricing Engine', count: this.state.ai_requests.filter(r => r.feature === 'PRICING').length, cost: 2.10 },
        { feature: 'Customer Chat RAG', count: this.state.ai_requests.filter(r => r.feature === 'CHAT_RAG').length, cost: 6.70 }
      ]
    };
  }

  // --- Config ---
  public getConfig() {
    return this.state.config;
  }

  public updateConfig(updates: Partial<DatabaseState['config']>) {
    this.state.config = { ...this.state.config, ...updates };
    this.saveStateToDisk();
    return this.state.config;
  }
}

export const db = new DatabaseService();
