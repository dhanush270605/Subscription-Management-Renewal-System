import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing Supabase environment variables in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Huge array of Tamil first names
const tamilFirstNames = [
  'Aadhavan','Aarthi','Anbu','Arul','Bhuvana','Chezhian','Deivanai','Dhanush','Elango','Gowri',
  'Ilangovan','Ilavenil','Inba','Kadhir','Kannan','Karthik','Kavya','Kumaran','Madhavan','Malathi',
  'Manickam','Maran','Mathi','Meenakshi','Mugilan','Muthu','Nandini','Nedumaran','Nila','Oviya',
  'Pari','Ponni','Poompavai','Prabhu','Prakash','Pramadha','Pugal','Radha','Raghavan','Rajan',
  'Ramya','Ravi','Senthil','Selvam','Sivagami','Sivaraman','Sundari','Tamilselvan','Thamarai','Thenmozhi',
  'Thirumalai','Uma','Vadivelu','Valluvan','Vasanth','Velan','Venkat','Vennila','Vetri','Vidhya',
  'Vignesh','Vijay','Vinoth','Yazhini','Yuvan','Azhagu','Kabilan','Kayalvizhi','Kovalan','Madhavi',
  'Nakkiran','Silambarasan','Vanathi','Vilavan','Amudha','Ezhil','Iniyan','Kuzhali','Malar','Senthamizh'
];

const tamilLastNames = [
  'Arumugam','Balasubramanian','Chandran','Chettiar','Devar','Gounder','Iyer','Kamaraj','Kandasamy','Krishnan',
  'Murugan','Muthusamy','Nadar','Narayanan','Natarajan','Padayachi','Pandian','Pillai','Ramasamy','Rao',
  'Reddy','Somasundaram','Srinivasan','Subramanian','Sundaram','Thangavel','Thevar','Vanniyar','Velayutham','Viswanathan'
];

const departments = ['Engineering','Design','Product','Marketing','Finance','Operations','Sales','Support','HR','Legal','Data Science','DevOps','QA'];

