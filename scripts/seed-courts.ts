/**
 * Import 50 seed courts into Supabase.
 * Usage: copy .env.example → .env.local, fill keys, then:
 *   npm run db:seed
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { CITY_COURTS } from '../src/data/courts';

function loadEnv() {
  for (const file of ['.env.local', '.env']) {
    const path = resolve(process.cwd(), file);
    if (!existsSync(path)) continue;
    for (const line of readFileSync(path, 'utf8').split('\n')) {
      const m = line.match(/^([^#=]+)=(.*)$/);
      if (m) process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '');
    }
  }
}

loadEnv();

const url = process.env.VITE_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(url, serviceKey);

async function main() {
  const rows = Object.entries(CITY_COURTS).flatMap(([city, courts]) =>
    courts.map(c => ({
      legacy_id: c.id,
      city,
      name: c.name,
      address: c.address,
      lat: c.lat,
      lng: c.lng,
      is_free: c.isFree,
      courts_count: c.courts,
      surface: c.surface,
      lighting: c.lighting,
      open_hours: c.openHours,
      tags: c.tags,
      user_submitted: false,
      status: 'approved',
    }))
  );

  const { error } = await supabase.from('courts').upsert(rows, { onConflict: 'legacy_id' });
  if (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
  console.log(`Seeded ${rows.length} courts.`);
}

main();
