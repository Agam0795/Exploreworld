import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { useUIStore } from '@/store/uiStore';

export default function AppShell() {
  const collapsed = useUIStore(s => s.sidebarCollapsed);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--color-bg-primary)' }}>
      <Sidebar />
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        marginLeft: collapsed ? 64 : 240,
        transition: 'margin-left 0.25s ease',
      }}>
        <TopBar />
        <main style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
