'use client';

import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, motionValue, useReducedMotion, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';

import './JellyRadio.css';

const DEFAULT_ITEMS = ['Off', 'Low', 'Medium', 'High', 'Max'];
const SIZES = {
  sm: [28, 12, 12],
  md: [36, 13, 15],
  lg: [44, 14, 20]
} as const;

const spring = (k: number, m: number, bounce: number) => ({
  type: 'spring' as const,
  stiffness: k,
  damping: 2 * Math.sqrt(k * m) * (1 - bounce),
  mass: m
});

interface ChipMotionValues {
  x: MotionValue<number>;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
}

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  mv: ChipMotionValues;
  children: ReactNode;
}

const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip({ mv, children, ...rest }, ref) {
  const transform = useTransform(() => `translateX(${mv.x.get()}px) scale(${mv.sx.get()}, ${mv.sy.get()})`);
  return (
    <motion.button
      ref={ref}
      style={{ transform }}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
});

export interface JellyRadioOption {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export type JellyRadioItem = string | JellyRadioOption;

export interface JellyRadioProps {
  items?: readonly JellyRadioItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, index: number) => void;
  layout?: 'row' | 'grid' | 'wrap';
  chipColor?: string;
  activeColor?: string;
  textColor?: string;
  activeTextColor?: string;
  size?: keyof typeof SIZES;
  gap?: number;
  radius?: number;
  swell?: number;
  barge?: number;
  shrink?: number;
  jelly?: number;
  bounce?: number;
  stagger?: number;
  stiffness?: number;
  disabled?: boolean;
  required?: boolean;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  className?: string;
}

