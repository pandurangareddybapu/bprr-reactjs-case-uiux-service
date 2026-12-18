/**
 * Icon *names* are shared; each platform maps them to Lucide components
 * (`lucide-react` on web, `lucide-react-native` on mobile). Lucide is ISC-licensed.
 */
export const iconNames = {
  dashboard: 'LayoutDashboard',
  cases: 'Briefcase',
  customers: 'Users',
  workQueue: 'ListTodo',
  workflows: 'Workflow',
  assignments: 'UserCheck',
  sla: 'Timer',
  documents: 'FileText',
  notifications: 'Bell',
  administration: 'ShieldCheck',
  settings: 'Settings',
  search: 'Search',
  profile: 'CircleUser',
} as const;

export type IconKey = keyof typeof iconNames;
