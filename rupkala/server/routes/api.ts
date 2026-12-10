import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { getImageAIProvider } from '../ai/imageProvider';
import { photoAnalyzer } from '../ai/photoAnalyzer';
import { voiceAgent } from '../ai/voiceAgent';
import { catalogueGenerator } from '../ai/catalogueGenerator';
import { pricingAssistant } from '../ai/pricingAssistant';
import { customerChatRAG } from '../ai/customerChatRAG';
import { businessAssistant } from '../ai/businessAssistant';

const router = Router();

// --- Health ---
router.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    platform: 'Rupkala AI Business Manager',
    version: '2.0.0',
    timestamp: new Date().toISOString()
  });
});


// --- Auth & Users ---
router.get('/auth/users', (req: Request, res: Response) => {
  const users = db.getUsers();
  res.json({ success: true, data: users });
});

router.get('/auth/me', (req: Request, res: Response) => {
  const userId = (req.query.userId as string) || 'user_artisan_1';
  const user = db.getUserById(userId);
  let artisan = undefined;
  if (user && user.role === 'ARTISAN') {
    artisan = db.getArtisanByUserId(user.id);
  }
  res.json({ success: true, data: { user, artisan } });
});

// --- Artisans ---
router.get('/artisans', (req: Request, res: Response) => {
  const artisans = db.getArtisans();
  res.json({ success: true, data: artisans });
});

router.get('/artisans/:id', (req: Request, res: Response) => {
  const artisan = db.getArtisanById(req.params.id);
  if (!artisan) {
    return res.status(404).json({ success: false, error: 'Artisan not found' });
  }
  const products = db.getProducts({ artisan_id: artisan.id });
  const subscription = db.getSubscriptionByArtisanId(artisan.id);
  res.json({ success: true, data: { ...artisan, products, subscription } });
});

router.put('/artisans/:id', (req: Request, res: Response) => {
  const updated = db.updateArtisan(req.params.id, req.body);
  res.json({ success: true, data: updated });
});

// --- Products ---
router.get('/products', (req: Request, res: Response) => {
  const { artisan_id, category, search, status, moderation_status } = req.query;
  const products = db.getProducts({
    artisan_id: artisan_id as string,
    category: category as string,
    search: search as string,
    status: status as string,
    moderation_status: moderation_status as string
  });
  res.json({ success: true, data: products, count: products.length });
});

router.get('/products/:id', (req: Request, res: Response) => {
  const product = db.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, error: 'Product not found' });
  }
  res.json({ success: true, data: product });
});

router.post('/products', (req: Request, res: Response) => {
  const { initial_stock, ...productData } = req.body;
  if (!productData.title_en || !productData.artisan_id) {
    return res.status(400).json({ success: false, error: 'Missing required product title or artisan ID' });
  }
  const newProduct = db.createProduct(productData, Number(initial_stock) || 10);
  res.status(201).json({ success: true, data: newProduct });
});

router.put('/products/:id', (req: Request, res: Response) => {
  const updated = db.updateProduct(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, error: 'Product not found' });
  }
  res.json({ success: true, data: updated });
});

router.delete('/products/:id', (req: Request, res: Response) => {
  const deleted = db.deleteProduct(req.params.id);
  res.json({ success: deleted });
});

// --- Inventory & Restock ---
router.get('/inventory', (req: Request, res: Response) => {
  const { artisan_id } = req.query;
  const list = db.getInventory(artisan_id as string);
  res.json({ success: true, data: list });
});

