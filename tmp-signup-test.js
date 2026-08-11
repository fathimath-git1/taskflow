const fs = require('fs');
const path = require('path');
const envPath = path.join(process.cwd(), '.env.local');
const env = fs.readFileSync(envPath, 'utf8').split(/\r?\n/).reduce((acc, line) => {
  const match = line.match(/^([^=#]+)=(.*)$/);
  if (match) acc[match[1].trim()] = match[2].trim();
  return acc;
}, {});

if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
  console.error('Missing Supabase env vars');
  process.exit(1);
}

const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
(async () => {
  const email = `test+${Date.now()}@example.com`;
  const password = 'testing123';
  console.log('Signup test email:', email);
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: 'Test User' } },
  });
  console.log('data:', JSON.stringify(data, null, 2));
  console.log('error:', JSON.stringify(error, null, 2));
})();