async function seedDatabase() {
  console.log('Clearing old data...');
  await supabase.from('payments').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('spending_history').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('user_subscriptions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('subscriptions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('users').delete().neq('email', 'demo@subtrack.com');

  console.log('Seeding 32 Apps...');
  const appsData = [
    {name:'Figma Pro',provider:'Figma',category:'Design',cost:998},
    {name:'GitHub Enterprise',provider:'GitHub',category:'Development',cost:19150},
    {name:'Slack Professional',provider:'Slack',category:'Communication',cost:749},
    {name:'Notion Plus',provider:'Notion',category:'Productivity',cost:832},
    {name:'Vercel Pro',provider:'Vercel',category:'Hosting',cost:1665},
    {name:'DataDog Premium',provider:'DataDog',category:'Monitoring',cost:37440},
    {name:'Stripe Standard',provider:'Stripe',category:'Payments',cost:0},
    {name:'AWS Cloud',provider:'Amazon',category:'Infrastructure',cost:236160},
    {name:'Supabase Pro',provider:'Supabase',category:'Database',cost:2080},
    {name:'Sentry Premium',provider:'Sentry',category:'Monitoring',cost:8230},
    {name:'Adobe Creative Cloud',provider:'Adobe',category:'Design',cost:4573},
    {name:'Linear Pro',provider:'Linear',category:'Project Management',cost:832},
    {name:'Microsoft 365 E3',provider:'Microsoft',category:'Productivity',cost:174720},
    {name:'AWS Business Support',provider:'Amazon',category:'Infrastructure',cost:83200},
    {name:'Zoom Business',provider:'Zoom',category:'Communication',cost:14976},
    {name:'Tableau Creator',provider:'Tableau',category:'Analytics',cost:166400},
    {name:'JetBrains All Products',provider:'JetBrains',category:'Development',cost:24960},
    {name:'Figma Organization',provider:'Figma',category:'Design',cost:41600},
    {name:'Jira Software Cloud',provider:'Atlassian',category:'Project Management',cost:33280},
    {name:'Notion Teams',provider:'Notion',category:'Productivity',cost:16640},
    {name:'1Password Teams',provider:'1Password',category:'Security',cost:12480},
    {name:'HubSpot Enterprise',provider:'HubSpot',category:'CRM',cost:249600},
    {name:'Salesforce CRM',provider:'Salesforce',category:'CRM',cost:374400},
    {name:'Zendesk Suite',provider:'Zendesk',category:'Support',cost:49920},
    {name:'Postman Professional',provider:'Postman',category:'Development',cost:8316},
    {name:'GitLab Ultimate',provider:'GitLab',category:'Development',cost:62400},
    {name:'Confluence Data Center',provider:'Atlassian',category:'Documentation',cost:41600},
    {name:'Miro Business',provider:'Miro',category:'Productivity',cost:16640},
    {name:'Mixpanel Growth',provider:'Mixpanel',category:'Analytics',cost:83200},
    {name:'Hotjar Business',provider:'Hotjar',category:'Analytics',cost:24960},
    {name:'Amplitude Analytics',provider:'Amplitude',category:'Analytics',cost:41600},
    {name:'PagerDuty Business',provider:'PagerDuty',category:'Monitoring',cost:33280}
  ];

  const { data: insertedApps, error: errA } = await supabase.from('subscriptions').insert(
    appsData.map(a => ({
      ...a,
      status: a.name.includes('Adobe') || a.name.includes('GitLab') ? 'paused' : 'active',
      billing_cycle: 'monthly',
      next_billing_date: '2026-05-04',
      last_billed_date: '2026-04-04',
      max_seats: Math.floor(Math.random() * 200) + 20,
      cost_per_user: Math.floor(Math.random() * 3000) + 100
    }))
  ).select('id, name');
  if (errA) console.error("Apps Error", errA);

  console.log('Seeding 500 Tamil Users...');
  const usersToInsert = [];
  for (let i = 1; i <= 500; i++) {
    const fName = tamilFirstNames[Math.floor(Math.random() * tamilFirstNames.length)];
    const lName = tamilLastNames[Math.floor(Math.random() * tamilLastNames.length)];
    const dept = departments[Math.floor(Math.random() * departments.length)];
    usersToInsert.push({
      name: `${fName} ${lName}`,
      email: `${fName.toLowerCase()}.${lName.toLowerCase()}${i}@subtrack.in`,
      avatar: (fName[0] + lName[0]).toUpperCase(),
      role: Math.random() > 0.8 ? 'manager' : 'user',
      status: Math.random() > 0.9 ? 'inactive' : 'active',
      department: dept,
      join_date: new Date(Date.now() - Math.random() * 86400000 * 500).toISOString()
    });
  }

  // Insert users in batches to avoid payload size limit
  let insertedUsers = [];
  for (let i=0; i<usersToInsert.length; i+=100) {
    const { data: uBatch, error: errU } = await supabase.from('users').insert(usersToInsert.slice(i, i+100)).select('id');
    if (errU) console.error("User Batch Error", errU);
    if (uBatch) insertedUsers.push(...uBatch);
  }

  console.log('Seeding User Subscriptions (Thousands of records)...');
  const userSubsToInsert = [];
  insertedUsers.forEach(u => {
    // Each user gets 3 to 8 apps randomly
    const numApps = Math.floor(Math.random() * 6) + 3;
    const shuffledApps = [...insertedApps!].sort(() => 0.5 - Math.random());
    for(let j=0; j<numApps; j++) {
      userSubsToInsert.push({
        user_id: u.id,
        subscription_id: shuffledApps[j].id,
        is_active: true
      });
    }
  });

  for (let i=0; i<userSubsToInsert.length; i+=500) {
    await supabase.from('user_subscriptions').insert(userSubsToInsert.slice(i, i+500));
  }

  console.log('Seeding 24 Months Spending History...');
  const historyToInsert = [];
  let baseSpend = 1250000;
  for (let m = 23; m >= 0; m--) {
    const date = new Date();
    date.setMonth(date.getMonth() - m);
    const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    baseSpend += Math.floor(Math.random() * 80000) - 20000;
    
    historyToInsert.push({
      month_year: monthYear,
      total_spend: baseSpend,
      active_apps: 15 + Math.floor((23-m)/2),
      active_users: 250 + (23-m)*10 + Math.floor(Math.random()*5),
      savings: baseSpend * 0.05 + Math.floor(Math.random()*10000)
    });
  }
  await supabase.from('spending_history').insert(historyToInsert);

  console.log('Seeding 50+ Payment Records...');
  const paymentsToInsert = [];
  const pUsers = insertedUsers.slice(0, 50); // Just use 50 users for the payments table display
  for (let m = 0; m < 3; m++) {
    const dt = new Date();
    dt.setMonth(dt.getMonth() - m);
    const monthYear = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    
    pUsers.forEach(u => {
      // Find one sub for this user
      const aSub = insertedApps![Math.floor(Math.random()*insertedApps!.length)];
      paymentsToInsert.push({
        user_id: u.id,
        subscription_id: aSub.id,
        amount: Math.floor(Math.random() * 5000) + 500,
        status: m >= 1 ? 'paid' : (Math.random() > 0.4 ? 'paid' : (Math.random() > 0.5 ? 'pending' : 'overdue')),
        due_date: dt.toISOString(),
        month_year: monthYear,
        paid_at: m >= 1 ? dt.toISOString() : null
      });
    });
  }

  for (let i=0; i<paymentsToInsert.length; i+=100) {
    await supabase.from('payments').insert(paymentsToInsert.slice(i, i+100));
  }

  console.log('Seeding Complete! 🎉');
}

seedDatabase().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
