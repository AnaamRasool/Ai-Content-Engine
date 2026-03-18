import { getJson } from 'serpapi';

const SERPAPI_KEY = process.env.SERPAPI_KEY;

export interface GoogleSearchResult {
  title: string;
  link: string;
  snippet: string;
}

export async function googleSearch(query: string): Promise<GoogleSearchResult[]> {
  if (!SERPAPI_KEY || SERPAPI_KEY === 'your_serpapi_key_here') {
    throw new Error('SERPAPI_KEY is not configured properly in your environment variables.');
  }

  try {
    const response = await getJson({
      engine: 'google',
      api_key: SERPAPI_KEY,
      q: query,
      num: 10, // Default to 10 results
    });

    const results = response.organic_results || [];

    return results.map((result: any) => ({
      title: result.title,
      link: result.link,
      snippet: result.snippet,
    }));
  } catch (error) {
    console.error('Error in googleSearch utility:', error);
    throw error;
  }
}
