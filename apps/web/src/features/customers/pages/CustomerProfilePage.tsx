import { normalizeError } from '@cm/api-client';
import { PERMISSIONS } from '@cm/auth-core';
import { useT } from '@cm/localization/react';
import { useCases, useCustomer } from '@cm/query';
import {
  CaseCard,
  CustomerSummary,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  ResponsiveGrid,
  SectionCard,
  SplitLayout,
} from '@cm/ui-web';
import { Alert, Button } from '@mui/material';
import { Lock, Plus } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Can } from '../../../app/providers/AuthProvider';
import { paths } from '../../../app/router/paths';

export function CustomerProfilePage() {
  const t = useT();
  const { customerId = '' } = useParams();
  const customer = useCustomer(customerId);
  const cases = useCases({
    customerId,
    page: 0,
    size: 12,
    sort: { field: 'updatedAt', direction: 'desc' },
  });
  if (customer.isPending) return <LoadingState />;
  if (!customer.data) {
    const e = normalizeError(customer.error);
    return (
      <ErrorState
        messageKey={e.messageKey}
        reference={e.correlationId}
        onRetry={() => void customer.refetch()}
      />
    );
  }
  const c = customer.data;
  return (
    <>
      <PageHeader
        title={c.name}
        subtitle={c.customerNumber}
        documentTitle={`${c.customerNumber} · ${t('app.name')}`}
        breadcrumbs={[
          { label: t('nav.customers'), href: paths.customers },
          { label: c.customerNumber },
        ]}
        actions={
          <Can permission={PERMISSIONS.caseCreate}>
            <Button
              component={Link}
              to={`${paths.newCase}?customerId=${encodeURIComponent(c.id)}`}
              variant="contained"
              startIcon={<Plus size={18} />}
            >
              {t('cases.newCase')}
            </Button>
          </Can>
        }
      />
      <SplitLayout
        sideWidth={420}
        main={
          <SectionCard title={`${t('customers.cases')} (${cases.data?.totalElements ?? 0})`}>
            {cases.isPending ? (
              <LoadingState inline />
            ) : cases.data?.content.length ? (
              <ResponsiveGrid min={280}>
                {cases.data.content.map((x) => (
                  <CaseCard key={x.id} item={x} href={paths.case(x.id)} />
                ))}
              </ResponsiveGrid>
            ) : (
              <EmptyState dense title={t('cases.emptyTitle')} />
            )}
          </SectionCard>
        }
        side={
          <SectionCard title={t('customers.profile')}>
            {c.sensitiveMasked && (
              <Alert severity="info" icon={<Lock size={18} />} sx={{ mb: 3 }}>
                {t('customers.masked')}
              </Alert>
            )}
            <CustomerSummary customer={c} />
          </SectionCard>
        }
      />
    </>
  );
}
