import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { subscriptions, users } from '../lib/dummyData';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing Supabase environment variables in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function seedDatabase() {
  console.log('Seeding Users...');
  for (const user of users) {
    const { error } = await supabase.from('users').insert({
      id: "00000000-0000-0000-0000-" + user.id.padStart(12, '0'), // Fake UUID based on ID
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      status: user.status,
      department: user.department,
      join_date: user.joinDate,
    });
    if (error) console.error("Error inserting user:", user.name, error.message);
  }

  console.log('Seeding Subscriptions...');
  for (const sub of subscriptions) {
    const { error } = await supabase.from('subscriptions').insert({
      id: "10000000-0000-0000-0000-" + sub.id.padStart(12, '0'), // Fake UUID
      name: sub.name,
      provider: sub.provider,
      status: sub.status,
      cost: sub.cost,
      billing_cycle: sub.billingCycle,
      category: sub.category,
      next_billing_date: sub.nextBillingDate,
      last_billed_date: sub.lastBilledDate,
      tags: sub.tags,
    });
    if (error) console.error("Error inserting subscription:", sub.name, error.message);
  }

  console.log('Seeding Complete! 🎉');
}

seedDatabase()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
