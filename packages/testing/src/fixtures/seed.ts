import { permissionsForRoles } from '@cm/auth-core';
import {
  CASE_STATUS_META,
  computeDueAt,
  evaluateSla,
  type Activity,
  type AppNotification,
  type CaseCategory,
  type CaseDetail,
  type CaseDocument,
  type CaseStatus,
  type Channel,
  type Customer,
  type Priority,
  type Role,
  type Task,
  type Team,
  type User,
} from '@cm/domain';
import { createRandom } from './random';

const HOUR = 3_600_000;

export const TEAMS: Team[] = [
  { id: 'team-billing', name: 'Billing Operations' },
  { id: 'team-tech', name: 'Technical Support' },
  { id: 'team-care', name: 'Customer Care' },
  { id: 'team-fraud', name: 'Fraud & Risk' },
];

const team = (id: string) => TEAMS.find((t) => t.id === id)!;

function makeUser(
  id: string,
  username: string,
  displayName: string,
  roles: Role[],
  teamIds: string[],
): User {
  return {
    id,
    username,
    displayName,
    email: `${username}@example.com`,
    roles,
    permissions: permissionsForRoles(roles),
    teams: teamIds.map(team),
  };
}

/** Demo sign-in accounts (any password works against the mock identity provider). */
export const DEMO_USERS: User[] = [
  makeUser('u-agent', 'agent', 'Asha Rao', ['AGENT'], ['team-billing', 'team-care']),
  makeUser(
    'u-supervisor',
    'supervisor',
    'Daniel Okafor',
    ['SUPERVISOR'],
    ['team-billing', 'team-care', 'team-tech'],
  ),
  makeUser(
    'u-auditor',
    'auditor',
    'Mei Chen',
    ['AUDITOR'],
    ['team-billing', 'team-care', 'team-tech', 'team-fraud'],
  ),
  makeUser(
    'u-admin',
    'admin',
    'Lucía Fernández',
    ['ADMIN'],
    TEAMS.map((t) => t.id),
  ),
];

const AGENT_NAMES = [
  ['u-ag1', 'Tomás Silva', 'team-billing'],
  ['u-ag2', 'Priya Nair', 'team-billing'],
  ['u-ag3', 'Jonas Becker', 'team-tech'],
  ['u-ag4', 'Fatima Zahra', 'team-tech'],
  ['u-ag5', 'Kenji Sato', 'team-tech'],
  ['u-ag6', 'Grace Mensah', 'team-care'],
  ['u-ag7', 'Oliver Hughes', 'team-care'],
  ['u-ag8', 'Sofia Rossi', 'team-fraud'],
  ['u-ag9', 'Arjun Mehta', 'team-fraud'],
] as const;

export const STAFF: User[] = [
  ...DEMO_USERS,
  ...AGENT_NAMES.map(([id, name, teamId]) =>
    makeUser(id, name.toLowerCase().replace(/[^a-z]+/g, '.'), name, ['AGENT'], [teamId]),
  ),
];

const FIRST = [
  'Amelia',
  'Noah',
  'Isabella',
  'Liam',
  'Ava',
  'Lucas',
  'Mia',
  'Ethan',
  'Zara',
  'Omar',
  'Hana',
  'Diego',
  'Chloe',
  'Ravi',
  'Elena',
  'Kofi',
  'Yuki',
  'Leila',
  'Samuel',
  'Ingrid',
];
const LAST = [
  'Patel',
  'Johnson',
  'García',
  'Müller',
  'Kim',
  'Okoye',
  'Novak',
  'Haddad',
  'Larsen',
  "O'Brien",
  'Tanaka',
  'Moreau',
  'Kowalski',
  'Ahmed',
  'Costa',
];
const BUSINESSES = [
  'Northwind Traders',
  'Blue Harbor Logistics',
  'Greenfield Clinics',
  'Atlas Engineering',
  'Copperleaf Foods',
  'Silverline Media',
];
const CITIES: [string, string][] = [
  ['London', 'GB'],
  ['Manchester', 'GB'],
  ['Dublin', 'IE'],
  ['Madrid', 'ES'],
  ['Bengaluru', 'IN'],
  ['Toronto', 'CA'],
];

