import { PERMISSIONS, ROLE_PERMISSIONS } from '@cm/auth-core';
import { ROLES } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { useTeams, useUsers } from '@cm/query';
import { PageHeader, SectionCard, UserAvatar } from '@cm/ui-web';
import {
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { Check, Minus } from 'lucide-react';
import { paths } from '../../../app/router/paths';

/** Administrative console (lazy-loaded; only ADMIN can reach it, enforced again by the API). */
export function AdministrationPage() {
  const t = useT();
  const { data: users = [] } = useUsers();
  const { data: teams = [] } = useTeams();
  const teamName = new Map(teams.map((x) => [x.id, x.name]));
  const perms = Object.values(PERMISSIONS);
  return (
    <>
      <PageHeader
        title={t('admin.title')}
        subtitle={t('admin.subtitle')}
        documentTitle={`${t('admin.title')} · ${t('app.name')}`}
        breadcrumbs={[
          { label: t('nav.dashboard'), href: paths.dashboard },
          { label: t('admin.title') },
        ]}
      />
      <Box sx={{ display: 'grid', gap: 4 }}>
        <SectionCard title={t('admin.users')} flush>
          <TableContainer>
            <Table aria-label={t('admin.users')} size="small">
              <TableHead>
                <TableRow>
                  <TableCell scope="col">{t('customers.name')}</TableCell>
                  <TableCell scope="col">{t('admin.roles')}</TableCell>
                  <TableCell scope="col">{t('admin.teams')}</TableCell>
                  <TableCell scope="col" align="right">
                    {t('dashboard.openCases')}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <UserAvatar name={u.displayName} size={28} />
                        {u.displayName}
                      </Box>
                    </TableCell>
                    <TableCell>
                      {u.roles.map((r) => (
                        <Chip key={r} size="small" label={t(`enums.role.${r}`)} sx={{ mr: 0.5 }} />
                      ))}
                    </TableCell>
                    <TableCell>
                      {u.teamIds.map((id) => teamName.get(id) ?? id).join(', ')}
                    </TableCell>
                    <TableCell align="right">{u.openCases ?? 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </SectionCard>
        <SectionCard title={t('admin.permissions')} flush>
          <TableContainer>
            <Table aria-label={t('admin.permissions')} size="small">
              <TableHead>
                <TableRow>
                  <TableCell scope="col">{t('admin.permissions')}</TableCell>
                  {ROLES.map((r) => (
                    <TableCell key={r} scope="col" align="center">
                      {t(`enums.role.${r}`)}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {perms.map((p) => (
                  <TableRow key={p}>
                    <TableCell
                      component="th"
                      scope="row"
                      sx={{ fontFamily: 'monospace', fontSize: 12 }}
                    >
                      {p}
                    </TableCell>
                    {ROLES.map((r) => {
                      const has = ROLE_PERMISSIONS[r].includes(p);
                      return (
                        <TableCell key={r} align="center" aria-label={has ? 'yes' : 'no'}>
                          {has ? (
                            <Check size={16} aria-hidden />
                          ) : (
                            <Minus size={16} aria-hidden opacity={0.4} />
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </SectionCard>
      </Box>
    </>
  );
}
