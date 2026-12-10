import dotenv from 'dotenv';
dotenv.config();

const GEMINI_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.7-flash',
  'gemini-3.6-flash',
  'gemini-flash-latest'
];

function getCleanApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key.trim() === '') return null;
  return key.trim();
}

async function queryGeminiFlash(
  prompt: string,
  systemInstruction?: string,
  options: { temperature?: number; jsonMode?: boolean } = {}
): Promise<string | null> {
  const apiKey = getCleanApiKey();
  if (!apiKey) return null;

  const requestBody: any = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: options.temperature ?? 0.3,
      maxOutputTokens: 2500,
      ...(options.jsonMode ? { responseMimeType: 'application/json' } : {})
    }
  };

  if (systemInstruction) {
    requestBody.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  for (const model of GEMINI_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          console.log(`[GEMINI SUCCESS using ${model}]`);
          return text;
        }
      } else {
        const errJson = await res.json().catch(() => ({}));
        console.warn(`[GEMINI ${model} Status ${res.status}]:`, errJson?.error?.message || res.statusText);
      }
    } catch (err: any) {
      console.warn(`[GEMINI ${model} Network Error]:`, err.message);
    }
  }

  return null;
}

async function testFullCatalogue() {
  const systemInstruction = `You are an expert AI E-Commerce Copywriter and Indian Craft Heritage Storyteller for Rupkala.
Generate a structured, authentic, SEO-optimized e-commerce catalog for a handcrafted product.
Return strictly valid JSON with no markdown backticks:
{
  "title_en": "Compelling marketplace title in English",
  "title_hi": "Compelling marketplace title in Hindi",
  "short_desc_en": "1-2 sentence compelling summary in English",
  "short_desc_hi": "1-2 sentence summary in Hindi",
  "description_en": "Detailed 2-3 paragraph cultural and craftsmanship story in English",
  "description_hi": "Detailed 2-3 paragraph story in Hindi",
  "b2b_description": "Wholesale and corporate buyer notes in English",
  "highlights": ["Highlight 1", "Highlight 2", "Highlight 3", "Highlight 4"],
  "search_tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "care_instructions_en": "Care instructions in English",
  "care_instructions_hi": "Care instructions in Hindi"
}`;

  const userPrompt = `Product Details:
Category: Kitchen & Dining
Craft Technique: Wheel-Thrown Terracotta
Material: Pure River Terracotta Clay
Colors: Natural Earth Red / Terracotta
Origin: Khurja
Artisan Spoken Description: "यह हाथ से बनाया हुआ शुद्ध टेराकोटा चाय सेट है। इसमें 6 कुल्हड़ और 1 केतली है। हमने खुर्जा की शुद्ध मिट्टी से चाक पर बनाया है। 20 नग तैयार हैं।"
Please generate the complete e-commerce product catalog.`;

  const text = await queryGeminiFlash(userPrompt, systemInstruction, { jsonMode: true, temperature: 0.3 });
  if (text) {
    let cleaned = text.trim();
    if (cleaned.startsWith('```json')) {
      cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    const parsed = JSON.parse(cleaned);
    console.log('Successfully parsed generated catalogue:');
    console.log('Title (EN):', parsed.title_en);
    console.log('Title (HI):', parsed.title_hi);
    console.log('Description (EN):', parsed.description_en);
    console.log('Description (HI):', parsed.description_hi);
    console.log('Highlights:', parsed.highlights);
  } else {
    console.error('Failed to get response');
  }
}

testFullCatalogue().catch(console.error);
