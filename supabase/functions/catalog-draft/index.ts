import { catalogDraft } from './handler.ts';

Deno.serve(catalogDraft({
  url: Deno.env.get('SUPABASE_URL') ?? '',
  anonKey: Deno.env.get('SUPABASE_ANON_KEY') ?? '',
  apiKey: Deno.env.get('OPENAI_API_KEY') ?? '',
  model: Deno.env.get('CATALOG_AI_MODEL') ?? '',
}));
