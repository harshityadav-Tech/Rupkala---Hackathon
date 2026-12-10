import dotenv from 'dotenv';
dotenv.config();
import { getCleanApiKey } from '../server/ai/geminiClient';

async function testAllModels() {
  const apiKey = getCleanApiKey();
  const models = [
    'gemini-3.5-flash',
    'gemini-3.6-flash',
    'gemini-3.7-flash',
    'gemini-2.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-3-flash-preview',
    'gemini-flash-latest'
  ];

  const userPrompt = `Generate a JSON object for an Indian handcrafted product catalogue:
Category: Kitchen & Dining
Craft Technique: Wheel-Thrown Terracotta
Material: Pure River Terracotta Clay
Origin: Khurja
Artisan Notes: Handcrafted terracotta tea set with kettle and 6 cups.

Return JSON with keys: title_en, title_hi, short_desc_en, short_desc_hi, description_en, description_hi, b2b_description, highlights, search_tags, care_instructions_en, care_instructions_hi.`;

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 2000,
            responseMimeType: 'application/json'
          }
        })
      });
      const data = await res.json();
      if (res.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
        console.log(`✅ [${model}] SUCCESS! Output preview:`, data.candidates[0].content.parts[0].text.substring(0, 150));
      } else {
        console.log(`❌ [${model}] Status ${res.status}:`, data.error?.message || 'No text');
      }
    } catch (e: any) {
      console.log(`❌ [${model}] Exception:`, e.message);
    }
  }
}

testAllModels().catch(console.error);
