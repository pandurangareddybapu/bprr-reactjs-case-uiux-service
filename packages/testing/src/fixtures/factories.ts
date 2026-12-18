import { permissionsForRoles } from '@cm/auth-core';
import type { CaseDetail, Customer, Role, User } from '@cm/domain';

let n = 0;
const next = () => ++n;

/** Small factories for unit/component tests: override only what the test cares about. */
export function buildUser(overrides: Partial<User> & { roles?: Role[] } = {}): User {
  const id = overrides.id ?? `u-${next()}`;
  const roles = overrides.roles ?? ['AGENT'];
  return {
    id,
    username: id,
    displayName: 'Test User',
    email: `${id}@example.com`,
    teams: [{ id: 'team-billing', name: 'Billing Operations' }],
    ...overrides,
    roles,
    permissions: overrides.permissions ?? permissionsForRoles(roles),
  };
}

export function buildCase(overrides: Partial<CaseDetail> = {}): CaseDetail {
  const i = next();
  return {
    id: `case-t${i}`,
    caseNumber: `CM-T${i}`,
    title: 'Duplicate charge on statement',
    description: 'Customer reports a duplicate charge.',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    category: 'BILLING',
    channel: 'PHONE',
    customerId: 'cus-1',
    customerName: 'Amelia Patel',
    assigneeId: null,
    assigneeName: null,
    teamId: 'team-billing',
    teamName: 'Billing Operations',
    createdAt: '2026-12-18T08:00:00.000Z',
    updatedAt: '2026-12-18T09:00:00.000Z',
    dueAt: '2026-12-19T08:00:00.000Z',
    resolvedAt: null,
    slaState: 'ON_TRACK',
    tags: [],
    version: 1,
    allowedTransitions: ['PENDING_CUSTOMER', 'ESCALATED', 'RESOLVED'],
    documentCount: 0,
    ...overrides,
  };
}

export function buildCustomer(overrides: Partial<Customer> = {}): Customer {
  const i = next();
  return {
    id: `cus-t${i}`,
    customerNumber: `C-T${i}`,
    name: 'Amelia Patel',
    email: 'amelia.patel@example.com',
    phone: '+44 7700 900123',
    status: 'ACTIVE',
    segment: 'RETAIL',
    riskRating: 'LOW',
    dateOfBirth: '1988-04-12',
    address: {
      line1: '12 High Street',
      line2: null,
      city: 'London',
      postalCode: '10001',
      country: 'GB',
    },
    openCases: 1,
    createdAt: '2020-01-01T00:00:00.000Z',
    sensitiveMasked: false,
    ...overrides,
  };
}
