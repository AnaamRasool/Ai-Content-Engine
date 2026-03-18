import { NextResponse } from 'next/server';
import { generateText } from '@/lib/wavespeed';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'The "messages" array field is required.' },
        { status: 400 }
      );
    }

    const result = await generateText({ messages });

    return NextResponse.json({ result }, { status: 200 });
  } catch (error: any) {
    console.error('Text Generation API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
