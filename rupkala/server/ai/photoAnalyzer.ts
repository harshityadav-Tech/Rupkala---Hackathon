import { queryGeminiVision, isGeminiAvailable } from './geminiClient';
import { db } from '../db/database';

export interface PhotoAnalysisResult {
  gemini_configured: boolean;
  detected_category?: string;
  detected_category_hi?: string;
  craft_technique?: string;
  craft_technique_hi?: string;
  materials?: string;
  materials_hi?: string;
  dimensions?: string;
  colors?: string[];
  estimated_weight?: string;
  craftsmanship_style?: string;
  title_en?: string;
  title_hi?: string;
  short_desc_en?: string;
  short_desc_hi?: string;
  description_en?: string;
  description_hi?: string;
  highlights?: string[];
  recommended_tags?: string[];
  quality_score?: number;
  initial_costs?: {
    raw_material_name: string;
    quantity_used: string;
    material_cost: number;
    labour_cost: number;
    packaging_cost: number;
    shipping_cost: number;
    other_expenses: number;
    desired_margin_percent: number;
  };
  error?: string;
}

export class PhotoAnalyzer {
  name = 'Google-Gemini-1.5-Flash-Vision';

  async analyzePhoto(
    imageDataUrl: string,
    artisanContext?: { business_name?: string; location?: string; craft_category?: string },
    artisanId = 'artisan_1'
  ): Promise<PhotoAnalysisResult> {
    if (!isGeminiAvailable()) {
      return {
        gemini_configured: false,
        error: 'Google Gemini API key is not configured in .env. Please set GEMINI_API_KEY to enable live multimodal AI image analysis.'
      };
    }

    const startTime = Date.now();
    const systemPrompt = `You are an expert AI Cultural Craft Analyst and Multilingual E-Commerce Specialist for Indian Artisans on the Rupkala platform.
Analyze this authentic handcrafted Indian product image meticulously.
Identify the precise craft domain, materials, visible textures, colors, and craftsmanship.
Return STRICTLY valid JSON with no markdown backticks, following this structure:
{
  "detected_category": "Craft Category (e.g. Pottery & Ceramics, Metal Art, Handloom & Textiles, Woodcraft, Stone Carving, Leather, Jewelry)",
  "detected_category_hi": "Category in Hindi",
  "craft_technique": "Specific craft technique (e.g. Wheel-Thrown Terracotta & Kiln Fired, Dhokra Lost-Wax Casting, Chanderi Handloom Weaving, Sandalwood Jaali Relief)",
  "craft_technique_hi": "Technique in Hindi",
  "materials": "Specific natural materials used (e.g. River Bed Alluvial Clay, Pure Virgin Brass, Mulberry Silk with Gold Zari)",
  "materials_hi": "Materials in Hindi",
  "dimensions": "Estimated dimensions (e.g. Height: 8 Inches, Diameter: 4.5 Inches)",
  "colors": ["Primary Color", "Secondary Color", "Accent Color"],
  "estimated_weight": "Estimated weight (e.g. 650g - 1kg)",
  "craftsmanship_style": "Regional heritage style",
  "title_en": "Compelling marketplace product title in English",
  "title_hi": "Compelling marketplace product title in Hindi",
  "short_desc_en": "1-2 sentence compelling summary in English",
  "short_desc_hi": "1-2 sentence compelling summary in Hindi",
  "description_en": "Detailed cultural and craftsmanship product description in English",
  "description_hi": "Detailed cultural description in Hindi",
  "highlights": [
    "Key bullet 1 (e.g. 100% Genuine Handcrafted)",
    "Key bullet 2 (e.g. Eco-friendly & Non-toxic materials)",
    "Key bullet 3 (e.g. Authentic regional GI heritage)",
    "Key bullet 4"
  ],
  "recommended_tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "quality_score": 96,
  "initial_costs": {
    "raw_material_name": "Primary raw material name",
    "quantity_used": "1 Handcrafted Unit",
    "material_cost": 200,
    "labour_cost": 250,
    "packaging_cost": 40,
    "shipping_cost": 50,
    "other_expenses": 20,
    "desired_margin_percent": 50
  }
}`;

    const prompt = `Artisan Workshop Context: ${artisanContext?.business_name || 'Traditional Indian Artisan'}, Location: ${artisanContext?.location || 'India'}, Craft Domain: ${artisanContext?.craft_category || 'Handicrafts'}. Please analyze this uploaded product image.`;

    try {
      const responseText = await queryGeminiVision(imageDataUrl, prompt, systemPrompt);
      if (!responseText) {
        return {
          gemini_configured: true,
          error: 'Gemini Vision API did not return a response for this image.'
        };
      }

      // Parse JSON
      let cleaned = responseText.trim();
      if (cleaned.startsWith('```json')) {
        cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      const parsed = JSON.parse(cleaned);
      const duration = Date.now() - startTime;

      db.logAIRequest({
        request_id: `req_vision_${Date.now()}`,
        artisan_id: artisanId,
        feature: 'IMAGE_ENHANCE',
        provider: this.name,
        model: 'gemini-3.1-flash-lite',
        input_tokens: 520,
        output_tokens: 410,
        duration_ms: duration,
        estimated_cost_inr: 0.20,
        status: 'SUCCESS'
      });

      return {
        gemini_configured: true,
        detected_category: parsed.detected_category || 'Handicrafts & Traditional Art',
        detected_category_hi: parsed.detected_category_hi || 'हस्तशिल्प एवं पारंपरिक भारतीय कला',
        craft_technique: parsed.craft_technique || 'Traditional Handcrafted Technique',
        craft_technique_hi: parsed.craft_technique_hi || 'पारंपरिक हस्तशिल्प तकनीक',
        materials: parsed.materials || 'Natural Eco-Friendly Raw Materials',
        materials_hi: parsed.materials_hi || 'प्राकृतिक पर्यावरण-अनुकूल सामग्री',
        dimensions: parsed.dimensions || 'Approx. Standard Handcrafted Dimensions',
        colors: parsed.colors || ['Natural Earthy Tone', 'Antique Finish'],
        estimated_weight: parsed.estimated_weight || '750g - 1kg',
        craftsmanship_style: parsed.craftsmanship_style || 'Authentic Regional Indian Craft Heritage',
        title_en: parsed.title_en || 'Artisanal Handcrafted Heritage Product',
        title_hi: parsed.title_hi || 'पारंपरिक हस्तनिर्मित भारतीय कलाकृति',
        short_desc_en: parsed.short_desc_en || 'Authentic handcrafted creation preserving generational heritage.',
        short_desc_hi: parsed.short_desc_hi || 'पीढ़ियों से चली आ रही पारंपरिक कारीगरी से निर्मित अनूठी कलाकृति।',
        description_en: parsed.description_en || 'Painstakingly crafted by hand using authentic techniques and sustainable natural materials.',
        description_hi: parsed.description_hi || 'कुशल कारीगरों द्वारा शुद्ध प्राकृतिक सामग्रियों से तैयार की गई विशिष्ट कृति।',
        highlights: parsed.highlights || [
          '100% Genuine Handcrafted — No Machine Imitations',
          'Sustainable, Non-Toxic & Environmentally Friendly',
          'Generational Craft Technique Preserving Cultural Heritage',
          'Direct from Artisan Workshop to Buyers Worldwide'
        ],
        recommended_tags: parsed.recommended_tags || ['handicraft', 'handmade in india', 'rupkala'],
        quality_score: parsed.quality_score || 95,
        initial_costs: parsed.initial_costs || {
          raw_material_name: 'Natural Craft Material',
          quantity_used: '1 Unit',
          material_cost: 200,
          labour_cost: 250,
          packaging_cost: 40,
          shipping_cost: 50,
          other_expenses: 20,
          desired_margin_percent: 50
        }
      };
    } catch (err: any) {
      console.warn('Gemini Vision Parsing Error:', err);
      return {
        gemini_configured: true,
        error: `Failed to parse Gemini Vision response: ${err.message}`
      };
    }
  }
}

export const photoAnalyzer = new PhotoAnalyzer();
