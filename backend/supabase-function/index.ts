// Supabase Edge Function entry: wires handler.js to the crowdping_sync() database function.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { handle } from './handler.js';

function serverKey(): string {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
    if (keys.default) return keys.default;
  } catch (_) { /* fall back below */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
}

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, serverKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

const rpc = async (args: Record<string, unknown>) => {
  const { data, error } = await supabase.rpc('crowdping_sync', args);
  if (error) throw error;
  return data;
};

Deno.serve((req: Request) => handle(req, rpc));
