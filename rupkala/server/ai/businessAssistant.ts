import { db } from '../db/database';

export interface BusinessAssistantResponse {
  answer_en: string;
  answer_hi: string;
  action_type?: 'RESTOCK_ACTION' | 'SHOW_LEADS' | 'SHOW_LOW_STOCK' | 'SHOW_ANALYTICS' | 'GENERAL';
  action_data?: any;
}

export class AIBusinessAssistant {
  name = 'Rupkala-ArtisanAdvisor-v2';

  async handleQuery(query: string, artisanId = 'artisan_1'): Promise<BusinessAssistantResponse> {
    const startTime = Date.now();
    const clean = query.toLowerCase().trim();
    const products = db.getProducts({ artisan_id: artisanId });
    const inventory = db.getInventory(artisanId);
    const leads = db.getLeads({ artisan_id: artisanId });

    // Check for Voice Restocking Command (e.g. "20 aur bana diye", "restock 15", "add 30 units")
    const isRestockVoice = /aur bana diye|bana diye|restock|add stock|nug jod do|aur banaye|bana diya/i.test(clean);
    const numberMatch = clean.match(/(\d+)/);

    if (isRestockVoice && numberMatch) {
      const restockQty = parseInt(numberMatch[1], 10);
      // Find matching product or first low stock product or first product
      let targetProduct = products.find(p => clean.includes(p.title_en.toLowerCase()) || clean.includes(p.title_hi));
      if (!targetProduct) {
        // Pick low stock or primary product
        const lowStockInv = inventory.find(i => i.status === 'LOW_STOCK');
        if (lowStockInv && lowStockInv.product) {
          targetProduct = lowStockInv.product;
        } else {
          targetProduct = products[0];
        }
      }

      if (targetProduct) {
        const restockResult = db.restockProduct(
          targetProduct.id, 
          restockQty, 
          `Voice AI Restock: "${query}"`,
          query
        );

        const duration = Date.now() - startTime;
        db.logAIRequest({
          request_id: `req_voice_restock_${Date.now()}`,
          artisan_id: artisanId,
          feature: 'BUSINESS_ASSISTANT',
          provider: this.name,
          model: 'artisan-nlp-v2',
          input_tokens: 150,
          output_tokens: 110,
          duration_ms: duration,
          estimated_cost_inr: 0.10,
          status: 'SUCCESS'
        });

        return {
          answer_en: `✅ Successfully restocked **+${restockQty} units** for "${targetProduct.title_en}". New available stock is **${restockResult.inventory.available_qty} units**.`,
          answer_hi: `✅ **${targetProduct.title_hi}** में **+${restockQty} नग** सफलतापूर्वक जोड़ दिए गए हैं। अब कुल उपलब्ध स्टॉक **${restockResult.inventory.available_qty} नग** है।`,
          action_type: 'RESTOCK_ACTION',
          action_data: {
            productId: targetProduct.id,
            qtyAdded: restockQty,
            newTotal: restockResult.inventory.available_qty
          }
        };
      }
    }

    // Question: Low Stock / Restock needs ("Kaunsa product khatam hone wala hai?", "kya restock karun")
    if (clean.includes('khatam') || clean.includes('low') || clean.includes('restock') || clean.includes('stock kam') || clean.includes('kam stock')) {
      const lowStockItems = inventory.filter(i => i.status === 'LOW_STOCK' || i.available_qty <= i.min_threshold);
      if (lowStockItems.length > 0) {
        const itemNamesEn = lowStockItems.map(i => `${i.product?.title_en || 'Product'} (Only ${i.available_qty} left)`).join(', ');
        const itemNamesHi = lowStockItems.map(i => `${i.product?.title_hi || 'उत्पाद'} (केवल ${i.available_qty} बचे हैं)`).join(', ');
        return {
          answer_en: `⚠️ You have **${lowStockItems.length} product(s)** running low on stock: ${itemNamesEn}. We recommend producing a fresh batch today.`,
          answer_hi: `⚠️ आपके **${lowStockItems.length} उत्पाद** कम स्टॉक में हैं: ${itemNamesHi}। सलाह है कि आज ही इनका नया बैच तैयार करें।`,
          action_type: 'SHOW_LOW_STOCK',
          action_data: lowStockItems
        };
      } else {
        return {
          answer_en: `🎉 All your products currently have healthy workshop stock! None are below the minimum threshold.`,
          answer_hi: `🎉 आपके सभी उत्पादों में पर्याप्त स्टॉक मौजूद है! कोई भी उत्पाद न्यूनतम सीमा से नीचे नहीं है।`,
          action_type: 'GENERAL'
        };
      }
    }

    // Question: Total Stock ("Mere paas kitna stock hai?", "total stock")
    if (clean.includes('kitna stock') || clean.includes('total stock') || clean.includes('stock kitna') || clean.includes('inventory')) {
      const totalUnits = inventory.reduce((sum, i) => sum + i.available_qty, 0);
      const totalValuation = inventory.reduce((sum, i) => sum + (i.available_qty * (i.product?.final_price || 0)), 0);
      return {
        answer_en: `📦 You currently have **${totalUnits} total finished units** in stock across ${products.length} active listings, with an estimated retail valuation of **₹${totalValuation.toLocaleString('en-IN')}**.`,
        answer_hi: `📦 आपके पास ${products.length} उत्पादों में कुल **${totalUnits} तैयार नग** उपलब्ध हैं, जिनका अनुमानित कुल मूल्य **₹${totalValuation.toLocaleString('en-IN')}** है।`,
        action_type: 'SHOW_ANALYTICS'
      };
    }

    // Question: Top Selling / Inquiries ("Kaunsa product sabse zyada bik raha hai?")
    if (clean.includes('sabse zyada') || clean.includes('top product') || clean.includes('best seller') || clean.includes('biki') || clean.includes('enquiries')) {
      const sortedBySold = [...inventory].sort((a, b) => b.sold_qty - a.sold_qty);
      const top = sortedBySold[0];
      if (top && top.product) {
        return {
          answer_en: `🔥 Your highest performing craft is **"${top.product.title_en}"** with **${top.sold_qty} units sold** and high customer inquiry rates!`,
          answer_hi: `🔥 आपका सबसे लोकप्रिय उत्पाद **"${top.product.title_hi}"** है, जिसके अब तक **${top.sold_qty} नग बिक चुके हैं** और सबसे ज्यादा ग्राहक पूछताछ प्राप्त हो रही है!`,
          action_type: 'GENERAL'
        };
      }
    }

    // Question: Leads / Customers ("Meri nayi leads dikhao", "leads")
    if (clean.includes('lead') || clean.includes('customer') || clean.includes('grahak') || clean.includes('order')) {
      const newLeads = leads.filter(l => l.status === 'NEW' || l.status === 'INTERESTED');
      const totalValue = newLeads.reduce((sum, l) => sum + l.estimated_value, 0);
      return {
        answer_en: `💼 You have **${newLeads.length} active leads** worth **₹${totalValue.toLocaleString('en-IN')}**. Tap below to open your Leads CRM and message buyers directly on WhatsApp!`,
        answer_hi: `💼 आपके पास **₹${totalValue.toLocaleString('en-IN')}** मूल्य की **${newLeads.length} सक्रिय ग्राहक पूछताछ** हैं। सीधे ग्राहकों से संपर्क करने के लिए नीचे टैप करें!`,
        action_type: 'SHOW_LEADS',
        action_data: newLeads
      };
    }

    // Default friendly assistant fallback
    return {
      answer_en: `Namaste! I am your AI Business Manager. You can ask me about low stock items, total inventory value, top selling crafts, recent buyer leads, or simply say "20 aur bana diye" to update stock!`,
      answer_hi: `नमस्ते! मैं आपका AI व्यापार सहायक हूँ। आप मुझसे कम स्टॉक, कुल माल का मूल्य, सबसे ज्यादा बिकने वाले उत्पाद, नई ग्राहक लीड्स के बारे में पूछ सकते हैं, या बोलकर रीस्टॉक कर सकते हैं ("20 और बना दिए")!`,
      action_type: 'GENERAL'
    };
  }
}

export const businessAssistant = new AIBusinessAssistant();
