'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, LogOut, Map, List, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const ITEMS = [
  { href: '/dashboard', icon: <List size={18} />, label: 'Dashboard' },
  { href: '/explore', icon: <Map size={18} />, label: 'Explore Map' },
  { href: '/report', icon: <Plus size={18} />, label: 'Report Issue' },
  { href: '/profile', icon: <User size={18} />, label: 'Profile' },
];

export default function CitizenSidebar({ active, lockedCollapsed = false }: { active: string; lockedCollapsed?: boolean }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [collapsedState, setCollapsed] = useState(false);
  const collapsed = lockedCollapsed || collapsedState;
  const [edgeHover, setEdgeHover] = useState(false);
  const width = collapsed ? 72 : 220;

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <>
      <div className="citizen-sidebar-spacer" style={{ width, flexShrink: 0, transition: 'width 0.25s ease' }} />
      <aside
        className="citizen-sidebar"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setEdgeHover(e.clientX > rect.right - 14);
        }}
        onMouseLeave={() => setEdgeHover(false)}
        style={{
          width, background: 'var(--surface)', borderRight: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column', padding: collapsed ? '24px 12px' : '24px 16px',
          position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 100,
          transition: 'width 0.25s ease, padding 0.25s ease',
        }}
      >
        <Link href="/dashboard" title="CivicLens" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', marginBottom: 32, justifyContent: collapsed ? 'center' : 'flex-start' }}>
          <img src="/logo.svg" alt="CivicLens Logo" style={{ width: 32, height: 32, flexShrink: 0 }} />
          {!collapsed && <span style={{ fontFamily: 'var(--font-manrope)', fontWeight: 800, fontSize: 16, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>CivicLens</span>}
        </Link>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
          {ITEMS.map(item => {
            const isActive = item.href === active;
            return (
              <Link key={item.href} href={item.href} title={collapsed ? item.label : undefined}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: collapsed ? '11px 0' : '10px 12px', borderRadius: 8, textDecoration: 'none',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  background: isActive ? 'var(--accent-dim)' : 'transparent',
                  color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                  fontWeight: isActive ? 700 : 500, fontSize: 14, whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease',
                }}
              >
                {item.icon}
                {!collapsed && item.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto' }}>
          {!collapsed ? (
            <div style={{ padding: '12px', borderRadius: 10, background: 'var(--surface-2)', marginBottom: 12 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</p>
            </div>
          ) : (
            <div title={user?.name} style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--accent-dim)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 15, margin: '0 auto 12px' }}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          )}
          <button onClick={handleLogout} title="Sign out" className="btn btn-ghost"
            style={{ width: '100%', justifyContent: collapsed ? 'center' : 'flex-start', gap: 8, color: 'var(--text-muted)' }}>
            <LogOut size={16} />
            {!collapsed && 'Sign out'}
          </button>
        </div>

        {!lockedCollapsed && (
        <button
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          style={{
            position: 'absolute', right: -13, top: '50%', transform: 'translateY(-50%)',
            width: 26, height: 26, borderRadius: '50%', border: '1px solid var(--border)',
            background: 'var(--surface)', color: 'var(--text-secondary)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(18,38,58,0.15)', zIndex: 101,
            opacity: edgeHover ? 1 : 0, pointerEvents: edgeHover ? 'auto' : 'none',
            transition: 'opacity 0.2s ease',
          }}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
        )}
      </aside>
    </>
  );
}
