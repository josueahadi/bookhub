import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, IconButton, List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import BarChartIcon from '@mui/icons-material/BarChart';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import type { ReactNode } from 'react';

const SIDEBAR_WIDTH = '260px';
const SIDEBAR_COLLAPSED = '72px';
const APP_BAR_HEIGHT = 64;

const navItems = [
  { path: '/admin', label: 'Dashboard', icon: <DashboardIcon /> },
  { path: '/admin/books', label: 'Manage Books', icon: <MenuBookIcon /> },
  { path: '/admin/insights', label: 'Insights', icon: <BarChartIcon /> },
];

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const width = collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_WIDTH;

  return (
    <>
      <Box
        component="aside"
        sx={{
          position: 'fixed',
          left: 0,
          top: APP_BAR_HEIGHT,
          width,
          height: `calc(100vh - ${APP_BAR_HEIGHT}px)`,
          borderRight: '1px solid',
          borderColor: 'divider',
          bgcolor: 'grey.50',
          transition: 'width 0.2s ease',
          overflowX: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 10,
        }}
      >
        <Box sx={{ overflow: 'auto', flex: 1, py: 2, px: 1 }}>
          <List disablePadding>
            {navItems.map(({ path, label, icon }) => {
              const isActive =
                path === '/admin'
                  ? location.pathname === '/admin'
                  : location.pathname.startsWith(path);
              return (
                <ListItemButton
                  key={path}
                  selected={isActive}
                  onClick={() => navigate(path)}
                  sx={{ borderRadius: 1, mb: 0.5 }}
                >
                  <ListItemIcon sx={{ minWidth: collapsed ? 0 : 56 }}>{icon}</ListItemIcon>
                  {!collapsed && (
                    <ListItemText
                      primary={label}
                      primaryTypographyProps={{ fontWeight: isActive ? 600 : 400 }}
                    />
                  )}
                </ListItemButton>
              );
            })}
          </List>
        </Box>
        <Box sx={{ p: 1, borderTop: '1px solid', borderColor: 'divider' }}>
          <IconButton
            size="small"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        </Box>
      </Box>
      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          bgcolor: 'background.default',
          marginLeft: width,
          minHeight: `calc(100vh - ${APP_BAR_HEIGHT}px)`,
        }}
      >
        {children}
      </Box>
    </>
  );
};

export default AdminLayout;
