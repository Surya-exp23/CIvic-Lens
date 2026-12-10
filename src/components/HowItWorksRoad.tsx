'use client';
import { useEffect, useRef } from 'react';

interface Step {
  img: string;
  title: string;
  text: string;
}

const ROAD_PATH =
  'M-190 162 C 90 69, 520 44, 706 139 C 892 234, 706 308, 504 325 C 302 342, 238 410, 432 475 C 626 539, 972 505, 1152 440 C 1272 397, 1360 414, 1440 476';
const STOPS = [0.16, 0.42, 0.68, 0.88];

// Scroll-driven "how it works": a top-view dump truck drives a winding road
// (GSAP ScrollTrigger + MotionPath), the green progress line fills behind it,
// and each step card pops in when the truck reaches its milestone.
export default function HowItWorksRoad({ steps }: { steps: Step[] }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { MotionPathPlugin }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('gsap/MotionPathPlugin'),
      ]);
      if (cancelled || !rootRef.current) return;
      gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

      ctx = gsap.context(() => {
        const progressLine = rootRef.current!.querySelector<SVGPathElement>('.how-progress-line')!;
        const roadProgress = rootRef.current!.querySelector<SVGPathElement>('.how-road-progress')!;
        const len = progressLine.getTotalLength();

        const group = rootRef.current!.querySelector('.how-milestones')!;
        const dots = STOPS.map((t) => {
          const pt = progressLine.getPointAtLength(len * t);
          const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          c.setAttribute('cx', String(pt.x));
          c.setAttribute('cy', String(pt.y));
          c.setAttribute('r', '11');
          c.setAttribute('fill', '#FFFFFF');
          c.setAttribute('stroke', '#C9C2B2');
          c.setAttribute('stroke-width', '3');
          group.appendChild(c);
          return c;
        });

        [progressLine, roadProgress].forEach((p) => {
          p.style.strokeDasharray = String(len);
          p.style.strokeDashoffset = String(len);
        });

        const cards = gsap.utils.toArray<HTMLElement>('.how-card');
        cards.forEach((card, i) => {
          gsap.set(card, {
            opacity: 0,
            y: 36,
            scale: 0.82,
            rotation: i % 2 ? 2.5 : -2.5,
            filter: 'blur(8px)',
          });
          gsap.set(card.querySelector('.how-num'), { scale: 0 });
        });
        gsap.set('.how-truck', { xPercent: -50, yPercent: -50 });

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          gsap.set([progressLine, roadProgress], { strokeDashoffset: 0 });
          gsap.set(cards, { opacity: 1, y: 0, scale: 1, rotation: 0, filter: 'blur(0px)' });
          gsap.set('.how-num', { scale: 1 });
          dots.forEach((d) => d.setAttribute('fill', '#1B6B4A'));
          return;
        }

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: () => '+=' + (window.innerWidth < 768 ? 3200 : 4600),
            scrub: 0.8,
            pin: true,
            anticipatePin: 1,
          },
        });

        tl.to([progressLine, roadProgress], { strokeDashoffset: 0, duration: 4 }, 0).to(
          '.how-truck',
          {
            duration: 4,
            motionPath: {
              path: progressLine,
              align: progressLine,
              alignOrigin: [0.5, 0.5],
              autoRotate: true,
            },
          },
          0,
        );

        cards.forEach((card, i) => {
          const at = STOPS[i] * 4 - 0.12;
          tl.to(
            card,
            { opacity: 1, y: 0, scale: 1, rotation: 0, filter: 'blur(0px)', duration: 0.5, ease: 'back.out(1.6)' },
            at,
          )
            .to(card.querySelector('.how-num'), { scale: 1, duration: 0.45, ease: 'back.out(2.2)' }, at + 0.18)
            .to(dots[i], { attr: { fill: '#1B6B4A', stroke: '#FFFFFF', r: 17 }, duration: 0.22, ease: 'power2.out' }, at)
            .to(dots[i], { attr: { r: 13 }, duration: 0.3, ease: 'power2.inOut' }, at + 0.22);
        });

        gsap.to('.how-truck svg', { scale: 1.02, duration: 0.32, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }, rootRef);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="how-pin">
      <div className="how-stage">
        <svg className="how-road" viewBox="0 0 1240 640" fill="none" aria-hidden="true">
          <path d={ROAD_PATH} stroke="#E9E1CF" strokeWidth="36" strokeLinecap="round" />
          <path
            className="how-road-progress"
            d={ROAD_PATH}
            stroke="#1B6B4A"
            strokeWidth="36"
            strokeLinecap="round"
            opacity="0.18"
          />
          <path d={ROAD_PATH} stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="1 16" />
          <path
            className="how-progress-line"
            d={ROAD_PATH}
            stroke="#1B6B4A"
            strokeWidth="5"
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 6px rgba(27,107,74,.55))' }}
          />
          <g className="how-milestones" />
        </svg>

        <div className="how-truck" aria-hidden="true">
          <svg viewBox="0 0 132 76" width="100%">
            <rect x="16" y="2" width="22" height="10" rx="4" fill="#1c1c1c" />
            <rect x="16" y="64" width="22" height="10" rx="4" fill="#1c1c1c" />
            <rect x="94" y="2" width="22" height="10" rx="4" fill="#1c1c1c" />
            <rect x="94" y="64" width="22" height="10" rx="4" fill="#1c1c1c" />
            <rect x="8" y="8" width="72" height="60" rx="7" fill="#145239" />
            <rect x="14" y="14" width="60" height="48" rx="5" fill="#C9B18C" />
            <circle cx="26" cy="26" r="5" fill="#B89B72" />
            <circle cx="42" cy="20" r="4" fill="#D8C29C" />
            <circle cx="58" cy="28" r="5.5" fill="#B89B72" />
            <circle cx="32" cy="42" r="4.5" fill="#D8C29C" />
            <circle cx="50" cy="46" r="5" fill="#B89B72" />
            <circle cx="64" cy="50" r="4" fill="#D8C29C" />
            <circle cx="24" cy="54" r="4" fill="#B89B72" />
            <circle cx="66" cy="18" r="3.5" fill="#D8C29C" />
            <path d="M84 12h22c9 0 16 6 17 14l1 12c0 14-8 26-20 26H84z" fill="#E8A33D" />
            <path d="M92 18h12c6 0 11 4 12 10l.6 10c.2 8-4 14-11 16H92z" fill="#BFE0EF" />
            <rect x="84" y="12" width="7" height="52" fill="#C9822A" />
            <rect x="108" y="4" width="9" height="6" rx="2" fill="#12263A" />
            <rect x="108" y="66" width="9" height="6" rx="2" fill="#12263A" />
            <circle cx="123" cy="20" r="3.4" fill="#FFF3C4" />
            <circle cx="123" cy="56" r="3.4" fill="#FFF3C4" />
          </svg>
        </div>

        {steps.map((s, i) => (
          <article key={s.title} className={`how-card how-card-${i + 1}`}>
            <div className="how-media">
              <img src={s.img} alt="" />
              <span className="how-num">{i + 1}</span>
            </div>
            <div className="how-body">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
