'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, MapPin, Camera, Brain, Zap, Shield, BarChart2, CheckCircle2, ChevronRight, Activity, Map, AlertTriangle, Clock, Users, TrendingUp } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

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


// Floating issue card component
function IssueCard({ title, category, priority, severity, delay, x, y }: any) {
  const severityColor: Record<string, string> = { critical: 'var(--critical)', high: 'var(--high)', medium: 'var(--medium)', low: 'var(--low)' };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
      transition={{ delay, duration: 0.6, y: { repeat: Infinity, duration: 4 + delay, ease: 'easeInOut' } }}
      style={{
        // min() keeps the 180px card inside the panel — at 72%/78% left it overflowed and the panel clipped it
        position: 'absolute', left: `min(${x}, calc(100% - 192px))`, top: y,
        background: 'var(--surface-alpha)',
        backdropFilter: 'blur(16px)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding: '10px 14px',
        width: 180,
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        zIndex: 5,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
          {category}
        </span>
        <span style={{
          fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 999,
          background: `${severityColor[severity]}20`,
          color: severityColor[severity],
          border: `1px solid ${severityColor[severity]}40`,
        }}>
          {severity.toUpperCase()}
        </span>
      </div>
      <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6, lineHeight: 1.4 }}>{title}</p>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Priority</span>
        <span style={{ fontSize: 13, fontWeight: 800, color: severityColor[severity] }}>{priority}</span>
      </div>
    </motion.div>
  );
}

// Pulsing map dot component
function MapDot({ x, y, color, delay }: any) {
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <motion.div
        animate={{ scale: [1, 1.8, 1], opacity: [0.7, 0, 0.7] }}
        transition={{ repeat: Infinity, duration: 2 + delay, delay }}
        style={{
          position: 'absolute', inset: -6,
          borderRadius: '50%',
          background: color,
          opacity: 0.3,
        }}
      />
      <div style={{ width: 10, height: 10, borderRadius: '50%', background: color, border: '2px solid rgba(255,255,255,0.3)' }} />
    </div>
  );
}