router.post('/inventory/restock', (req: Request, res: Response) => {
  const { product_id, quantity, notes, voice_transcription } = req.body;
  if (!product_id || !quantity) {
    return res.status(400).json({ success: false, error: 'product_id and quantity are required' });
  }
  try {
    const result = db.restockProduct(product_id, Number(quantity), notes, voice_transcription);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/inventory/transactions', (req: Request, res: Response) => {
  const { artisan_id, product_id } = req.query;
  const txs = db.getInventoryTransactions(artisan_id as string, product_id as string);
  res.json({ success: true, data: txs });
});

// --- Leads CRM ---
router.get('/leads', (req: Request, res: Response) => {
  const { artisan_id, status, lead_type, search } = req.query;
  const leads = db.getLeads({
    artisan_id: artisan_id as string,
    status: status as any,
    lead_type: lead_type as any,
    search: search as string
  });
  res.json({ success: true, data: leads, count: leads.length });
});

router.get('/leads/:id', (req: Request, res: Response) => {
  const lead = db.getLeadById(req.params.id);
  if (!lead) {
    return res.status(404).json({ success: false, error: 'Lead not found' });
  }
  res.json({ success: true, data: lead });
});

router.post('/leads', (req: Request, res: Response) => {
  const lead = db.createLead(req.body);
  res.status(201).json({ success: true, data: lead });
});

router.put('/leads/:id/status', (req: Request, res: Response) => {
  const { status, notes } = req.body;
  const updated = db.updateLeadStatus(req.params.id, status, notes);
  if (!updated) {
    return res.status(404).json({ success: false, error: 'Lead not found' });
  }
  res.json({ success: true, data: updated });
});

// --- AI Agents Endpoints ---
router.post('/ai/analyze-photo', async (req: Request, res: Response) => {
  const { image_data_url, artisan_context, artisan_id } = req.body;
  if (!image_data_url) {
    return res.status(400).json({ success: false, error: 'image_data_url is required' });
  }
  try {
    const result = await photoAnalyzer.analyzePhoto(image_data_url, artisan_context, artisan_id || 'artisan_1');
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/ai/image-enhance', async (req: Request, res: Response) => {
  const { image_data_url, artisan_id } = req.body;
  if (!image_data_url) {
    return res.status(400).json({ success: false, error: 'image_data_url is required' });
  }
  try {
    const provider = getImageAIProvider();
    const result = await provider.enhance(image_data_url, artisan_id || 'artisan_1');
    res.json({ success: true, data: result, provider: provider.name });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/ai/voice-to-product', async (req: Request, res: Response) => {
  const { transcript, artisan_id } = req.body;
  if (!transcript) {
    return res.status(400).json({ success: false, error: 'Voice transcript is required' });
  }
  try {
    const result = await voiceAgent.extractProductAttributes(transcript, artisan_id || 'artisan_1');
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/ai/generate-catalogue', async (req: Request, res: Response) => {
  const { voice_attributes, image_hint, artisan_id } = req.body;
  try {
    const result = await catalogueGenerator.generateCatalogue(
      voice_attributes || {}, 
      image_hint,
      artisan_id || 'artisan_1'
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/ai/price-recommendation', async (req: Request, res: Response) => {
  const { material_cost, labour_cost, packaging_cost, shipping_cost, desired_margin_percent, category, craft_technique, artisan_id } = req.body;
  try {
    const result = await pricingAssistant.calculatePricing({
      material_cost,
      labour_cost,
      packaging_cost,
      shipping_cost,
      desired_margin_percent,
      category,
      craft_technique
    }, artisan_id || 'artisan_1');
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/ai/business-query', async (req: Request, res: Response) => {
  const { query, artisan_id } = req.body;
  if (!query) {
    return res.status(400).json({ success: false, error: 'Query is required' });
  }
  try {
    const result = await businessAssistant.handleQuery(query, artisan_id || 'artisan_1');
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- Customer Chatbot & RAG with Automatic Lead Generation ---
router.post('/chat', async (req: Request, res: Response) => {
  const { message, product_id, artisan_id, customer_name, customer_phone, customer_email, customer_session_id } = req.body;
  if (!message) {
    return res.status(400).json({ success: false, error: 'Message is required' });
  }
  try {
    const result = await customerChatRAG.answerQuestion(message, {
      productId: product_id,
      artisanId: artisan_id,
      customerName: customer_name,
      customerPhone: customer_phone,
      customerEmail: customer_email,
      customerSessionId: customer_session_id || `session_${Date.now()}`
    });
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- Subscriptions & Quotas ---
router.get('/subscriptions/plans', (req: Request, res: Response) => {
  const plans = db.getSubscriptionPlans();
  res.json({ success: true, data: plans });
});

router.get('/subscriptions/my', (req: Request, res: Response) => {
  const artisanId = (req.query.artisan_id as string) || 'artisan_1';
  const sub = db.getSubscriptionByArtisanId(artisanId);
  const quota = db.getAIUsageQuota(artisanId);
  res.json({ success: true, data: { subscription: sub, quota } });
});

router.post('/subscriptions/upgrade', (req: Request, res: Response) => {
  const { artisan_id, plan_id } = req.body;
  if (!artisan_id || !plan_id) {
    return res.status(400).json({ success: false, error: 'artisan_id and plan_id are required' });
  }
  const updated = db.upgradeSubscription(artisan_id, plan_id);
  res.json({ success: true, data: updated });
});

router.put('/subscriptions/plans/:id', (req: Request, res: Response) => {
  const updated = db.updateSubscriptionPlan(req.params.id, req.body);
  res.json({ success: true, data: updated });
});

// --- Notifications ---
router.get('/notifications', (req: Request, res: Response) => {
  const artisanId = (req.query.artisan_id as string) || 'artisan_1';
  const notifs = db.getNotifications(artisanId);
  res.json({ success: true, data: notifs });
});

router.put('/notifications/:id/read', (req: Request, res: Response) => {
  const ok = db.markNotificationAsRead(req.params.id);
  res.json({ success: ok });
});

// --- Admin Endpoints ---
router.get('/admin/analytics', (req: Request, res: Response) => {
  const analytics = db.getAdminAnalytics();
  res.json({ success: true, data: analytics });
});

router.get('/admin/ai-requests', (req: Request, res: Response) => {
  const { artisan_id, limit } = req.query;
  const logs = db.getAIRequests(artisan_id as string, Number(limit) || 50);
  res.json({ success: true, data: logs });
});

router.get('/admin/config', (req: Request, res: Response) => {
  const config = db.getConfig();
  res.json({ success: true, data: config });
});

router.put('/admin/config', (req: Request, res: Response) => {
  const updated = db.updateConfig(req.body);
  res.json({ success: true, data: updated });
});

export default router;
