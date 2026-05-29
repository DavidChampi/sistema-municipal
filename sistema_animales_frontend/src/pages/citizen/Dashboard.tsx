import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PawPrint, Bell, CalendarHeart, AlertTriangle, ChevronRight } from 'lucide-react';
import api from '../../api/axios';

interface DashboardData {
  myAnimalsCount: number;
  activeCampaignsCount: number;
  strayAlertsCount: number;
  unreadNotificationsCount: number;
}

export default function CitizenDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData>({
    myAnimalsCount: 0,
    activeCampaignsCount: 0,
    strayAlertsCount: 0,
    unreadNotificationsCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [animalsRes, campaignsRes, straysRes, notifRes] = await Promise.allSettled([
          api.get('/citizen/animals'),
          api.get('/campaigns', { params: { status: 'PUBLISHED', per_page: 1 } }),
          api.get('/stray-animals', { params: { status: 'OBSERVED', per_page: 1 } }),
          api.get('/notifications/unread-count'),
        ]);

        setData({
          myAnimalsCount:
            animalsRes.status === 'fulfilled'
              ? (Array.isArray(animalsRes.value.data) ? animalsRes.value.data.length : animalsRes.value.data?.data?.length ?? 0)
              : 0,
          activeCampaignsCount:
            campaignsRes.status === 'fulfilled'
              ? (campaignsRes.value.data?.total ?? 0)
              : 0,
          strayAlertsCount:
            straysRes.status === 'fulfilled'
              ? (straysRes.value.data?.total ?? 0)
              : 0,
          unreadNotificationsCount:
            notifRes.status === 'fulfilled'
              ? (notifRes.value.data?.count ?? 0)
              : 0,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const stats = [
    {
      label: 'Mis Mascotas',
      value: data.myAnimalsCount,
      icon: PawPrint,
      color: 'var(--moss)',
      bg: 'var(--moss-bg)',
      route: '/app/animals',
    },
    {
      label: 'Campañas Activas',
      value: data.activeCampaignsCount,
      icon: CalendarHeart,
      color: '#1E40AF',
      bg: '#DBEAFE',
      route: '/app/campaigns',
    },
    {
      label: 'Alertas Callejeros',
      value: data.strayAlertsCount,
      icon: AlertTriangle,
      color: '#92400E',
      bg: '#FEF3C7',
      route: '/app/stray',
    },
    {
      label: 'Notificaciones',
      value: data.unreadNotificationsCount,
      icon: Bell,
      color: '#991B1B',
      bg: '#FEE2E2',
      route: '/app/notifications',
    },
  ];

  const quickLinks = [
    { label: 'Ver el Muro', desc: 'Publicaciones y noticias de la comunidad', route: '/app/posts' },
    { label: 'Mis Mascotas', desc: 'Administra el carnet de tus animales', route: '/app/animals' },
    { label: 'Avisos de Callejeros', desc: 'Reportes de animales en situación de calle', route: '/app/stray' },
    { label: 'Campañas', desc: 'Vacunación, adopción y eventos municipales', route: '/app/campaigns' },
  ];

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 19) return 'Buenas tardes';
    return 'Buenas noches';
  };

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '8px 0 40px' }}>

      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
          {greeting()},
        </p>
        <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
          {user?.first_name ?? 'Ciudadano'} 👋
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
          Bienvenido a tu portal ciudadano SIRACOM
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '32px' }}>
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              onClick={() => navigate(stat.route)}
              style={{
                display: 'flex', alignItems: 'center', gap: '14px',
                background: 'var(--white)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-xl)', padding: '18px 20px',
                cursor: 'pointer', textAlign: 'left', transition: 'all var(--transition)',
                boxShadow: 'var(--shadow-sm)',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={22} style={{ color: stat.color }} strokeWidth={2} />
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1, marginBottom: '4px' }}>
                  {loading ? '–' : stat.value}
                </div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {stat.label}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Links */}
      <div>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
          Acceso Rápido
        </h2>
        <div style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
          {quickLinks.map((link, i) => (
            <button
              key={link.route}
              onClick={() => navigate(link.route)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                width: '100%', padding: '16px 20px', background: 'transparent',
                border: 'none', borderBottom: i < quickLinks.length - 1 ? '1px solid var(--border-light)' : 'none',
                cursor: 'pointer', textAlign: 'left', transition: 'background var(--transition)',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--off-white)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
            >
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>{link.label}</div>
                <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>{link.desc}</div>
              </div>
              <ChevronRight size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
