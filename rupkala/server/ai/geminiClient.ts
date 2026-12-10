/**
 * Google Gemini Generative AI Client
 * Connects to Google Generative Language API with automatic multi-model fallback:
 * gemini-3.1-flash-lite -> gemini-3-flash-preview -> gemini-3.5-flash-lite -> gemini-3.7-flash -> gemini-3.6-flash -> gemini-flash-latest
 */

export const GEMINI_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.7-flash',
  'gemini-3.6-flash',
  'gemini-flash-latest'
];

export function getCleanApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key.trim() === '') return null;
  return key.trim();
}

export function isGeminiAvailable(): boolean {
  const key = getCleanApiKey();
  return Boolean(key && key.length > 5);
}

export interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    code: number;
    message: string;
    status: string;
  };
}

/**
 * Text & Chat Query using Gemini with automatic model fallback
 */
export async function queryGeminiFlash(
  prompt: string,
  systemInstruction?: string,
  options: { temperature?: number; jsonMode?: boolean } = {}
): Promise<string | null> {
  const apiKey = getCleanApiKey();
  if (!apiKey) {
    return null;
  }

  const requestBody: any = {
    contents: [
      {
        parts: [{ text: prompt }]
      }
    ],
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

  // Iterate over available models for resilient high-availability
  for (const model of GEMINI_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (res.ok) {
        const data: GeminiResponse = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return text;
        }
      } else {
        const errJson = await res.json().catch(() => ({}));
        console.warn(`[GEMINI ${model} HTTP ${res.status}]:`, errJson?.error?.message || res.statusText);
      }
    } catch (err: any) {
      console.warn(`[GEMINI ${model} NETWORK ERROR]:`, err.message);
    }
  }

  console.error('[GEMINI] All candidate models failed to generate content.');
  return null;
}

/**
 * Multimodal Vision Analysis using Gemini with automatic model fallback
 */
export async function queryGeminiVision(
  imageDataUrl: string,
  prompt: string,
  systemInstruction?: string
): Promise<string | null> {
  const apiKey = getCleanApiKey();
  if (!apiKey) {
    return null;
  }

  // Parse mime type and raw base64 data
  let mimeType = 'image/jpeg';
  let base64Data = imageDataUrl;

  if (imageDataUrl.startsWith('data:')) {
    const match = imageDataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (match) {
      mimeType = match[1];
      base64Data = match[2];
    }
  }

  const requestBody: any = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
      maxOutputTokens: 2500
    }
  };

  if (systemInstruction) {
    requestBody.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  // Iterate over available models for vision
  for (const model of GEMINI_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (res.ok) {
        const data: GeminiResponse = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return text;
        }
      } else {
        const errJson = await res.json().catch(() => ({}));
        console.warn(`[GEMINI VISION ${model} HTTP ${res.status}]:`, errJson?.error?.message || res.statusText);
      }
    } catch (err: any) {
      console.warn(`[GEMINI VISION ${model} NETWORK ERROR]:`, err.message);
    }
  }

  console.error('[GEMINI VISION] All candidate models failed.');
  return null;
}
