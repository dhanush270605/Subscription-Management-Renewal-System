export interface Subscription {
  id: string;
  name: string;
  provider: string;
  status: 'active' | 'paused' | 'cancelled';
  cost: number;
  billingCycle: 'monthly' | 'yearly';
  category: string;
  nextBillingDate: string;
  lastBilledDate: string;
  tags: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'admin' | 'manager' | 'user';
  status: 'active' | 'inactive';
  department: string;
  joinDate: string;
  licenseType: 'Enterprise' | 'Team' | 'Standard' | 'None';
  paymentStatus: 'Paid' | 'Pending' | 'Overdue' | 'N/A';
}

export interface Commit {
  id: string;
  message: string;
  author: string;
  timestamp: string;
  repository: string;
  branch: string;
  hash: string;
}

export interface Pipeline {
  id: string;
  name: string;
  status: 'success' | 'failed' | 'running';
  duration: number;
  timestamp: string;
  branch: string;
  stages: number;
}

export interface Issue {
  id: string;
  title: string;
  status: 'open' | 'in-progress' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignee: string;
  createdAt: string;
  labels: string[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  type: 'security' | 'change' | 'license' | 'payment' | 'system';
  entity: string;
  details: string;
}

// Subscriptions Data
export const subscriptions: Subscription[] = [
  {
    id: '1',
    name: 'Figma Pro',
    provider: 'Figma',
    status: 'active',
    cost: 12,
    billingCycle: 'monthly',
    category: 'Design',
    nextBillingDate: '2026-05-04',
    lastBilledDate: '2026-04-04',
    tags: ['design', 'ui-ux', 'team-tools']
  },
  {
    id: '2',
    name: 'GitHub Enterprise',
    provider: 'GitHub',
    status: 'active',
    cost: 231,
    billingCycle: 'monthly',
    category: 'Development',
    nextBillingDate: '2026-05-04',
    lastBilledDate: '2026-04-04',
    tags: ['version-control', 'devops', 'ci-cd']
  },
  {
    id: '3',
    name: 'Slack Professional',
    provider: 'Slack',
    status: 'active',
    cost: 8.99,
    billingCycle: 'monthly',
    category: 'Communication',
    nextBillingDate: '2026-05-04',
    lastBilledDate: '2026-04-04',
    tags: ['communication', 'team-collaboration']
  },
  {
    id: '4',
    name: 'Notion Plus',
    provider: 'Notion',
    status: 'active',
    cost: 10,
    billingCycle: 'monthly',
    category: 'Productivity',
    nextBillingDate: '2026-05-04',
    lastBilledDate: '2026-04-04',
    tags: ['documentation', 'wiki', 'knowledge-base']
  },
  {
    id: '5',
    name: 'Vercel Pro',
    provider: 'Vercel',
    status: 'active',
    cost: 20,
    billingCycle: 'monthly',
    category: 'Hosting',
    nextBillingDate: '2026-05-04',
    lastBilledDate: '2026-04-04',
    tags: ['hosting', 'deployment', 'analytics']
  },
  {
    id: '6',
    name: 'DataDog Premium',
    provider: 'DataDog',
    status: 'active',
    cost: 450,
    billingCycle: 'monthly',
    category: 'Monitoring',
    nextBillingDate: '2026-05-04',
    lastBilledDate: '2026-04-04',
    tags: ['monitoring', 'observability', 'analytics']
  },
  {
    id: '7',
    name: 'Stripe Standard',
    provider: 'Stripe',
    status: 'active',
    cost: 0,
    billingCycle: 'monthly',
    category: 'Payments',
    nextBillingDate: '2026-05-04',
    lastBilledDate: '2026-04-04',
    tags: ['payments', 'transactions']
  },
  {
    id: '8',
    name: 'AWS Cloud',
    provider: 'Amazon',
    status: 'active',
    cost: 2840,
    billingCycle: 'monthly',
    category: 'Infrastructure',
    nextBillingDate: '2026-05-04',
    lastBilledDate: '2026-04-04',
    tags: ['cloud', 'infrastructure', 'compute']
  },
  {
    id: '9',
    name: 'Supabase Pro',
    provider: 'Supabase',
    status: 'active',
    cost: 25,
    billingCycle: 'monthly',
    category: 'Database',
    nextBillingDate: '2026-05-04',
    lastBilledDate: '2026-04-04',
    tags: ['database', 'backend', 'realtime']
  },
  {
    id: '10',
    name: 'Sentry Premium',
    provider: 'Sentry',
    status: 'active',
    cost: 99,
    billingCycle: 'monthly',
    category: 'Monitoring',
    nextBillingDate: '2026-05-04',
    lastBilledDate: '2026-04-04',
    tags: ['error-tracking', 'monitoring', 'performance']
  },
  {
    id: '11',
    name: 'Adobe Creative Cloud',
    provider: 'Adobe',
    status: 'paused',
    cost: 54.99,
    billingCycle: 'monthly',
    category: 'Design',
    nextBillingDate: '2026-06-04',
    lastBilledDate: '2026-03-04',
    tags: ['design', 'creative', 'graphics']
  },
  {
    id: '12',
    name: 'Linear Pro',
    provider: 'Linear',
    status: 'active',
    cost: 10,
    billingCycle: 'monthly',
    category: 'Project Management',
    nextBillingDate: '2026-05-04',
    lastBilledDate: '2026-04-04',
    tags: ['project-management', 'issues', 'tracking']
  }
];

// Users Data
export const users: User[] = [
  {
    id: '1',
    name: 'Alex Chen',
    email: 'alex.chen@company.com',
    avatar: 'AC',
    role: 'admin',
    status: 'active',
    department: 'Engineering',
    joinDate: '2023-01-15',
    licenseType: 'Enterprise',
    paymentStatus: 'Paid'
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah.j@company.com',
    avatar: 'SJ',
    role: 'admin',
    status: 'active',
    department: 'Finance',
    joinDate: '2022-06-20',
    licenseType: 'Enterprise',
    paymentStatus: 'Paid'
  },
  {
    id: '3',
    name: 'Marcus Lee',
    email: 'marcus.lee@company.com',
    avatar: 'ML',
    role: 'manager',
    status: 'active',
    department: 'Engineering',
    joinDate: '2023-03-10',
    licenseType: 'Team',
    paymentStatus: 'Paid'
  },
  {
    id: '4',
    name: 'Emily Rodriguez',
    email: 'emily.r@company.com',
    avatar: 'ER',
    role: 'manager',
    status: 'active',
    department: 'Product',
    joinDate: '2023-02-14',
    licenseType: 'Team',
    paymentStatus: 'Pending'
  },
  {
    id: '5',
    name: 'David Kim',
    email: 'david.kim@company.com',
    avatar: 'DK',
    role: 'user',
    status: 'active',
    department: 'Engineering',
    joinDate: '2023-07-01',
    licenseType: 'Standard',
    paymentStatus: 'Paid'
  },
  {
    id: '6',
    name: 'Lisa Wang',
    email: 'lisa.wang@company.com',
    avatar: 'LW',
    role: 'user',
    status: 'active',
    department: 'Engineering',
    joinDate: '2023-08-15',
    licenseType: 'Standard',
    paymentStatus: 'Paid'
  },
  {
    id: '7',
    name: 'James Wilson',
    email: 'james.w@company.com',
    avatar: 'JW',
    role: 'user',
    status: 'inactive',
    department: 'Marketing',
    joinDate: '2022-11-20',
    licenseType: 'None',
    paymentStatus: 'N/A'
  },
  {
    id: '8',
    name: 'Priya Patel',
    email: 'priya.p@company.com',
    avatar: 'PP',
    role: 'manager',
    status: 'active',
    department: 'Operations',
    joinDate: '2023-04-05',
    licenseType: 'Team',
    paymentStatus: 'Paid'
  },
  {
    id: '9',
    name: 'Thomas Brown',
    email: 'thomas.b@company.com',
    avatar: 'TB',
    role: 'user',
    status: 'active',
    department: 'Engineering',
    joinDate: '2023-09-12',
    licenseType: 'Standard',
    paymentStatus: 'Paid'
  },
  {
    id: '10',
    name: 'Jennifer Garcia',
    email: 'jennifer.g@company.com',
    avatar: 'JG',
    role: 'user',
    status: 'active',
    department: 'Finance',
    joinDate: '2023-10-08',
    licenseType: 'Standard',
    paymentStatus: 'Overdue'
  },
  {
    id: '11',
    name: 'Robert Zhang',
    email: 'robert.z@company.com',
    avatar: 'RZ',
    role: 'user',
    status: 'active',
    department: 'Engineering',
    joinDate: '2024-01-10',
    licenseType: 'Standard',
    paymentStatus: 'Paid'
  },
  {
    id: '12',
    name: 'Michelle Turner',
    email: 'michelle.t@company.com',
    avatar: 'MT',
    role: 'user',
    status: 'active',
    department: 'Product',
    joinDate: '2024-02-20',
    licenseType: 'Standard',
    paymentStatus: 'Paid'
  },
  {
    id: '13',
    name: 'Christopher Lee',
    email: 'chris.lee@company.com',
    avatar: 'CL',
    role: 'user',
    status: 'active',
    department: 'Engineering',
    joinDate: '2024-03-15',
    licenseType: 'Standard',
    paymentStatus: 'Pending'
  },
  {
    id: '14',
    name: 'Amanda Martinez',
    email: 'amanda.m@company.com',
    avatar: 'AM',
    role: 'manager',
    status: 'active',
    department: 'Engineering',
    joinDate: '2023-05-22',
    licenseType: 'Team',
    paymentStatus: 'Paid'
  },
  {
    id: '15',
    name: 'Daniel Foster',
    email: 'daniel.f@company.com',
    avatar: 'DF',
    role: 'user',
    status: 'active',
    department: 'Design',
    joinDate: '2024-01-01',
    licenseType: 'Standard',
    paymentStatus: 'Paid'
  }
];

// Commits Data
export const commits: Commit[] = [
  { id: '1', message: 'feat: add subscription filtering', author: 'Alex Chen', timestamp: '2026-04-04 14:32', repository: 'subtrack-main', branch: 'main', hash: 'a3f2e9c' },
  { id: '2', message: 'fix: resolve memory leak in dashboard', author: 'Marcus Lee', timestamp: '2026-04-04 12:15', repository: 'subtrack-main', branch: 'develop', hash: 'b1d5f8a' },
  { id: '3', message: 'docs: update API documentation', author: 'Lisa Wang', timestamp: '2026-04-03 16:48', repository: 'subtrack-main', branch: 'docs/api', hash: 'c9e3b2f' },
  { id: '4', message: 'refactor: simplify cost calculation logic', author: 'David Kim', timestamp: '2026-04-03 11:22', repository: 'subtrack-main', branch: 'refactor/cost', hash: 'd7c1e5a' },
  { id: '5', message: 'feat: implement real-time notifications', author: 'Thomas Brown', timestamp: '2026-04-02 15:45', repository: 'subtrack-main', branch: 'feat/notifications', hash: 'e4b9d3c' },
  { id: '6', message: 'test: add unit tests for user service', author: 'Jennifer Garcia', timestamp: '2026-04-02 10:30', repository: 'subtrack-main', branch: 'test/user-service', hash: 'f2a8c6b' },
  { id: '7', message: 'perf: optimize database queries', author: 'Robert Zhang', timestamp: '2026-04-01 14:17', repository: 'subtrack-main', branch: 'perf/db', hash: 'g6d4e2f' },
  { id: '8', message: 'chore: update dependencies', author: 'Sarah Johnson', timestamp: '2026-03-31 09:50', repository: 'subtrack-main', branch: 'chore/deps', hash: 'h5f3d1a' }
];

// Pipelines Data
export const pipelines: Pipeline[] = [
  { id: '1', name: 'Main Build', status: 'success', duration: 450, timestamp: '2026-04-04 12:15', branch: 'main', stages: 5 },
  { id: '2', name: 'Feature Build', status: 'running', duration: { value: 120, unit: 's' } as any, timestamp: '2026-04-04 14:32', branch: 'feat/notifications', stages: 4 },
  { id: '3', name: 'Deploy Staging', status: 'success', duration: 520, timestamp: '2026-04-03 16:48', branch: 'staging', stages: 6 },
  { id: '4', name: 'Production Deploy', status: 'failed', duration: 180, timestamp: '2026-04-02 10:20', branch: 'main', stages: 5 },
  { id: '5', name: 'Test Suite', status: 'success', duration: 380, timestamp: '2026-04-04 11:00', branch: 'develop', stages: 3 }
];

// Issues Data
export const issues: Issue[] = [
  { id: '1', title: 'Fix subscription cost calculation bug', status: 'in-progress', priority: 'critical', assignee: 'Marcus Lee', createdAt: '2026-04-01', labels: ['bug', 'billing'] },
  { id: '2', title: 'Implement dark mode toggle', status: 'open', priority: 'medium', assignee: 'Thomas Brown', createdAt: '2026-03-28', labels: ['feature', 'ui'] },
  { id: '3', title: 'Add export to CSV functionality', status: 'closed', priority: 'high', assignee: 'Lisa Wang', createdAt: '2026-03-15', labels: ['feature', 'export'] },
  { id: '4', title: 'Optimize performance on large datasets', status: 'open', priority: 'high', assignee: 'Robert Zhang', createdAt: '2026-03-20', labels: ['performance', 'optimization'] },
  { id: '5', title: 'Update user authentication flow', status: 'in-progress', priority: 'high', assignee: 'David Kim', createdAt: '2026-04-02', labels: ['security', 'auth'] }
];

// Audit Logs Data
export const auditLogs: AuditLog[] = [
  { id: '1', timestamp: '2026-04-04 14:35', user: 'Alex Chen', action: 'Assigned License', type: 'license', entity: 'Figma Pro', details: 'Assigned to David Kim' },
  { id: '2', timestamp: '2026-04-04 12:20', user: 'Sarah Johnson', action: 'Configuration Change', type: 'change', entity: 'Cloud Config', details: 'Updated AWS region settings' },
  { id: '3', timestamp: '2026-04-03 16:50', user: 'Marcus Lee', action: 'User Permissions Updated', type: 'security', entity: 'User: Emily R.', details: 'Promoted to Group Manager' },
  { id: '4', timestamp: '2026-04-03 11:30', user: 'System', action: 'Auto-Renewal Success', type: 'payment', entity: 'Slack Professional', details: 'Monthly charge of $8.99 processed' },
  { id: '5', timestamp: '2026-04-02 15:50', user: 'Alex Chen', action: 'New User Added', type: 'system', entity: 'User: Daniel Foster', details: 'Invited to organization' },
  { id: '6', timestamp: '2026-04-02 10:40', user: 'Sarah Johnson', action: 'License Revoked', type: 'license', entity: 'Adobe CC', details: 'Revoked from Lisa Wang' },
  { id: '7', timestamp: '2026-04-01 14:25', user: 'System', action: 'Security Breach Blocked', type: 'security', entity: 'IP: 192.168.1.45', details: 'Multiple failed login attempts' },
  { id: '8', timestamp: '2026-03-31 09:55', user: 'Admin', action: 'Subscription Updated', type: 'change', entity: 'Vercel Pro', details: 'Upgraded to Enterprise Plan' }
];

// Analytics Data
export const analyticsData = [
  { month: 'Jan', value: 4200 },
  { month: 'Feb', value: 5800 },
  { month: 'Mar', value: 6100 },
  { month: 'Apr', value: 7200 },
  { month: 'May', value: 8900 },
  { month: 'Jun', value: 9200 }
];

// Cost breakdown by category
export const costByCategory = [
  { name: 'Infrastructure', value: 2840, percentage: 43 },
  { name: 'Monitoring', value: 549, percentage: 8 },
  { name: 'Development', value: 231, percentage: 4 },
  { name: 'Design', value: 67, percentage: 1 },
  { name: 'Communication', value: 9, percentage: 0 },
  { name: 'Hosting', value: 20, percentage: 0 },
  { name: 'Other', value: 2114, percentage: 44 }
];

// Summary metrics
export const dashboardMetrics = {
  totalSubscriptions: subscriptions.length,
  activeSubscriptions: subscriptions.filter(s => s.status === 'active').length,
  pausedSubscriptions: subscriptions.filter(s => s.status === 'paused').length,
  monthlySpend: 4020.98,
  annualSpend: 48251.76,
  savingsOpportunity: 420,
  savingsPercentage: 10.4
};
