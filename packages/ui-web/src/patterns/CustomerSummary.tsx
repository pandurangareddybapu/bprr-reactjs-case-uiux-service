import type { Customer } from '@cm/domain';
import { useFormat, useT } from '@cm/localization/react';
import { initials } from '@cm/shared-utils';
import { Avatar, Box, Stack, Tooltip, Typography } from '@mui/material';
import { Lock } from 'lucide-react';
import { CustomerStatusBadge, RiskBadge } from '../feedback/status';
import { KeyValueList } from '../layout/Section';

export function UserAvatar({ name, size = 32 }: { name: string; size?: number }) {
  return (
    <Avatar
      aria-hidden
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
      }}
      alt=""
    >
      {initials(name)}
    </Avatar>
  );
}

/** Masked-value indicator: masked data is announced, not silently truncated. */
export function MaskedValue({ value, masked }: { value: string; masked: boolean }) {
  const t = useT();
  if (!masked) return <>{value}</>;
  return (
    <Tooltip title={t('customers.masked')}>
      <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
        <span aria-hidden>{value}</span>
        <Lock size={12} aria-hidden />
        <Box
          component="span"
          sx={{
            position: 'absolute',
            width: 1,
            height: 1,
            overflow: 'hidden',
            clip: 'rect(0 0 0 0)',
          }}
        >
          {t('customers.masked')}
        </Box>
      </Box>
    </Tooltip>
  );
}

/** Customer identity + contact summary, respecting backend masking. */
export function CustomerSummary({ customer, compact }: { customer: Customer; compact?: boolean }) {
  const t = useT();
  const f = useFormat();
  const m = customer.sensitiveMasked;
  return (
    <Stack sx={{ gap: 3 }}>
      <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
        <UserAvatar name={customer.name} size={compact ? 40 : 56} />
        <Box sx={{ minWidth: 0 }}>
          <Typography variant={compact ? 'subtitle1' : 'h4'} component="p" sx={{ fontWeight: 600 }}>
            {customer.name}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
            {customer.customerNumber}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
            <CustomerStatusBadge status={customer.status} />
            <RiskBadge risk={customer.riskRating} />
          </Box>
        </Box>
      </Box>
      <KeyValueList
        columns={compact ? 1 : 2}
        items={[
          { label: t('customers.email'), value: <MaskedValue value={customer.email} masked={m} /> },
          { label: t('customers.phone'), value: <MaskedValue value={customer.phone} masked={m} /> },
          { label: t('customers.segment'), value: t(`enums.segment.${customer.segment}`) },
          { label: t('customers.openCases'), value: customer.openCases },
          ...(compact
            ? []
            : [
                {
                  label: t('customers.dateOfBirth'),
                  value: customer.dateOfBirth ? (
                    <MaskedValue
                      value={m ? customer.dateOfBirth : f.date(customer.dateOfBirth)}
                      masked={m}
                    />
                  ) : (
                    t('app.noValue')
                  ),
                },
                {
                  label: t('customers.address'),
                  value: customer.address ? (
                    <MaskedValue
                      value={`${customer.address.line1}, ${customer.address.city} ${customer.address.postalCode}, ${customer.address.country}`}
                      masked={m}
                    />
                  ) : (
                    t('app.noValue')
                  ),
                },
                { label: t('customers.customerSince'), value: f.date(customer.createdAt) },
              ]),
        ]}
      />
    </Stack>
  );
}