const TITLES: Record<CaseCategory, string[]> = {
  BILLING: [
    'Duplicate charge on monthly statement',
    'Refund not received after cancellation',
    'Direct debit failed twice',
    'Unexpected late payment fee',
    'Invoice shows wrong VAT amount',
  ],
  TECHNICAL: [
    'Mobile app crashes on login',
    'Cannot reset online banking password',
    'Two-factor code not arriving',
    'Statement PDF download fails',
    'Card declined at contactless terminals',
  ],
  COMPLAINT: [
    'Long wait time at branch',
    'Advisor gave incorrect information',
    'Repeated calls without resolution',
    'Letter sent to old address',
  ],
  ACCOUNT: [
    'Update registered address',
    'Close dormant savings account',
    'Add joint account holder',
    'Change of name after marriage',
  ],
  FRAUD: [
    'Unrecognised card transactions abroad',
    'Suspicious phishing SMS reported',
    'Account takeover suspected',
    'Lost card used before block',
  ],
  GENERAL: [
    'Request for account certificate',
    'Question about interest rates',
    'Branch opening hours enquiry',
  ],
};

const CATEGORY_TEAM: Record<CaseCategory, string> = {
  BILLING: 'team-billing',
  TECHNICAL: 'team-tech',
  COMPLAINT: 'team-care',
  ACCOUNT: 'team-care',
  FRAUD: 'team-fraud',
  GENERAL: 'team-care',
};

export interface SeedData {
  users: User[];
  teams: Team[];
  customers: Customer[];
  cases: CaseDetail[];
  activities: Activity[];
  documents: CaseDocument[];
  tasks: (Task & { assigneeId: string })[];
  notifications: (AppNotification & { userId: string })[];
}

export interface SeedOptions {
  now?: Date;
  seed?: number;
  customerCount?: number;
  caseCount?: number;
}

