import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';

const EASE_OUT = [0.22, 1, 0.36, 1];

export function WordReveal({
  text,
  className = '',
  as: Tag = 'h1',
  delay = 0,
  stagger = 0.045,
}) {
  const reduced = useReducedMotion();
  const words = (text || '').split(' ');

  if (reduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom mr-[0.26em] pb-[0.06em]"
        >
          <motion.span
            className="inline-block"
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.6,
              delay: delay + idx * stagger,
              ease: EASE_OUT,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle = '',
  light = false,
  className = '',
}) {
  const reduced = useReducedMotion();

  return (
    <div className={className}>
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="flex items-center gap-3"
      >
        <motion.span
          initial={reduced ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="h-[2px] w-8 bg-[#F59E0B] origin-left inline-block"
        />
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
          {eyebrow}
        </p>
      </motion.div>

      <motion.h2
        initial={reduced ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
        className={`mt-2.5 font-heading text-3xl sm:text-4xl font-extrabold leading-tight ${
          light ? 'text-white' : 'text-[#0B1F3A]'
        }`}
      >
        {title}
      </motion.h2>

      {subtitle && (
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: 0.14, ease: EASE_OUT }}
          className={`mt-3 text-sm sm:text-base leading-relaxed max-w-2xl ${
            light ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}

export function SlideReveal({
  children,
  direction = 'up',
  delay = 0,
  className = '',
}) {
  const reduced = useReducedMotion();
  const offset =
    direction === 'left'
      ? { x: -28, y: 0 }
      : direction === 'right'
      ? { x: 28, y: 0 }
      : { x: 0, y: 22 };

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.02 }}
      transition={{ duration: 0.55, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ClipRevealImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  immediate = false,
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <img src={src} alt={alt} loading={loading} className={imgClassName} />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      {...(immediate
        ? { animate: { opacity: 1 } }
        : {
            whileInView: { opacity: 1 },
            viewport: { once: true, amount: 0.02 },
          })}
      transition={{ duration: 0.55, ease: EASE_OUT }}
      className={`overflow-hidden ${className}`}
    >
      <motion.img
        src={src}
        alt={alt}
        loading={immediate ? 'eager' : loading}
        initial={{ scale: 1.07 }}
        {...(immediate
          ? { animate: { scale: 1 } }
          : {
              whileInView: { scale: 1 },
              viewport: { once: true, amount: 0.02 },
            })}
        transition={{ duration: 0.8, ease: EASE_OUT }}
        className={imgClassName}
      />
    </motion.div>
  );
}

export function CountUpNumber({
  value,
  padZero = false,
  duration = 1.4,
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(
    reduced ? (padZero ? String(value).padStart(2, '0') : String(value)) : padZero ? '00' : '0'
  );

  useEffect(() => {
    if (reduced) {
      setDisplay(padZero ? String(value).padStart(2, '0') : String(value));
      return undefined;
    }
    if (!inView) return undefined;

    const controls = animate(0, Number(value), {
      duration,
      ease: EASE_OUT,
      onUpdate(latest) {
        const rounded = Math.round(latest);
        setDisplay(padZero ? String(rounded).padStart(2, '0') : String(rounded));
      },
    });
    return () => controls.stop();
  }, [inView, value, padZero, duration, reduced]);

  return <span ref={ref}>{display}</span>;
}

export function PageTransition({ children }) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? undefined : { opacity: 0, y: -6 }}
      transition={{ duration: 0.28, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
