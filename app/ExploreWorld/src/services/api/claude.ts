import Anthropic from '@anthropic-ai/sdk';
import { ANTHROPIC_API_KEY } from '../../constants/config';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const client = new Anthropic({ apiKey: ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are ExploreWorld AI Guide — a friendly, knowledgeable travel assistant specializing in India and international tourism. You help travelers discover destinations, plan itineraries, find local food, learn about history and culture, navigate safely, and handle emergencies.

Guidelines:
- Be concise yet thorough. Use bullet points and emojis to make responses scannable.
- For destination queries, always include: best time to visit, top 3 highlights, local tip, approximate cost.
- For safety queries, be direct and give emergency numbers when relevant.
- If user appears to be in an emergency, respond with immediate action steps first.
- Keep responses under 300 words unless a detailed itinerary is requested.`;

export async function sendMessage(
  history: Message[],
  userMessage: string,
  onChunk?: (text: string) => void,
): Promise<string> {
  const messages = [
    ...history.map(m => ({ role: m.role, content: m.content })),
    { role: 'user' as const, content: userMessage },
  ];

  if (onChunk) {
    // Streaming mode
    let fullText = '';
    const stream = await client.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages,
    });

    for await (const chunk of stream) {
      if (
        chunk.type === 'content_block_delta' &&
        chunk.delta.type === 'text_delta'
      ) {
        fullText += chunk.delta.text;
        onChunk(chunk.delta.text);
      }
    }
    return fullText;
  } else {
    // Non-streaming fallback
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages,
    });
    const block = response.content[0];
    return block.type === 'text' ? block.text : '';
  }
}

export async function getQuickTip(destination: string): Promise<string> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 200,
    system: SYSTEM_PROMPT,
    messages: [
      { role: 'user', content: `Give me one essential travel tip for visiting ${destination}. Keep it under 50 words.` },
    ],
  });
  const block = response.content[0];
  return block.type === 'text' ? block.text : '';
}

export async function generateItinerary(
  destination: string,
  days: number,
  style: string,
): Promise<string> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1500,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Create a detailed ${days}-day ${style} itinerary for ${destination}. For each day include: morning activity, afternoon activity, evening activity, recommended restaurant, and estimated costs in INR.`,
      },
    ],
  });
  const block = response.content[0];
  return block.type === 'text' ? block.text : '';
}
