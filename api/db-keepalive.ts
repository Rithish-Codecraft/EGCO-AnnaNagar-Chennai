import { handleSchedule } from '@vercel/schedules';

export const POST = handleSchedule(async (metadata) => {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.warn(
      `[db-keepalive] Skipped run ${metadata.executionId}: Supabase env vars missing.`
    );
    return;
  }

  const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/restaurant_settings?select=id&limit=1`;
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `[db-keepalive] Supabase ping failed (${response.status}): ${body}`
    );
  }

  const rows = (await response.json()) as Array<{ id: string }>;
  console.log(
    `[db-keepalive] ${metadata.name} ok (exec=${metadata.executionId}, scheduled=${metadata.scheduledAt.toISOString()}, rows=${rows.length})`
  );
});
