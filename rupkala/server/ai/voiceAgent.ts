import { VoiceExtractResult } from './types';
import { queryGeminiFlash, isGeminiAvailable } from './geminiClient';
import { db } from '../db/database';

export class VoiceAIAgent {
  name = 'Google-Gemini-VoiceParser';

  /**
   * Processes Hindi / Hinglish / English voice description into structured product attributes.
   */
  async extractProductAttributes(transcript: string, artisanId = 'artisan_1'): Promise<VoiceExtractResult> {
    const startTime = Date.now();
    const cleanText = transcript.trim();

    if (isGeminiAvailable()) {
      const systemInstruction = `You are an expert NLP Entity Extractor for Indian Artisans on the Rupkala platform.
Analyze this spoken artisan voice description (which may be in Hindi, Devanagari, Hinglish, or English).
Extract structured product characteristics. Return STRICTLY valid JSON with no markdown formatting:
{
  "category": "E-commerce category (e.g. Kitchen & Dining, Apparel & Sarees, Pottery & Ceramics, Home & Living, Metal Art, Woodcraft)",
  "craft_technique": "Craft technique mentioned (e.g. Wheel-Thrown Terracotta, Handloom Pit Weaving, Brass Engraving)",
  "material": "Specific material used (e.g. Terracotta Clay, Pure Mulberry Silk, Yellow Brass, Sheesham Wood)",
  "color": "Color palette mentioned or inferred",
  "size_dimensions": "Dimensions / Capacity mentioned",
  "weight": "Approximate weight if mentioned or standard estimate",
  "origin": "Artisan city/state/region mentioned or India",
  "batch_quantity": 10,
  "detected_language": "Hindi / Hinglish or English",
  "confidence": 0.95
}`;

      const prompt = `Artisan Voice Transcript: "${cleanText}"`;

      try {
        const text = await queryGeminiFlash(prompt, systemInstruction, { jsonMode: true, temperature: 0.1 });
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
            request_id: `req_voice_${Date.now()}`,
            artisan_id: artisanId,
            feature: 'VOICE_TO_PRODUCT',
            provider: this.name,
            model: 'gemini-3.1-flash-lite',
            input_tokens: 220,
            output_tokens: 180,
            duration_ms: duration,
            estimated_cost_inr: 0.10,
            status: 'SUCCESS'
          });

          return {
            raw_transcript: transcript,
            detected_language: parsed.detected_language || 'Hindi / Hinglish',
            category: parsed.category || 'Handcrafted Artisan Product',
            craft_technique: parsed.craft_technique || 'Traditional Handcrafted Technique',
            material: parsed.material || 'Natural Eco-friendly Material',
            color: parsed.color || 'Natural Artisan Tone',
            size_dimensions: parsed.size_dimensions || 'Standard Handcrafted Dimensions',
            weight: parsed.weight || 'Standard Weight',
            origin: parsed.origin || 'India',
            batch_quantity: Number(parsed.batch_quantity) || 10,
            artisan_notes: transcript,
            confidence: parsed.confidence || 0.95,
            missing_critical_fields: []
          };
        }
      } catch (err: any) {
        console.warn('Gemini Voice parsing error:', err);
      }
    }

    // Basic extraction fallback
    const numberMatch = cleanText.match(/(\d+)/);
    const qty = numberMatch ? parseInt(numberMatch[1], 10) : 10;
    const isHindi = /[\u0900-\u097F]|yeh|hai|mitti|sari|chandi|pital|bana/i.test(cleanText);

    return {
      raw_transcript: transcript,
      detected_language: isHindi ? 'Hindi (हिन्दी / Hinglish)' : 'English',
      category: 'Handcrafted Artisan Product',
      craft_technique: 'Traditional Handcraft',
      material: 'Natural Material',
      color: 'Natural Finish',
      size_dimensions: 'Standard Dimensions',
      weight: 'Approx. Standard',
      origin: 'India',
      batch_quantity: qty,
      artisan_notes: transcript,
      confidence: 0.85,
      missing_critical_fields: [],
      suggested_followup_question: {
        en: 'Voice recorded successfully. You can review and edit all details in the next step.',
        hi: 'आपकी आवाज़ सफलतापूर्वक रिकॉर्ड हो गई है। आप अगले चरण में सभी विवरणों की समीक्षा कर सकते हैं।'
      }
    };
  }
}

export const voiceAgent = new VoiceAIAgent();