/** Generates a realistic, deterministic data set relative to `now`. */
export function createSeedData(options: SeedOptions = {}): SeedData {
  const now = (options.now ?? new Date()).getTime();
  const r = createRandom(options.seed);
  const iso = (t: number) => new Date(t).toISOString();

  const customers: Customer[] = Array.from({ length: options.customerCount ?? 80 }, (_, i) => {
    const business = r.chance(0.15);
    const name = business
      ? `${r.pick(BUSINESSES)} ${r.pick(['Ltd', 'S.L.', 'Group', 'LLP'])}`
      : `${r.pick(FIRST)} ${r.pick(LAST)}`;
    const [city, country] = r.pick(CITIES);
    const slug = name
      .toLowerCase()
      .replace(/[^a-z]+/g, '.')
      .replace(/^\.|\.$/g, '');
    return {
      id: `cus-${1000 + i}`,
      customerNumber: `C-${String(482100 + i * 7).padStart(7, '0')}`,
      name,
      email: `${slug}${i}@example.com`,
      phone: `+44 7700 ${String(900000 + i * 13).slice(-6)}`,
      status: r.weighted([
        ['ACTIVE', 85],
        ['INACTIVE', 10],
        ['SUSPENDED', 5],
      ] as const),
      segment: business
        ? 'BUSINESS'
        : r.weighted([
            ['RETAIL', 75],
            ['PREMIUM', 25],
          ] as const),
      riskRating: r.weighted([
        ['LOW', 70],
        ['MEDIUM', 22],
        ['HIGH', 8],
      ] as const),
      dateOfBirth: business
        ? null
        : `19${r.int(50, 99)}-${String(r.int(1, 12)).padStart(2, '0')}-${String(r.int(1, 28)).padStart(2, '0')}`,
      address: {
        line1: `${r.int(1, 220)} ${r.pick(['High Street', 'Park Lane', 'Station Road', 'Calle Mayor', 'MG Road'])}`,
        line2: null,
        city,
        postalCode: `${r.int(10000, 99999)}`,
        country,
      },
      openCases: 0,
      createdAt: iso(now - r.int(30, 3000) * 24 * HOUR),
      sensitiveMasked: false,
    };
  });

  const activities: Activity[] = [];
  const documents: CaseDocument[] = [];
  const cases: CaseDetail[] = [];
  let activitySeq = 1;
  let docSeq = 1;

  const caseCount = options.caseCount ?? 260;
  for (let i = 0; i < caseCount; i++) {
    const category = r.weighted([
      ['BILLING', 30],
      ['TECHNICAL', 25],
      ['COMPLAINT', 12],
      ['ACCOUNT', 15],
      ['FRAUD', 8],
      ['GENERAL', 10],
    ] as const);
    const priority: Priority = r.weighted([
      ['LOW', 20],
      ['MEDIUM', 40],
      ['HIGH', 28],
      ['CRITICAL', 12],
    ] as const);
    const status: CaseStatus = r.weighted([
      ['NEW', 14],
      ['IN_PROGRESS', 30],
      ['PENDING_CUSTOMER', 12],
      ['ESCALATED', 7],
      ['RESOLVED', 17],
      ['CLOSED', 20],
    ] as const);
    const channel: Channel = r.pick(['EMAIL', 'PHONE', 'WEB', 'MOBILE', 'BRANCH'] as const);
    const customer = r.pick(customers);
    const teamId = CATEGORY_TEAM[category];
    const slaWindowH = { LOW: 120, MEDIUM: 72, HIGH: 24, CRITICAL: 4 }[priority];
    // Spread creation so a share of open cases are on track, at risk and breached.
    const ageH = CASE_STATUS_META[status].open
      ? r.next() * slaWindowH * 1.4
      : r.int(slaWindowH, 24 * 20);
    const createdAt = now - ageH * HOUR;
    const dueAt = computeDueAt(iso(createdAt), priority);
    const open = CASE_STATUS_META[status].open;
    const resolvedAt = open ? null : iso(createdAt + r.next() * slaWindowH * 1.3 * HOUR);
    const members = STAFF.filter(
      (u) => u.teams.some((t) => t.id === teamId) && u.roles.includes('AGENT'),
    );
    const assignee =
      status === 'NEW' && r.chance(0.6) ? null : r.chance(0.18) ? STAFF[0]! : r.pick(members);
    const id = `case-${10001 + i}`;
    const title = r.pick(TITLES[category]);
    const updatedAt = Math.min(now, createdAt + r.next() * ageH * HOUR + HOUR);
    const sla = evaluateSla({ status, createdAt: iso(createdAt), dueAt, resolvedAt });

    const detail: CaseDetail = {
      id,
      caseNumber: `CM-${10001 + i}`,
      title,
      description: `${title}. Customer contacted us via ${channel.toLowerCase()} and provided supporting details. Reference ${r.int(100000, 999999)}.`,
      status,
      priority,
      category,
      channel,
      customerId: customer.id,
      customerName: customer.name,
      assigneeId: assignee?.id ?? null,
      assigneeName: assignee?.displayName ?? null,
      teamId,
      teamName: team(teamId).name,
      createdAt: iso(createdAt),
      updatedAt: iso(updatedAt),
      dueAt,
      resolvedAt,
      slaState: sla.state,
      tags: r.chance(0.3) ? [r.pick(['vip', 'repeat-contact', 'regulatory', 'social-media'])] : [],
      version: 1,
      allowedTransitions: [],
      documentCount: 0,
    };
    if (open) customer.openCases += 1;

    const push = (type: Activity['type'], t: number, extra: Partial<Activity> = {}) =>
      activities.push({
        id: `act-${activitySeq++}`,
        caseId: id,
        type,
        actorName: extra.actorName ?? assignee?.displayName ?? 'System',
        createdAt: iso(t),
        message: null,
        fromValue: null,
        toValue: null,
        internal: false,
        ...extra,
      });
    push('CREATED', createdAt, {
      actorName: 'Intake bot',
      message: `Received via ${channel.toLowerCase()}`,
    });
    if (assignee)
      push('ASSIGNED', createdAt + 0.1 * HOUR, {
        actorName: 'Daniel Okafor',
        toValue: assignee.displayName,
      });
    if (status !== 'NEW')
      push('STATUS_CHANGED', createdAt + 0.3 * HOUR, { fromValue: 'NEW', toValue: 'IN_PROGRESS' });
    if (r.chance(0.6))
      push('COMMENT', createdAt + 0.5 * ageH * HOUR, {
        message: r.pick([
          'Called the customer and confirmed details.',
          'Requested statement copies from the customer.',
          'Raised with the payments team for investigation.',
          'Awaiting confirmation from the merchant.',
        ]),
        internal: r.chance(0.4),
      });
    if (status !== 'NEW' && status !== 'IN_PROGRESS')
      push('STATUS_CHANGED', updatedAt, { fromValue: 'IN_PROGRESS', toValue: status });

    const docs = r.chance(0.45) ? r.int(1, 3) : 0;
    for (let d = 0; d < docs; d++) {
      const ext = r.pick(['pdf', 'png', 'jpg', 'docx'] as const);
      documents.push({
        id: `doc-${docSeq++}`,
        caseId: id,
        caseNumber: detail.caseNumber,
        fileName: `${r.pick(['statement', 'id-proof', 'screenshot', 'letter', 'receipt'])}-${d + 1}.${ext}`,
        contentType: {
          pdf: 'application/pdf',
          png: 'image/png',
          jpg: 'image/jpeg',
          docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        }[ext],
        sizeBytes: r.int(40_000, 3_500_000),
        uploadedBy: assignee?.displayName ?? 'Customer portal',
        uploadedAt: iso(createdAt + r.next() * ageH * HOUR * 0.8),
      });
      push('DOCUMENT_ADDED', createdAt + 0.2 * HOUR, { message: `Attached document ${d + 1}` });
    }
    detail.documentCount = docs;
    cases.push(detail);
  }

  const tasks: SeedData['tasks'] = cases
    .filter((c) => c.assigneeId && CASE_STATUS_META[c.status].open)
    .map((c, i) => ({
      id: `task-${i + 1}`,
      caseId: c.id,
      caseNumber: c.caseNumber,
      title:
        c.status === 'PENDING_CUSTOMER'
          ? `Chase customer: ${c.title}`
          : c.status === 'ESCALATED'
            ? `Escalation review: ${c.title}`
            : `Investigate: ${c.title}`,
      status:
        c.status === 'NEW'
          ? 'OPEN'
          : r.weighted([
              ['OPEN', 45],
              ['IN_PROGRESS', 45],
              ['DONE', 10],
            ] as const),
      priority: c.priority,
      dueAt: c.dueAt,
      assigneeId: c.assigneeId!,
    }));

  const notifications: SeedData['notifications'] = [];
  let nSeq = 1;
  for (const user of DEMO_USERS) {
    const relevant = cases
      .filter((c) => c.assigneeId === user.id || user.teams.some((t) => t.id === c.teamId))
      .slice(0, 12);
    for (const c of relevant) {
      const type =
        c.slaState === 'BREACHED'
          ? 'SLA_BREACHED'
          : c.slaState === 'AT_RISK'
            ? 'SLA_AT_RISK'
            : r.pick(['CASE_ASSIGNED', 'COMMENT'] as const);
      notifications.push({
        id: `ntf-${nSeq++}`,
        userId: user.id,
        type,
        title: {
          SLA_BREACHED: `SLA breached: ${c.caseNumber}`,
          SLA_AT_RISK: `SLA at risk: ${c.caseNumber}`,
          CASE_ASSIGNED: `Assigned: ${c.caseNumber}`,
          COMMENT: `New comment on ${c.caseNumber}`,
        }[type],
        body: c.title,
        caseId: c.id,
        read: r.chance(0.45),
        createdAt: iso(now - r.int(5, 60 * 48) * 60_000),
      });
    }
  }

  return {
    users: STAFF,
    teams: TEAMS,
    customers,
    cases,
    activities,
    documents,
    tasks,
    notifications,
  };
}
