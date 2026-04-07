import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl!, supabaseAnonKey!);

async function check() {
  const t1 = await supabase.from('users').select('id', { count: 'exact' });
  const t2 = await supabase.from('subscriptions').select('id', { count: 'exact' });
  const t3 = await supabase.from('spending_history').select('id', { count: 'exact' });
  const t4 = await supabase.from('payments').select('id', { count: 'exact' });
  
  console.log("Users:", t1.count, t1.error);
  console.log("Apps:", t2.count, t2.error);
  console.log("History:", t3.count, t3.error);
  console.log("Payments:", t4.count, t4.error);
}

check();
