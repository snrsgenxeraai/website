'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Check,
  FileText,
  Pencil,
  RefreshCw,
  Search,
  Terminal
} from 'lucide-react';

import './CallChip.css';

const SHAKE = [0, -1, 1, -0.66, 0.66, -0.33, 0];
const ICONS = {
  terminal: Terminal,
  file: FileText,
  search: Search,
  edit: Pencil
} as const;
const WORDS = {
  running: 'running',
  done: 'done',
  error: 'failed',
  idle: 'queued'
} as const;

export type CallChipStatus = 'idle' | 'running' | 'done' | 'error';
export type CallChipIcon = keyof typeof ICONS | ReactNode;

export interface CallChipProps {
  icon?: CallChipIcon;
  name?: string;
  argument?: string;
  status?: CallChipStatus;
  expectedMs?: number;
  size?: number;
  radius?: number;
  color?: string;
  surfaceColor?: string;
  progressColor?: string;
  progressOpacity?: number;
  doneColor?: string;
  errorColor?: string;
  washOpacity?: number;
  shake?: number;
  showTimer?: boolean;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
  style?: CSSProperties;
}

const fmt = (ms: number) => (ms < 10000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const glyphOf = (s: CallChipStatus) => (s === 'done' ? 'check' : s === 'error' ? 'retry' : 'tool');

export default function CallChip({
  icon = 'terminal',
  name = 'bash',
  argument = 'npm test',
  status = 'running',
  expectedMs = 2500,
  size = 34,
  radius = 10,
  color = 'var(--text-primary)',
  surfaceColor = 'var(--bg-surface-2)',
  progressColor = 'var(--accent-cyan)',
  progressOpacity = 0.14,
  doneColor = 'var(--status-success)',
  errorColor = 'var(--status-error)',
  washOpacity = 0.14,
  shake = 6,
  showTimer = false,
  onRetry,
  retryLabel,
  className = '',
  style
}: CallChipProps) {
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const timerRef = useRef<HTMLSpanElement | null>(null);
  const hasApplied = useRef(false);
  const clock = useRef({ ms: 0 });
  const shakeAnim = useRef<Animation | null>(null);
  const [mounted, setMounted] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [announce, setAnnounce] = useState('');
  const roll = useRef<{ cur: string; prev: string | null }>({
    cur: glyphOf(status),
    prev: null
  });
  if (glyphOf(status) !== roll.current.cur) {
    roll.current = { cur: glyphOf(status), prev: roll.current.cur };
  }

  useEffect(() => {
    setMounted(true);
    return () => {
      shakeAnim.current?.cancel();
    };
  }, []);

  useLayoutEffect(() => {
    if (!mounted) return;
    const animate = hasApplied.current || status === 'running';
    hasApplied.current = true;

    if (status === 'running') {
      shakeAnim.current?.cancel();
      return;
    }

    if (status === 'error' && animate && shake > 0 && !reduceMotion() && rootRef.current) {
      shakeAnim.current = rootRef.current.animate(
        SHAKE.map(k => ({
          transform: `translateX(${k * shake}px)`,
          easing: 'cubic-bezier(0.77, 0, 0.175, 1)'
        })),
        { duration: 450, composite: 'add' }
      );
    }
  }, [mounted, status, shake]);

  useEffect(() => {
    if (!mounted || !showTimer) return;
    const write = (ms: number) => {
      clock.current.ms = ms;
      if (timerRef.current) timerRef.current.textContent = fmt(ms);
    };
    if (status !== 'running') {
      if ((status === 'idle' || !clock.current.ms) && timerRef.current) {
        timerRef.current.textContent = '—';
      }
      return undefined;
    }
    const startedAt = performance.now();
    write(0);
    const id = setInterval(() => write(performance.now() - startedAt), reduceMotion() ? 200 : 50);
    return () => {
      clearInterval(id);
      write(performance.now() - startedAt);
    };
  }, [mounted, status, showTimer]);

  useEffect(() => {
    const ms = showTimer && clock.current.ms ? Math.round(clock.current.ms) : 0;
    const when = status === 'done' && ms ? ` in ${ms} ms` : status === 'error' && ms ? ` after ${ms} ms` : '';
    setAnnounce(`${name} ${argument}, ${WORDS[status] ?? status}${when}`);
  }, [name, argument, status, showTimer]);

  const font = Math.max(11, Math.round(size * 0.38));
  const glyphState = (g: string) => (g === roll.current.cur ? 'in' : g === roll.current.prev ? 'out' : undefined);
  const ToolIcon = typeof icon === 'string' && icon in ICONS ? ICONS[icon as keyof typeof ICONS] : null;
  const iconSize = font + 2;

  const rootStyle = {
    '--cc-size': `${size}px`,
    '--cc-font': `${font}px`,
    '--cc-pad': `${Math.round(size * 0.35)}px`,
    '--cc-gap': `${Math.round(font * 0.55)}px`,
    '--cc-radius': `${radius}px`,
    '--cc-color': color,
    '--cc-surface': surfaceColor,
    '--cc-progress': progressColor,
    '--cc-progress-pct': `${progressOpacity * 100}%`,
    '--cc-done': doneColor,
    '--cc-error': errorColor,
    '--cc-wash-pct': `${washOpacity * 100}%`,
    '--cc-expected': `${expectedMs}ms`,
    ...style
  } as CSSProperties;

  return (
    <span
      ref={rootRef}
      role="status"
      aria-busy={status === 'running' || undefined}
      data-status={status}
      data-mounted={mounted ? '' : undefined}
      data-pressed={pressed ? '' : undefined}
      className={`call-chip${className ? ` ${className}` : ''}`}
      style={rootStyle}
    >
      <span ref={fillRef} className="call-chip__fill" aria-hidden="true" />
      <span className="call-chip__slot" aria-hidden="true">
        <span className="call-chip__glyph" data-state={glyphState('tool')}>
          {ToolIcon ? <ToolIcon size={iconSize} strokeWidth={1.9} /> : icon}
        </span>
        <span className="call-chip__glyph" data-state={glyphState('check')}>
          <Check size={iconSize} strokeWidth={2.2} />
        </span>
        <span className="call-chip__glyph" data-state={glyphState('retry')}>
          <RefreshCw size={iconSize} strokeWidth={2} />
        </span>
      </span>
      <span className="call-chip__name" aria-hidden="true">
        {name}
      </span>
      <span className="call-chip__arg" aria-hidden="true">
        {argument}
      </span>
      <span hidden={!showTimer} ref={timerRef} className="call-chip__timer" aria-hidden="true">
        0 ms
      </span>
      {status === 'error' && onRetry ? (
        <button
          type="button"
          className="call-chip__retry"
          aria-label={retryLabel || `Retry ${name} ${argument}`}
          onClick={() => onRetry()}
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setPressed(true);
          }}
          onPointerUp={() => setPressed(false)}
          onPointerCancel={() => setPressed(false)}
        />
      ) : null}
      <span className="call-chip__sr">{announce}</span>
    </span>
  );
}
