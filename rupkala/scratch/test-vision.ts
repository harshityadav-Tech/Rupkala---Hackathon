import dotenv from 'dotenv';
dotenv.config();
import { getCleanApiKey } from '../server/ai/geminiClient';

// A 1x1 transparent PNG data URL for testing
const testBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

async function testVisionModels() {
  const apiKey = getCleanApiKey();
  const models = [
    'gemini-3.1-flash-lite',
    'gemini-3-flash-preview',
    'gemini-3.7-flash',
    'gemini-3.5-flash-lite',
    'gemini-3.6-flash'
  ];

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: 'Describe what format this image is in and say "OK"' },
                {
                  inlineData: {
                    mimeType: 'image/png',
                    data: testBase64
                  }
                }
              ]
            }
          ]
        })
      });
      const data = await res.json();
      if (res.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
        console.log(`✅ [Vision ${model}] SUCCESS! Output:`, data.candidates[0].content.parts[0].text.trim().substring(0, 100));
      } else {
        console.log(`❌ [Vision ${model}] Status ${res.status}:`, data.error?.message || JSON.stringify(data));
      }
    } catch (e: any) {
      console.log(`❌ [Vision ${model}] Exception:`, e.message);
    }
  }
}

testVisionModels().catch(console.error);