export default function JellyRadio({
  items = DEFAULT_ITEMS,
  value,
  defaultValue,
  onChange,
  layout = 'row',
  chipColor = '#1c1c1e',
  activeColor = '#f5f5f5',
  textColor = '#f5f5f5',
  activeTextColor = '#18181b',
  size = 'md',
  gap = 8,
  radius = 18,
  swell = 0.2,
  barge = 6,
  shrink = 0.05,
  jelly = 1,
  bounce = 0.25,
  stagger = 22,
  stiffness = 580,
  disabled = false,
  required = false,
  ariaLabel = 'Options',
  ariaLabelledBy,
  className = ''
}: JellyRadioProps) {
  const list: JellyRadioOption[] = items.map(it => (typeof it === 'string' ? { value: it, label: it } : it));
  const isControlled = value !== undefined;
  const [inner, setInner] = useState<string | undefined>(() => defaultValue ?? (isControlled ? undefined : list[0]?.value));
  const current = isControlled ? value : inner;
  const at = current ? list.findIndex(it => it.value === current) : -1;
  const firstEnabled = list.findIndex(it => !it.disabled);
  const tabStop = at >= 0 && !list[at]?.disabled ? at : Math.max(0, firstEnabled);

  const reduce = useReducedMotion();
  const groupRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const widths = useRef<number[]>([]);
  const mvs = useRef<ChipMotionValues[]>([]);
  const applied = useRef<number>(at);
  const cfg = useRef({
    swell,
    barge,
    shrink,
    jelly,
    bounce,
    stagger,
    stiffness,
    reduce: Boolean(reduce),
    count: list.length,
    isMultiRow: layout === 'grid' || layout === 'wrap'
  });
  cfg.current = {
    swell,
    barge,
    shrink,
    jelly,
    bounce,
    stagger,
    stiffness,
    reduce: Boolean(reduce),
    count: list.length,
    isMultiRow: layout === 'grid' || layout === 'wrap'
  };

  const [h, font, px] = SIZES[size] ?? SIZES.md;
  const itemsKey = list.map(it => it.value).join('|');

  const mvFor = (i: number): ChipMotionValues => {
    let mv = mvs.current[i];
    if (!mv) {
      mv = { x: motionValue(0), sx: motionValue(1), sy: motionValue(1) };
      mvs.current[i] = mv;
    }
    return mv;
  };

  const apply = (sel: number, instant: boolean) => {
    const C = cfg.current;
    const group = groupRef.current;
    const rtl = group ? getComputedStyle(group).direction === 'rtl' : false;
    const push = sel >= 0 && !C.isMultiRow ? ((widths.current[sel] ?? 0) * C.swell) / 2 + C.barge : 0;

    for (let i = 0; i < C.count; i++) {
      const mv = mvFor(i);
      if (sel < 0) {
        if (instant || C.reduce) {
          mv.x.jump(0);
          mv.sx.jump(1);
          mv.sy.jump(1);
        } else {
          animate(mv.x, 0, spring(C.stiffness, 0.9, C.bounce));
          animate(mv.sx, 1, spring(C.stiffness, 0.9, C.bounce));
          animate(mv.sy, 1, spring(C.stiffness, 0.9, C.bounce));
        }
        continue;
      }

      const on = i === sel;
      const far = Math.abs(i - sel);
      const dir = Math.sign(i - sel) * (rtl ? -1 : 1);
      const x = C.isMultiRow ? 0 : dir * push * (far < 2 ? 1 : 0.72);
      const s = on ? 1 + C.swell : 1 - C.shrink / far;

      if (instant || C.reduce) {
        mv.x.jump(x);
        mv.sx.jump(s);
        mv.sy.jump(s);
        continue;
      }

      const k = C.stiffness * (1 - 0.12 * Math.min(far, 3));
      const inFlight = mv.x.isAnimating() || mv.sx.isAnimating() || mv.sy.isAnimating();
      const delay = inFlight ? 0 : (far * C.stagger) / 1000;
      if (!C.isMultiRow) {
        animate(mv.x, x, { ...spring(k, 0.9, C.bounce), delay });
      } else {
        mv.x.jump(0);
      }
      const j = C.jelly;
      animate(mv.sx, s, {
        ...spring(k * (1 + 0.24 * j), 0.9 - 0.1 * j, Math.min(0.85, C.bounce + 0.3 * j)),
        delay
      });
      animate(mv.sy, s, {
        ...spring(k * (1 - 0.14 * j), 0.9 + 0.05 * j, C.bounce),
        delay: delay + 0.032 * j
      });
    }
  };

  const measure = () => {
    const group = groupRef.current;
    if (!group) return;
    if (layout === 'grid' || layout === 'wrap') {
      group.style.setProperty('--jr-pad-x', '0px');
      group.style.setProperty('--jr-pad-y', '2px');
      return;
    }
    widths.current = chipRefs.current.map(el => el?.offsetWidth ?? 0);
    const chipH = chipRefs.current[0]?.offsetHeight ?? 0;
    const maxW = Math.max(0, ...widths.current);
    group.style.setProperty('--jr-pad-x', `${Math.ceil((maxW * swell * 1.3) / 2 + barge) + 2}px`);
    group.style.setProperty('--jr-pad-y', `${Math.ceil((chipH * swell) / 2) + 2}px`);
  };

  useLayoutEffect(() => {
    const settle = () => {
      measure();
      apply(applied.current, true);
    };
    settle();
    const observer = new ResizeObserver(settle);
    if (groupRef.current) observer.observe(groupRef.current);
    document.fonts?.ready.then(settle);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, size, gap, swell, barge, shrink, layout]);

  useEffect(() => {
    if (applied.current === at) return;
    applied.current = at;
    apply(at, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);

  useEffect(
    () => () =>
      mvs.current.forEach(mv => {
        mv.x.destroy();
        mv.sx.destroy();
        mv.sy.destroy();
      }),
    []
  );

  const commit = (i: number, instant: boolean) => {
    if (disabled || i === at || i < 0 || !list[i] || list[i].disabled) return;
    applied.current = i;
    apply(i, instant);
    if (!isControlled) setInner(list[i].value);
    onChange?.(list[i].value, i);
  };

  const stepFrom = (i: number, dir: number) => {
    const n = list.length;
    if (!n) return -1;
    let j = i;
    for (let tries = 0; tries < n; tries++) {
      j = (j + dir + n) % n;
      if (!list[j].disabled) return j;
    }
    return i;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next: number | null = null;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = stepFrom(i, rtl && e.key === 'ArrowRight' ? -1 : 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = stepFrom(i, rtl && e.key === 'ArrowLeft' ? 1 : -1);
    else if (e.key === 'Home') next = stepFrom(-1, 1);
    else if (e.key === 'End') next = stepFrom(list.length, -1);
    else if (e.key === ' ' || e.key === 'Enter') next = i;
    if (next === null || next < 0) return;
    e.preventDefault();
    commit(next, false);
    chipRefs.current[next]?.focus();
  };

  const rootStyle = {
    '--jr-chip': chipColor,
    '--jr-active': activeColor,
    '--jr-text': textColor,
    '--jr-active-text': activeTextColor,
    '--jr-gap': `${gap}px`,
    '--jr-radius': `${radius}px`,
    '--jr-h': `${h}px`,
    '--jr-font': `${font}px`,
    '--jr-px': `${px}px`
  } as CSSProperties;

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={ariaLabelledBy ? undefined : ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-required={required || undefined}
      data-layout={layout}
      data-disabled={disabled ? '' : undefined}
      className={`jelly-radio${className ? ` ${className}` : ''}`}
      style={rootStyle}
    >
      {list.map((it, i) => (
        <Chip
          key={it.value}
          mv={mvFor(i)}
          ref={el => {
            chipRefs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={i === at}
          tabIndex={i === tabStop ? 0 : -1}
          disabled={disabled || !!it.disabled}
          className="jelly-radio__chip"
          data-on={i === at ? 'true' : 'false'}
          onClick={e => commit(i, e.detail === 0)}
          onKeyDown={e => onKeyDown(e, i)}
        >
          <span className="jelly-radio__skin">
            {it.icon ? <span className="jelly-radio__icon">{it.icon}</span> : null}
            <span className="jelly-radio__label">{it.label}</span>
          </span>
        </Chip>
      ))}
    </div>
  );
}
