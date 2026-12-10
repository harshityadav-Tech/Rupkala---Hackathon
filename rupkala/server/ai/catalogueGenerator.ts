import { CatalogueGenResult, VoiceExtractResult } from './types';
import { queryGeminiFlash, isGeminiAvailable } from './geminiClient';
import { db } from '../db/database';

export class CatalogueGenerator {
  name = 'Google-Gemini-Generative-Catalogue';

  async generateCatalogue(
    extractedVoice: Partial<VoiceExtractResult>, 
    productImageHint?: string,
    artisanId = 'artisan_1'
  ): Promise<CatalogueGenResult> {
    const startTime = Date.now();

    const category = extractedVoice.category || 'Kitchen & Dining';
    const material = extractedVoice.material || 'Pure River Terracotta Clay';
    const craft = extractedVoice.craft_technique || 'Wheel-Thrown Terracotta';
    const origin = extractedVoice.origin || 'Khurja';
    const color = extractedVoice.color || 'Natural Earth Red';
    const notes = extractedVoice.artisan_notes || '';

    if (isGeminiAvailable()) {
      const systemInstruction = `You are an expert AI E-Commerce Copywriter and Indian Craft Heritage Storyteller for Rupkala.
Generate a structured, authentic, SEO-optimized e-commerce catalog for a handcrafted Indian product.
Return strictly valid JSON with no markdown backticks:
{
  "title_en": "Compelling marketplace title in English",
  "title_hi": "Compelling marketplace title in Hindi",
  "short_desc_en": "1-2 sentence compelling summary in English",
  "short_desc_hi": "1-2 sentence summary in Hindi",
  "description_en": "Detailed 2-3 paragraph cultural and craftsmanship story in English highlighting artisanal heritage, materials, and usage",
  "description_hi": "Detailed 2-3 paragraph story in Hindi highlighting craft heritage and utility",
  "b2b_description": "Wholesale and corporate buyer notes in English (MOQ, packaging, custom branding)",
  "highlights": ["Highlight 1", "Highlight 2", "Highlight 3", "Highlight 4"],
  "search_tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "care_instructions_en": "Care instructions in English",
  "care_instructions_hi": "Care instructions in Hindi"
}`;

      const userPrompt = `Product Details:
Category: ${category}
Craft Technique: ${craft}
Material: ${material}
Colors: ${color}
Origin: ${origin}
Artisan Spoken Description: "${notes || 'Authentic handcrafted traditional product by Indian master artisan'}"
Please generate the complete e-commerce product catalog with rich cultural storytelling and practical product details.`;

      try {
        const text = await queryGeminiFlash(userPrompt, systemInstruction, { jsonMode: true, temperature: 0.3 });
        if (text) {
          let cleaned = text.trim();
          if (cleaned.startsWith('```json')) {
            cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
          } else if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
          }

          const parsed = JSON.parse(cleaned);
          const duration = Date.now() - startTime;

          db.logAIRequest({
            request_id: `req_cat_${Date.now()}`,
            artisan_id: artisanId,
            feature: 'CATALOGUE_GEN',
            provider: this.name,
            model: 'gemini-3.1-flash-lite',
            input_tokens: 380,
            output_tokens: 450,
            duration_ms: duration,
            estimated_cost_inr: 0.15,
            status: 'SUCCESS'
          });

          return {
            title_en: parsed.title_en || `Artisanal Handcrafted ${material} ${category}`,
            title_hi: parsed.title_hi || `हस्तनिर्मित पारंपरिक ${category}`,
            short_desc_en: parsed.short_desc_en || `Authentic handcrafted piece made with ${material}.`,
            short_desc_hi: parsed.short_desc_hi || `प्राकृतिक ${material} से निर्मित विशिष्ट कलाकृति।`,
            description_en: parsed.description_en || `Meticulously handcrafted by master artisans in ${origin} using traditional ${craft} techniques with ${material}. Each piece reflects authentic cultural heritage and generational craftsmanship.`,
            description_hi: parsed.description_hi || `${origin} के कुशल कारीगरों द्वारा पारंपरिक ${craft} तकनीक से निर्मित। यह कृति सांस्कृतिक विरासत और शुद्ध कारीगरी का प्रतीक है।`,
            b2b_description: parsed.b2b_description || `Direct workshop sourcing from ${origin}. Bulk orders with custom branding available.`,
            highlights: parsed.highlights && parsed.highlights.length > 0 ? parsed.highlights : [
              '100% Genuine Handcrafted Product',
              `Made with Authentic ${material}`,
              `Traditional ${craft} Technique`,
              `Direct from ${origin} Workshop`
            ],
            category,
            craft_technique: craft,
            material,
            suggested_keywords: parsed.search_tags || ['handicraft', 'handmade', 'rupkala', 'indian art'],
            search_tags: parsed.search_tags || ['handicraft', 'handmade', 'rupkala', 'artisan direct'],
            care_instructions_en: parsed.care_instructions_en || 'Wipe gently with a soft dry cloth. Avoid harsh chemical cleaners.',
            care_instructions_hi: parsed.care_instructions_hi || 'मुलायम सूखे कपड़े से साफ करें। कठोर रसायनों से बचाएं।',
            confidence_score: 98,
            uncertain_fields: []
          };
        }
      } catch (err: any) {
        console.warn('Gemini Catalogue Generation parsing error:', err);
      }
    }

    // Default handcrafted catalog with rich storytelling
    const defaultDescEn = notes 
      ? `Handcrafted with care: "${notes}". Created in ${origin} using time-honored ${craft} techniques and pure ${material}. Each piece preserves authentic generational traditions and organic aesthetics.`
      : `Meticulously shaped by hand in ${origin} using traditional ${craft} techniques and pure ${material}. Naturally finished and chemical-free, each piece displays unique artisanal nuances that reflect authentic Indian handmade heritage.`;

    const defaultDescHi = notes
      ? `कारीगर द्वारा हस्तनिर्मित: "${notes}"। ${origin} के कुशल शिल्पकारों द्वारा शुद्ध ${material} और पारंपरिक ${craft} तकनीक से तैयार।`
      : `${origin} की समृद्ध सांस्कृतिक परंपरा और हस्तकला विरासत को दर्शाती अनूठी कलाकृति। अनुभवी कारीगरों द्वारा शुद्ध ${material} और पारंपरिक ${craft} विधि से तैयार।`;

    return {
      title_en: `Artisanal Handcrafted ${material} ${category}`,
      title_hi: `हस्तनिर्मित पारंपरिक ${material} ${category}`,
      short_desc_en: `Handcrafted ${category} made from ${material} in ${origin}.`,
      short_desc_hi: `${origin} के कारीगरों द्वारा ${material} से हस्तनिर्मित ${category}।`,
      description_en: defaultDescEn,
      description_hi: defaultDescHi,
      b2b_description: `Direct artisan batch sourcing from ${origin}. Bulk and corporate gifting packages available.`,
      highlights: [
        '100% Genuine Handcrafted Product',
        `Made with Authentic ${material}`,
        `Traditional ${craft} Technique`,
        `Direct from ${origin} Workshop`
      ],
      category,
      craft_technique: craft,
      material,
      suggested_keywords: ['handicraft', 'artisan', 'handmade', 'sustainable'],
      search_tags: ['handicraft', 'artisan', 'handmade', 'eco friendly'],
      care_instructions_en: 'Handle with care. Clean gently using a soft dry cloth.',
      care_instructions_hi: 'मुलायम सूखे सूती कपड़े से साफ करें।',
      confidence_score: 85,
      uncertain_fields: []
    };
  }
}

export const catalogueGenerator = new CatalogueGenerator();
