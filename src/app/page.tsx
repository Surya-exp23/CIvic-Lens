'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { FlipText } from '@/components/FlipText';
import { apiClient } from '@/lib/apiClient';

// Animated counter hook
function useCounter(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started) setStarted(true);
    }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [started, target, duration]);

  return { count, ref };
}


// Fade-and-rise reveal when a block scrolls into view
function Reveal({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={'reveal' + (visible ? ' is-visible' : '')}
      style={{ ...style, '--reveal-delay': delay + 'ms' } as CSSProperties}>
      {children}
    </div>
  );
}

// Landing palette — warm civic (off-white, deep green, navy)
const C = { bg: '#FAF8F4', surface: '#FFFFFF', ink: '#12263A', muted: '#5B6B7A', green: '#1B6B4A', greenDark: '#145239', line: '#E7E2D9', navy: '#0E2233' };
const btnGreen: CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 8, background: C.green, color: '#fff', padding: '13px 24px', borderRadius: 10, fontWeight: 700, fontSize: 15, textDecoration: 'none' };
const btnOutline: CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 8, background: 'transparent', color: C.greenDark, padding: '13px 24px', borderRadius: 10, fontWeight: 700, fontSize: 15, textDecoration: 'none', border: '1.5px solid ' + C.green };
const h2: CSSProperties = { fontSize: 'clamp(28px, 3.4vw, 38px)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 10 };
const sub: CSSProperties = { fontSize: 15.5, color: C.muted, lineHeight: 1.6 };
const card: CSSProperties = { background: C.surface, border: '1px solid ' + C.line, borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 10px rgba(18,38,58,0.05)' };
const cardImg: CSSProperties = { width: '100%', height: 150, objectFit: 'cover', display: 'block' };
const cardTitle: CSSProperties = { fontSize: 16, fontWeight: 700, marginBottom: 6 };
const cardText: CSSProperties = { fontSize: 13.5, color: C.muted, lineHeight: 1.6 };
const steps = [
  { img: '/images/step-1.svg', title: 'Report an Issue', text: 'Submit with photo, location, and category in under 30 seconds.' },
  { img: '/images/step-2.svg', title: 'Get Notified', text: 'Local officials and volunteers are notified and start reviewing the report.' },
  { img: '/images/step-3.svg', title: 'Transparent Tracking', text: 'Follow real-time updates as the issue moves from pending to in progress.' },
  { img: '/images/step-4.svg', title: 'Issue Fixed', text: 'Resolution is verified, photos are shared, and the community is updated.' },
];
const featureCards = [
  { img: '/images/feature-1.svg', title: 'Verified Reports', text: 'Each submission includes photo, location, and category — verified for accuracy before it reaches a department.' },
  { img: '/images/feature-2.svg', title: 'Live City Map', text: 'Explore all reported issues across wards. Filter by status, category, and resolution progress.' },
  { img: '/images/feature-3.svg', title: 'Transparent Outcomes', text: 'Public logs show resolution times, actions taken, and ward-level performance metrics.' },
];
const footerCols = [
  { title: 'Product', links: [['Live Map', '/explore'], ['Report an Issue', '/report'], ['Features', '#features'], ['How It Works', '#how-it-works']] },
  { title: 'Community', links: [['Guidelines', '#'], ['Volunteer', '#'], ['Help Centre', '#']] },
  { title: 'Company', links: [['About Us', '#'], ['Privacy', '#'], ['Terms', '#'], ['Contact', '#']] },
];




export default function LandingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const headlineWords = ['impact', 'outcome', 'solution', 'responsibility', 'vision'];
  const [wordIndex, setWordIndex] = useState(0);
  const [recentReports, setRecentReports] = useState<any[]>([]);

  useEffect(() => {
    apiClient.get('/reports?sort=recent&limit=4')
      .then(d => setRecentReports(d.reports || []))
      .catch(() => setRecentReports([]));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIndex(i => (i + 1) % headlineWords.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  
  useEffect(() => {
    if (!authLoading && user) {
      router.replace(user.role === 'admin' ? '/admin' : user.role === 'department' ? '/department' : '/dashboard');
    }
  }, [user, authLoading, router]);

  const stats = [
    { target: 2840, suffix: '+', label: 'Issues Reported' },
    { target: 1920, suffix: '', label: 'Issues Resolved' },
    { target: 46, suffix: 'h', label: 'Avg. Resolution Time' },
    { target: 12, suffix: '', label: 'Wards Covered' },
  ];





  return (
    <div style={{ minHeight: '100vh', background: C.bg, color: C.ink, fontFamily: 'var(--font-manrope)', overflowX: 'hidden', paddingTop: 58 }}>
      {/* Navbar */}
      <nav className={'landing-nav' + (scrolled ? ' scrolled' : '')} style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, background: 'rgba(250,248,244,0.85)', backdropFilter: 'blur(16px) saturate(1.4)', WebkitBackdropFilter: 'blur(16px) saturate(1.4)', borderBottom: '1px solid rgba(18,38,58,0.06)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 58, display: 'flex', alignItems: 'center', gap: 28 }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 9, textDecoration: 'none', color: C.ink }}>
            <img src="/logo.svg" alt="CivicLens Logo" style={{ width: 34, height: 34 }} />
            <span style={{ fontFamily: 'var(--font-manrope)', fontWeight: 800, fontSize: 18.5, letterSpacing: '-0.02em' }}>CivicLens</span>
          </Link>
          <div style={{ flex: 1 }} />
          <Link href="/login" className="landing-link" style={{ fontSize: 14.5, fontWeight: 600, color: C.ink, textDecoration: 'none' }}>Log in</Link>
          <Link href="/report" className="landing-btn" style={{ ...btnGreen, padding: '8px 16px', fontSize: 13.5, borderRadius: 999, boxShadow: '0 4px 14px rgba(27,107,74,0.30)' }}>Report an Issue</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ padding: '56px 24px 84px' }}>
        <div className="md:grid-cols-1" style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, alignItems: 'center' }}>
          <div className="landing-rise">
            <h1 style={{ fontSize: 'clamp(38px, 4.6vw, 58px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 20, minHeight: '3.24em' }}>
              See the problem.<br />
              Understand the{' '}
              <span style={{ color: C.green }}>
                <FlipText key={headlineWords[wordIndex]} duration={0.65} loop={false}>
                  {headlineWords[wordIndex]}
                </FlipText>
              </span>.
            </h1>
            <p style={{ fontSize: 17, color: C.muted, lineHeight: 1.65, maxWidth: 480, marginBottom: 32 }}>
              CivicLens helps residents report local issues, track fixes, and stay informed on how your neighbourhood is improving — all in one place, built together with your community.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 36 }}>
              <Link href="/report" className="landing-btn" style={btnGreen}>Get Started</Link>
              <Link href="/explore" className="landing-btn" style={btnOutline}>Explore the map</Link>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ display: 'flex' }}>
                {[1, 2, 3, 4, 5].map(n => (
                  <img key={n} src={'/images/avatar-' + n + '.svg'} alt="" style={{ width: 38, height: 38, borderRadius: '50%', border: '2px solid #fff', marginLeft: n === 1 ? 0 : -10, background: C.surface }} />
                ))}
              </div>
              <p style={{ fontSize: 13.5, color: C.muted, lineHeight: 1.45 }}>
                <strong style={{ color: C.ink }}>Joining 1,200+ citizens</strong><br />making change this month
              </p>
            </div>
          </div>
          <div className="landing-rise" style={{ position: 'relative', animationDelay: '140ms' }}>
            <div className="landing-hero-media">
              <img src="/images/hero.svg" alt="Citizen reporting a civic issue" style={{ width: '100%', height: 500, objectFit: 'cover', display: 'block' }} />
            </div>
            <div className="landing-float" style={{ position: 'absolute', left: 24, bottom: 24, background: C.surface, borderRadius: 14, boxShadow: '0 12px 32px rgba(18,38,58,0.16)', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ width: 40, height: 40, borderRadius: '50%', background: '#E5F2EA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <CheckCircle2 size={20} color={C.green} />
              </span>
              <div>
                <p style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.25 }}>Resolved in 2 days</p>
                <p style={{ fontSize: 12.5, color: C.muted }}>Issue #2471 · Streetlight fixed</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ background: C.surface, borderTop: '1px solid ' + C.line, borderBottom: '1px solid ' + C.line }}>
        <div className="md:grid-cols-2" style={{ maxWidth: 1200, margin: '0 auto', padding: '38px 24px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
          {stats.map((s, i) => {
            const { count, ref } = useCounter(s.target);
            return (
              <div key={i} ref={ref} style={{ textAlign: 'center' }}>
                <p style={{ fontSize: 34, fontWeight: 800, color: C.green, letterSpacing: '-0.02em', lineHeight: 1 }}>{count.toLocaleString()}{s.suffix}</p>
                <p style={{ fontSize: 13.5, color: C.muted, marginTop: 7, fontWeight: 600 }}>{s.label}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" style={{ padding: '88px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Reveal style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={h2}>How it works</h2>
            <p style={sub}>Simple steps to make your community better, from report to resolution.</p>
          </Reveal>
          <div className="md:grid-cols-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 90} style={{ height: '100%' }}>
              <div className="landing-card" style={{ ...card, height: '100%' }}>
                <div style={{ position: 'relative' }}>
                  <div style={{ overflow: 'hidden' }}>
                    <img src={s.img} alt="" style={cardImg} />
                  </div>
                  <span style={{ position: 'absolute', left: 14, bottom: -13, width: 28, height: 28, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 13.5, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #fff' }}>{i + 1}</span>
                </div>
                <div style={{ padding: '24px 18px 20px' }}>
                  <h3 style={cardTitle}>{s.title}</h3>
                  <p style={cardText}>{s.text}</p>
                </div>
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: '88px 24px', background: C.surface, borderTop: '1px solid ' + C.line, borderBottom: '1px solid ' + C.line }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Reveal style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={h2}>Features</h2>
            <p style={sub}>Everything you need to keep your community informed and responsive.</p>
          </Reveal>
          <div className="md:grid-cols-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {featureCards.map((f, i) => (
              <Reveal key={f.title} delay={i * 90} style={{ height: '100%' }}>
              <div className="landing-card" style={{ ...card, height: '100%' }}>
                <img src={f.img} alt="" style={cardImg} />
                <div style={{ padding: '20px 20px 22px' }}>
                  <h3 style={cardTitle}>{f.title}</h3>
                  <p style={cardText}>{f.text}</p>
                </div>
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Reports */}
      <section id="reports" style={{ padding: '88px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, marginBottom: 36, flexWrap: 'wrap' }}>
            <div>
              <h2 style={h2}>Recent reports near you</h2>
              <p style={sub}>Real issues reported by residents, updated as departments act on them.</p>
            </div>
            <Link href="/explore" className="landing-link" style={{ fontSize: 14.5, fontWeight: 700, color: C.green, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              View all reports <ArrowRight size={16} />
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {recentReports.length === 0 ? (
              <div className="landing-card" style={{ ...card, padding: 28, textAlign: 'center' }}>
                <p style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>No reports yet</p>
                <p style={{ fontSize: 13.5, color: C.muted }}>Be the first to report an issue in your neighbourhood.</p>
              </div>
            ) : recentReports.map((r, i) => {
              const statusLabel = (r.status || 'open').replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
              const badge = r.status === 'resolved' ? ['#E5F2EA', C.green] : r.status === 'open' ? ['#FBE9E7', '#B03A2E'] : ['#FBF0DA', '#9A6B14'];
              const days = Math.floor((Date.now() - new Date(r.createdAt).getTime()) / 86400000);
              const when = days <= 0 ? 'Reported today' : days === 1 ? 'Reported yesterday' : `Reported ${days} days ago`;
              return (
              <Reveal key={r._id} delay={i * 90}>
              <Link href={`/issues/${r._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="landing-card landing-report" style={{ ...card, display: 'flex', alignItems: 'center', gap: 18, padding: 14 }}>
                <img src={r.imageUrl} alt="" style={{ width: 118, height: 82, objectFit: 'cover', borderRadius: 10, flexShrink: 0, background: C.line }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 16, fontWeight: 700, marginBottom: 4, textTransform: 'capitalize' }}>{(r.category || 'Civic issue').replace(/_/g, ' ')}</p>
                  <p style={{ fontSize: 13, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.address || 'Location on file'} · {when}</p>
                </div>
                <span style={{ background: badge[0], color: badge[1], fontSize: 12.5, fontWeight: 700, padding: '6px 13px', borderRadius: 999, flexShrink: 0 }}>{statusLabel}</span>
              </div>
              </Link>
              </Reveal>
              );
            })}
          </div>
        </div>
      </section>


      {/* CTA */}
      <section style={{ background: C.green, padding: '72px 24px', textAlign: 'center' }}>
        <Reveal>
        <h2 style={{ color: '#fff', fontSize: 'clamp(28px, 3.6vw, 40px)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 12 }}>Help fix your neighbourhood</h2>
        <p style={{ color: '#CFE5D6', fontSize: 16, marginBottom: 30 }}>Join thousands of residents keeping their city accountable and responsive.</p>
        <Link href="/report" className="landing-btn" style={{ ...btnGreen, background: '#fff', color: C.greenDark }}>Report an Issue</Link>
        </Reveal>
      </section>

      {/* Footer */}
      <footer style={{ background: C.navy, color: '#D7DEE5', padding: '64px 24px 0' }}>
        <div className="md:grid-cols-2" style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr', gap: 40, paddingBottom: 48 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 14 }}>
              <img src="/logo.svg" alt="CivicLens Logo" style={{ width: 36, height: 36 }} />
              <span style={{ fontFamily: 'var(--font-manrope)', fontWeight: 800, fontSize: 20, color: '#fff', letterSpacing: '-0.02em' }}>CivicLens</span>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.65, color: '#9FB0BE', maxWidth: 280 }}>Built for communities to report, track, and resolve local issues together.</p>
          </div>
          {footerCols.map(col => (
            <div key={col.title}>
              <p style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 16 }}>{col.title}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                {col.links.map(([label, href]) => (
                  <Link key={label} href={href} style={{ fontSize: 13.5, color: '#9FB0BE', textDecoration: 'none' }}>{label}</Link>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)', padding: '20px 0', textAlign: 'center', fontSize: 12.5, color: '#8CA0B0' }}>
          © 2026 CivicLens. All rights reserved. · Made with care for stronger communities.
        </div>
      </footer>
    </div>
  );
}
