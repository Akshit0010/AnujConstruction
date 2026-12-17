import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const MILESTONES = [
  {
    period: 'May 2023',
    title: 'Started Operations & Worked With EMS Limited',
    detail:
      'Established in 2023, Anuj Construction worked with EMS Limited in 2023 and commenced its infrastructure contracting work in Mirzapur, Uttar Pradesh in May 2023.',
    badge: 'Commenced',
  },
  {
    period: '4 Feb 2024',
    title: 'Mirzapur Project Successfully Completed',
    detail:
      'Successfully completed the assigned infrastructure project work in Mirzapur on 4 Feb 2024 with disciplined site execution and safety compliance.',
    badge: 'Delivered',
  },
  {
    period: 'Ayodhya',
    title: 'Ayodhya Infrastructure Project Commenced',
    detail:
      'Expanded field operations to Ayodhya, Uttar Pradesh, mobilizing specialized trenching and pipeline execution teams.',
    badge: 'Mobilized',
  },
  {
    period: 'Ongoing',
    title: 'Executing 600 mm and 800 mm Pipeline Works',
    detail:
      'Currently executing large-diameter 600 mm and 800 mm pipeline infrastructure works in Ayodhya with strict alignment and safety controls.',
    badge: 'Active Site',
  },
];

export default function AnimatedTimeline({ light = false }) {
  const containerRef = useRef(null);
  const desktopLineRef = useRef(null);
  const mobileLineRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return undefined;

    const ctx = gsap.context(() => {
      if (desktopLineRef.current) {
        gsap.fromTo(
          desktopLineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top 78%',
              end: 'bottom 68%',
              scrub: 0.6,
            },
          }
        );
      }

      if (mobileLineRef.current) {
        gsap.fromTo(
          mobileLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top 80%',
              end: 'bottom 65%',
              scrub: 0.6,
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <div ref={containerRef} className="relative">
      {/* Desktop Connecting Line */}
      <div
        aria-hidden="true"
        className={`hidden lg:block absolute top-6 left-0 right-0 h-[2px] ${
          light ? 'bg-slate-200' : 'bg-white/15'
        }`}
      >
        <div
          ref={desktopLineRef}
          className="h-full w-full bg-[#F59E0B] origin-left will-change-transform"
        />
      </div>

      {/* Mobile/Tablet Vertical Connecting Line */}
      <div
        aria-hidden="true"
        className={`lg:hidden absolute top-2 bottom-2 left-3 w-[2px] ${
          light ? 'bg-slate-200' : 'bg-white/15'
        }`}
      >
        <div
          ref={mobileLineRef}
          className="h-full w-full bg-[#F59E0B] origin-top will-change-transform"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 pl-9 lg:pl-0">
        {MILESTONES.map((step, i) => (
          <motion.div
            key={step.title}
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: 0.5,
              delay: i * 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative lg:pt-12"
          >
            {/* Node Indicator */}
            <span
              aria-hidden="true"
              className={`absolute top-4 -left-[30px] lg:left-4 lg:top-4 h-4 w-4 rounded-full bg-[#F59E0B] border-4 ${
                light ? 'border-white' : 'border-[#0B1F3A]'
              } shadow-xs`}
            />

            <div
              className={`rounded-sm p-6 h-full flex flex-col border transition-colors ${
                light
                  ? 'bg-[#F4F6F8] border-slate-200 hover:border-[#0B1F3A]/40'
                  : 'bg-white/5 border-white/10 hover:border-[#F59E0B]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                  {step.period}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-sm ${
                    light
                      ? 'bg-[#0B1F3A] text-white'
                      : 'bg-white/10 text-slate-200'
                  }`}
                >
                  {step.badge}
                </span>
              </div>
              <h3
                className={`font-heading text-lg font-bold ${
                  light ? 'text-[#0B1F3A]' : 'text-white'
                }`}
              >
                {step.title}
              </h3>
              <p
                className={`mt-2.5 text-sm leading-relaxed flex-1 ${
                  light ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                {step.detail}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
