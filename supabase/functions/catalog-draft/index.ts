import { catalogDraft } from './handler.ts';

const provider = Deno.env.get('CATALOG_AI_PROVIDER') ?? 'openai';
Deno.serve(catalogDraft({
  url: Deno.env.get('SUPABASE_URL') ?? '',
  anonKey: Deno.env.get('SUPABASE_ANON_KEY') ?? '',
  provider,
  apiKey: Deno.env.get(provider === 'gemini' ? 'GEMINI_API_KEY' : 'OPENAI_API_KEY') ?? '',
  model: Deno.env.get('CATALOG_AI_MODEL') ?? (provider === 'gemini' ? 'gemini-3.5-flash-lite' : ''),
}));
