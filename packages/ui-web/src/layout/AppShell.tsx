import { layout } from '@cm/design-tokens';
import { useT } from '@cm/localization/react';
import {
  AppBar,
  Badge,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useLinkComponent } from './LinkContext';

export interface NavEntry {
  id: string;
  label: string;
  href: string;
  icon: ReactNode;
  group?: string;
  badge?: number;
}

export interface AppShellProps {
  brand: ReactNode;
  nav: NavEntry[];
  groupLabels?: Record<string, string>;
  activeId?: string;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  /** Header slots. */
  search?: ReactNode;
  actions?: ReactNode;
  banner?: ReactNode;
  children: ReactNode;
}

export function SkipLink({ targetId = 'main-content' }: { targetId?: string }) {
  const t = useT();
  return (
    <Box
      component="a"
      href={`#${targetId}`}
      sx={{
        position: 'absolute',
        left: 8,
        top: -48,
        zIndex: 2000,
        px: 4,
        py: 2,
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        borderRadius: 1,
        '&:focus': { top: 8 },
      }}
    >
      {t('app.skipToContent')}
    </Box>
  );
}

function NavList({
  nav,
  groupLabels,
  activeId,
  collapsed,
  onNavigate,
}: Pick<AppShellProps, 'nav' | 'groupLabels' | 'activeId' | 'collapsed'> & {
  onNavigate?: () => void;
}) {
  const Link = useLinkComponent();
  const groups = [...new Set(nav.map((n) => n.group ?? ''))];
  return (
    <Box component="nav" aria-label="Primary" sx={{ overflowY: 'auto', flex: 1, py: 2 }}>
      {groups.map((group, gi) => (
        <List
          key={group || gi}
          dense
          subheader={
            group && groupLabels?.[group] && !collapsed ? (
              <ListSubheader
                component="li"
                sx={{
                  bgcolor: 'transparent',
                  lineHeight: '32px',
                  fontSize: 11,
                  letterSpacing: 0.8,
                  textTransform: 'uppercase',
                }}
              >
                {groupLabels[group]}
              </ListSubheader>
            ) : undefined
          }
          sx={{ px: 2 }}
        >
          {nav
            .filter((n) => (n.group ?? '') === group)
            .map((item) => {
              const selected = item.id === activeId;
              const icon = item.badge ? (
                <Badge badgeContent={item.badge} color="error" max={99}>
                  {item.icon}
                </Badge>
              ) : (
                item.icon
              );
              const button = (
                <ListItemButton
                  component={Link}
                  href={item.href}
                  selected={selected}
                  aria-current={selected ? 'page' : undefined}
                  onClick={onNavigate}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    minHeight: 40,
                    width: '100%',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    px: collapsed ? 2 : 3,
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: collapsed ? 0 : 36,
                      color: selected ? 'primary.main' : 'text.secondary',
                    }}
                  >
                    {icon}
                  </ListItemIcon>
                  {!collapsed && (
                    <ListItemText
                      primary={item.label}
                      slotProps={{ primary: { sx: { fontWeight: selected ? 600 : 500 } } }}
                    />
                  )}
                </ListItemButton>
              );
              return (
                <ListItem key={item.id} disablePadding>
                  {collapsed ? (
                    <Tooltip title={item.label} placement="right">
                      {button}
                    </Tooltip>
                  ) : (
                    button
                  )}
                </ListItem>
              );
            })}
        </List>
      ))}
    </Box>
  );
}

/**
 * Responsive application shell:
 *  - desktop: permanent sidebar (collapsible to icons);
 *  - tablet / mobile browser: temporary drawer behind a menu button.
 */
export function AppShell({
  brand,
  nav,
  groupLabels,
  activeId,
  collapsed,
  onToggleCollapsed,
  search,
  actions,
  banner,
  children,
}: AppShellProps) {
  const t = useT();
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const width = desktop && collapsed ? layout.sidebarCollapsedWidth : layout.sidebarWidth;

  const sidebar = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: 'background.paper',
        borderRight: 1,
        borderColor: 'divider',
      }}
    >
      <Toolbar
        sx={{
          minHeight: layout.headerHeight,
          px: collapsed && desktop ? 2 : 4,
          justifyContent: collapsed && desktop ? 'center' : 'flex-start',
        }}
      >
        {brand}
      </Toolbar>
      <Divider />
      <NavList
        nav={nav}
        groupLabels={groupLabels}
        activeId={activeId}
        collapsed={desktop && collapsed}
        onNavigate={desktop ? undefined : () => setMobileOpen(false)}
      />
      {desktop && (
        <>
          <Divider />
          <Box sx={{ p: 2, display: 'flex', justifyContent: collapsed ? 'center' : 'flex-end' }}>
            <Tooltip title={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}>
              <IconButton
                onClick={onToggleCollapsed}
                aria-label={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
                aria-expanded={!collapsed}
              >
                {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
              </IconButton>
            </Tooltip>
          </Box>
        </>
      )}
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <SkipLink />
      {desktop ? (
        <Drawer
          variant="permanent"
          sx={{
            width,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width,
              boxSizing: 'border-box',
              transition: 'width 200ms',
              overflowX: 'hidden',
            },
          }}
        >
          {sidebar}
        </Drawer>
      ) : (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: layout.sidebarWidth } }}
        >
          {sidebar}
        </Drawer>
      )}
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AppBar
          position="sticky"
          color="inherit"
          sx={{
            bgcolor: 'background.paper',
            borderBottom: 1,
            borderColor: 'divider',
            boxShadow: 'none',
          }}
        >
          <Toolbar sx={{ minHeight: layout.headerHeight, gap: 2, px: { xs: 2, sm: 4 } }}>
            {!desktop && (
              <IconButton
                edge="start"
                onClick={() => setMobileOpen(true)}
                aria-label={t('nav.openMenu')}
              >
                <Menu size={22} />
              </IconButton>
            )}
            {!desktop && <Box sx={{ display: { xs: 'none', sm: 'flex' } }}>{brand}</Box>}
            <Box sx={{ flex: 1, minWidth: 0, maxWidth: 560 }}>{search}</Box>
            <Box sx={{ flex: { xs: 0, md: 1 } }} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>{actions}</Box>
          </Toolbar>
          {banner}
        </AppBar>
        <Box
          component="main"
          id="main-content"
          tabIndex={-1}
          sx={{
            flex: 1,
            outline: 'none',
            width: '100%',
            maxWidth: layout.contentMaxWidth,
            mx: 'auto',
            px: { xs: 3, sm: 4, md: 6 },
            py: { xs: 4, md: 6 },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}

export function Brand({ name, collapsed }: { name: string; collapsed?: boolean }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box
        aria-hidden
        sx={{
          width: 32,
          height: 32,
          borderRadius: 2,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          display: 'grid',
          placeItems: 'center',
          fontWeight: 700,
          fontSize: 14,
        }}
      >
        CM
      </Box>
      {!collapsed && (
        <Typography variant="h6" component="span" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
          {name}
        </Typography>
      )}
    </Box>
  );
}