export default function LandingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [activeTab, setActiveTab] = useState('citizens');
  const [wordIndex, setWordIndex] = useState(0);
  const cycleWords = ['UNDERSTAND', 'INNOVATE', 'DESIGN'];

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(user.role === 'admin' ? '/admin' : user.role === 'department' ? '/department' : '/dashboard');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex(prev => (prev + 1) % cycleWords.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const stats = [
    { target: 2840, suffix: '+', label: 'Issues Reported' },
    { target: 1920, suffix: '', label: 'Issues Resolved' },
    { target: 46, suffix: 'h', label: 'Avg. Resolution Time' },
    { target: 12, suffix: '', label: 'Wards Covered' },
  ];

  const floatingCards = [
    { title: 'Deep pothole on MG Road', category: 'Pothole', priority: 87, severity: 'critical', delay: 0, x: '72%', y: '20%' },
    { title: 'Garbage overflow near market', category: 'Waste', priority: 64, severity: 'high', delay: 0.3, x: '60%', y: '46%' },
    { title: 'Broken streetlight cluster', category: 'Streetlight', priority: 42, severity: 'medium', delay: 0.6, x: '78%', y: '71%' },
  ];

  const mapDots = [
    { x: '20%', y: '35%', color: 'var(--critical)', delay: 0 },
    { x: '30%', y: '60%', color: 'var(--high)', delay: 0.4 },
    { x: '55%', y: '40%', color: 'var(--medium)', delay: 0.8 },
    { x: '45%', y: '70%', color: 'var(--critical)', delay: 1.2 },
    { x: '62%', y: '25%', color: 'var(--low)', delay: 0.2 },
    { x: '15%', y: '55%', color: 'var(--medium)', delay: 0.6 },
    { x: '38%', y: '28%', color: 'var(--high)', delay: 1.0 },
  ];

  const howItWorks = [
    { step: '01', icon: <Camera size={24} />, title: 'Capture & Report', desc: 'Upload a photo of the civic issue with a brief description. Takes under 30 seconds.' },
    { step: '02', icon: <Brain size={24} />, title: 'AI Analyzes', desc: 'Gemini AI instantly classifies the issue, assesses severity, and calculates a priority score.' },
    { step: '03', icon: <BarChart2 size={24} />, title: 'Prioritized & Routed', desc: 'Issues are ranked by impact, clustered to remove duplicates, and routed to the right department.' },
    { step: '04', icon: <CheckCircle2 size={24} />, title: 'Resolved & Tracked', desc: 'Citizens get status updates as field workers resolve the issue. Full transparency end-to-end.' },
  ];

  const features = [
    { icon: <Brain size={32} color="var(--accent)" />, title: 'AI-Powered Classification', desc: 'Gemini vision AI categorizes issues, estimates severity, and generates actionable summaries — not a basic chatbot.' },
    { icon: <Zap size={32} color="var(--medium)" />, title: 'Duplicate Intelligence', desc: 'Geospatial + text similarity instantly surfaces near-duplicate reports, preventing noise and inflating community impact.' },
    { icon: <Shield size={32} color="var(--accent-2)" />, title: 'Admin Command Center', desc: 'A priority queue answering "what needs attention right now" with department performance and resolution analytics.' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: C.bg, color: C.ink, fontFamily: 'var(--font-manrope)', overflowX: 'hidden' }}>
      {/* Navbar */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: C.surface, borderBottom: '1px solid ' + C.line }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 72, display: 'flex', alignItems: 'center', gap: 28 }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 9, textDecoration: 'none', color: C.ink }}>
            <span style={{ width: 34, height: 34, borderRadius: 9, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MapPin size={19} color="#fff" />
            </span>
            <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: '-0.02em' }}>CivicLens</span>
          </Link>
          <div className="md:hidden" style={{ display: 'flex', gap: 26 }}>
            {[['Explore Map', '/explore'], ['How It Works', '#how-it-works'], ['Features', '#features'], ['Reports', '#reports']].map(([label, href]) => (
              <Link key={href} href={href} style={{ fontSize: 14.5, fontWeight: 600, color: C.ink, textDecoration: 'none' }}>{label}</Link>
            ))}
          </div>
          <div style={{ flex: 1 }} />
          <Link href="/login" style={{ fontSize: 14.5, fontWeight: 600, color: C.ink, textDecoration: 'none' }}>Log in</Link>
          <Link href="/report" style={{ ...btnGreen, padding: '10px 18px', fontSize: 14 }}>Report an Issue</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ padding: '72px 24px 84px' }}>
        <div className="md:grid-cols-1" style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.12em', color: C.green, marginBottom: 18 }}>AI-POWERED CIVIC REPORTING</p>
            <h1 style={{ fontSize: 'clamp(38px, 4.6vw, 58px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 20 }}>
              See the problem.<br />Understand the impact.
            </h1>
            <p style={{ fontSize: 17, color: C.muted, lineHeight: 1.65, maxWidth: 480, marginBottom: 32 }}>
              CivicLens helps residents report local issues, track fixes, and stay informed on how your neighbourhood is improving — all in one place, built together with your community.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 36 }}>
              <Link href="/report" style={btnGreen}>Get Started</Link>
              <Link href="/explore" style={btnOutline}>Explore the map</Link>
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
          <div style={{ position: 'relative' }}>
            <img src="/images/hero.svg" alt="Citizen reporting a civic issue" style={{ width: '100%', height: 500, objectFit: 'cover', borderRadius: 20, display: 'block' }} />
            <div style={{ position: 'absolute', left: 24, bottom: 24, background: C.surface, borderRadius: 14, boxShadow: '0 12px 32px rgba(18,38,58,0.16)', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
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
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={h2}>How it works</h2>
            <p style={sub}>Simple steps to make your community better, from report to resolution.</p>
          </div>
          <div className="md:grid-cols-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
            {steps.map((s, i) => (
              <div key={s.title} style={card}>
                <div style={{ position: 'relative' }}>
                  <img src={s.img} alt="" style={cardImg} />
                  <span style={{ position: 'absolute', left: 14, bottom: -13, width: 28, height: 28, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 13.5, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #fff' }}>{i + 1}</span>
                </div>
                <div style={{ padding: '24px 18px 20px' }}>
                  <h3 style={cardTitle}>{s.title}</h3>
                  <p style={cardText}>{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: '88px 24px', background: C.surface, borderTop: '1px solid ' + C.line, borderBottom: '1px solid ' + C.line }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={h2}>Features</h2>
            <p style={sub}>Everything you need to keep your community informed and responsive.</p>
          </div>
          <div className="md:grid-cols-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {featureCards.map(f => (
              <div key={f.title} style={card}>
                <img src={f.img} alt="" style={cardImg} />
                <div style={{ padding: '20px 20px 22px' }}>
                  <h3 style={cardTitle}>{f.title}</h3>
                  <p style={cardText}>{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '60px 40px 120px', position: 'relative', overflow: 'hidden' }}>
        {/* Far background glow — adapts via CSS var */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 700, height: 400, borderRadius: '50%', background: 'radial-gradient(ellipse, var(--cta-glow-a) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            style={{
              position: 'relative',
              background: 'var(--cta-bg)',
              border: '1px solid var(--cta-border)',
              borderRadius: 28,
              overflow: 'hidden',
              display: 'grid',
              gridTemplateColumns: '1fr auto',
              alignItems: 'center',
              gap: 40,
              padding: '72px 80px',
              boxShadow: 'var(--shadow-elevated)',
            }}
          >
            {/* Layered corner glows — all via CSS vars */}
            <div style={{ position: 'absolute', top: -80, left: -80, width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, var(--cta-glow-a) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: -60, right: -60, width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, var(--cta-glow-b) 0%, transparent 70%)', pointerEvents: 'none' }} />

            {/* Dot-grid overlay — subtle in both modes */}
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(var(--border) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none', opacity: 0.5 }} />

            {/* Bottom accent line */}
            <div style={{ position: 'absolute', bottom: 0, left: '10%', right: '10%', height: 1, background: 'linear-gradient(90deg, transparent, var(--accent), var(--accent-2), transparent)', opacity: 0.6 }} />

            {/* Left: Text content */}
            <div style={{ position: 'relative', zIndex: 1 }}>
              {/* Floating tag */}
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'var(--accent-dim)', border: '1px solid var(--cta-border)', borderRadius: 999, padding: '4px 14px', marginBottom: 24 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--low)', boxShadow: '0 0 6px var(--low)' }} />
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--accent)', textTransform: 'uppercase' }}>Live Platform · Free to Use</span>
              </div>

              <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(30px, 4vw, 52px)', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 18, color: 'var(--text-primary)' }}>
                See something broken?<br />
                <span style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Report it in 30 seconds.
                </span>
              </h2>

              <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: 460, marginBottom: 36 }}>
                No account needed. Snap a photo, drop a pin, and let AI handle the rest — your report reaches the right department instantly.
              </p>

              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <Link href="/report" className="btn btn-primary btn-lg" style={{ gap: 10, paddingLeft: 28, paddingRight: 28 }}>
                  <Camera size={18} />
                  Report an Issue
                  <ArrowRight size={16} />
                </Link>
                <Link href="/explore" className="btn btn-outline btn-lg" style={{ gap: 8 }}>
                  Explore the Map
                </Link>
              </div>
            </div>

            {/* Right: Decorative stat panel */}
            <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 16, flexShrink: 0, minWidth: 200 }}>
              {[
                { label: 'Issues Logged', value: '2,840+', color: 'var(--accent)' },
                { label: 'Resolved This Month', value: '1,920', color: 'var(--low)' },
                { label: 'Avg Resolution', value: '46 hrs', color: 'var(--accent-2)' },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.2 + i * 0.1 }}
                  style={{
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    borderRadius: 14,
                    padding: '16px 20px',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <div style={{ fontSize: 22, fontWeight: 900, fontFamily: 'var(--font-playfair)', color: stat.color, letterSpacing: '-0.02em', marginBottom: 2 }}>{stat.value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.03em' }}>{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '28px 40px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img src="/Untitled-2.svg" alt="CivicLens Logo" style={{ width: 28, height: 28 }} />
            <span style={{ fontWeight: 700 }}>CivicLens</span>
            <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>— Built to solve modern problems</span>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            {['Explore', 'Admin', 'GitHub'].map(l => (
              <Link key={l} href={l === 'GitHub' ? 'https://github.com/Surya-exp23/Hackthon-project-1' : `/${l.toLowerCase()}`}
                style={{ color: 'var(--text-muted)', fontSize: 13, textDecoration: 'none' }}
                target={l === 'GitHub' ? '_blank' : undefined}
              >{l}</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
