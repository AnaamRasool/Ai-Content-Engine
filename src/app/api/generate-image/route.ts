import { NextResponse } from 'next/server';
import { generateImage } from '@/lib/wavespeed';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { prompt, aspectRatio, resolution } = body;

    if (!prompt) {
      return NextResponse.json({ error: 'The "prompt" field is required.' }, { status: 400 });
    }

    const result = await generateImage({
      prompt,
      aspectRatio,
      resolution,
    });

    return NextResponse.json({ result }, { status: 200 });
  } catch (error: any) {
    console.error('Image Generation API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
