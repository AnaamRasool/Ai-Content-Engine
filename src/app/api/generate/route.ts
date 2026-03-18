import { NextResponse } from 'next/server';
import { googleSearch } from '@/lib/serp';
import { generateText, generateImage } from '@/lib/wavespeed';

export const maxDuration = 60; // Allow 60 seconds max for Vercel Hobby

export async function POST(request: Request) {
  try {
    const { niche } = await request.json();

    if (!niche) {
      return NextResponse.json({ error: 'Niche is required' }, { status: 400 });
    }

    // 1. Researcher: Get latest trends using SerpApi
    let trendsContext = '';
    try {
      const searchResults = await googleSearch(`latest viral trends in ${niche} 2026`);
      trendsContext = searchResults
        .slice(0, 5) // Take top 5
        .map(res => `${res.title}: ${res.snippet}`)
        .join('\n');
    } catch (e: any) {
      console.error('Search failed, falling back to basic knowledge', e.message);
      trendsContext = `Focus on general high-engagement patterns for ${niche}.`;
    }

    // 2. Editor & Director: Generate 3 viral posts and corresponding image prompts using Gemini
    const systemPrompt = `You are a viral content strategist and creative director for the niche: ${niche}.
Here are the latest trends:
${trendsContext}

Your task:
Generate exactly 3 ready-to-publish social media posts. Each post MUST be substantive, providing value or insightful commentary on the specific trend mentioned. 
Avoid generic clickbait hooks; instead, write a full, engaging post body (2-4 sentences) that would actually perform well.

For each post, also create a highly detailed, cinematic image generation prompt that perfectly matches the post's context.

Return ONLY a valid JSON array of objects. Do not wrap it in markdown block quotes. Format:
[
  {
    "content": "The full post body goes here...",
    "imagePrompt": "A highly detailed visual description for the image generation model..."
  }
]`;

    let generatedData = [];
    try {
      const textResponse = await generateText({
        messages: [
          { role: 'system', content: 'You are an API that outputs only raw JSON arrays.' },
          { role: 'user', content: systemPrompt }
        ]
      });

      let rawContent = textResponse.choices[0].message.content.trim();
      // Remove possible markdown formatting from the response
      if (rawContent.startsWith('```json')) {
        rawContent = rawContent.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (rawContent.startsWith('```')) {
        rawContent = rawContent.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      generatedData = JSON.parse(rawContent);

      if (!Array.isArray(generatedData) || generatedData.length !== 3) {
        throw new Error('AI did not return exactly 3 posts');
      }
    } catch (e: any) {
      console.error('Text generation failed:', e.message);
      return NextResponse.json({ error: 'Failed to generate post content.' }, { status: 500 });
    }

    // 3. Designer: Generate images in parallel using Wavespeed AI
    const postsWithImages = await Promise.all(
      generatedData.map(async (item: any, index: number) => {
        let imageUrl = '';
        try {
          const imageRes = await generateImage({
             prompt: item.imagePrompt,
             aspectRatio: '16:9',
             resolution: '1k'
          });
          // Assuming the Wavespeed API returns the url in an `output` array or field.
          // Using base64 could take a while but let's assume valid URL output.
          imageUrl = imageRes?.data?.outputs?.[0] || 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop';
        } catch (e: any) {
          console.error(`Image generation for item ${index} failed:`, e.message);
          // Fallback image
          imageUrl = 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop';
        }

        return {
          id: Date.now().toString() + '-' + index,
          content: item.content,
          imageUrl,
          status: 'Draft'
        };
      })
    );

    return NextResponse.json({ posts: postsWithImages });
  } catch (error: any) {
    console.error('Generate Route Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
