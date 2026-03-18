const WAVESPEED_API_KEY = process.env.WAVESPEED_API_KEY;

export interface GenerateImageParams {
  prompt: string;
  aspectRatio?: '16:9' | '1:1' | '9:16' | '4:3' | '3:4';
  resolution?: '1k' | '2k' | '4k';
}

export async function generateImage({
  prompt,
  aspectRatio = '16:9',
  resolution = '1k',
}: GenerateImageParams): Promise<any> {
  if (!WAVESPEED_API_KEY || WAVESPEED_API_KEY === 'your_wavespeed_key_here') {
    throw new Error('WAVESPEED_API_KEY is not configured properly in your environment variables.');
  }

  const payload = {
    aspect_ratio: aspectRatio,
    enable_base64_output: false,
    enable_sync_mode: true,
    enable_web_search: false,
    output_format: 'png',
    prompt,
    resolution,
  };

  try {
    const response = await fetch('https://api.wavespeed.ai/api/v3/google/nano-banana-2/text-to-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${WAVESPEED_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Wavespeed API Error: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error generating image via Wavespeed AI:', error);
    throw error;
  }
}

export interface GenerateTextParams {
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[];
}

export async function generateText({ messages }: GenerateTextParams): Promise<any> {
  if (!WAVESPEED_API_KEY || WAVESPEED_API_KEY === 'your_wavespeed_key_here') {
    throw new Error('WAVESPEED_API_KEY is not configured properly in your environment variables.');
  }

  const payload = {
    model: 'google/gemini-3.1-flash-lite-preview',
    messages,
  };

  try {
    const response = await fetch('https://llm.wavespeed.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${WAVESPEED_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Wavespeed API Error: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error generating text via Wavespeed AI:', error);
    throw error;
  }
}
