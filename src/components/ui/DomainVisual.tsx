import React from "react";
import {
  BarChart3,
  Briefcase,
  Cloud,
  Code2,
  Cpu,
  GitBranch,
  Globe,
  Microchip,
  Shield,
  Sparkles,
  Terminal,
  Wifi,
} from "lucide-react";
import type { DomainThemeKey } from "@/lib/constants/programs";
import { cn } from "@/lib/utils";

interface DomainMeta {
  accentHex: string;
  accentSoft: string;
  bgFrom: string;
  bgTo: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

export const DOMAIN_META: Record<DomainThemeKey, DomainMeta> = {
  "generative-ai": {
    accentHex: "#22d3ee",
    accentSoft: "rgba(34,211,238,0.16)",
    bgFrom: "rgba(34,211,238,0.14)",
    bgTo: "rgba(124,58,237,0.16)",
    Icon: Sparkles,
  },
  devops: {
    accentHex: "#38bdf8",
    accentSoft: "rgba(56,189,248,0.16)",
    bgFrom: "rgba(14,165,233,0.14)",
    bgTo: "rgba(16,185,129,0.14)",
    Icon: GitBranch,
  },
  "java-full-stack": {
    accentHex: "#f59e0b",
    accentSoft: "rgba(245,158,11,0.16)",
    bgFrom: "rgba(245,158,11,0.14)",
    bgTo: "rgba(234,88,12,0.12)",
    Icon: Code2,
  },
  "python-full-stack": {
    accentHex: "#3b82f6",
    accentSoft: "rgba(59,130,246,0.16)",
    bgFrom: "rgba(59,130,246,0.15)",
    bgTo: "rgba(234,179,8,0.12)",
    Icon: Terminal,
  },
  "embedded-systems": {
    accentHex: "#10b981",
    accentSoft: "rgba(16,185,129,0.16)",
    bgFrom: "rgba(16,185,129,0.14)",
    bgTo: "rgba(6,182,212,0.14)",
    Icon: Cpu,
  },
  vlsi: {
    accentHex: "#a78bfa",
    accentSoft: "rgba(167,139,250,0.18)",
    bgFrom: "rgba(139,92,246,0.16)",
    bgTo: "rgba(56,189,248,0.12)",
    Icon: Microchip,
  },
  "cloud-azure": {
    accentHex: "#0ea5e9",
    accentSoft: "rgba(14,165,233,0.16)",
    bgFrom: "rgba(14,165,233,0.18)",
    bgTo: "rgba(37,99,235,0.14)",
    Icon: Cloud,
  },
  cybersecurity: {
    accentHex: "#2dd4bf",
    accentSoft: "rgba(45,212,191,0.16)",
    bgFrom: "rgba(20,184,166,0.16)",
    bgTo: "rgba(244,63,94,0.11)",
    Icon: Shield,
  },
  "data-science": {
    accentHex: "#818cf8",
    accentSoft: "rgba(129,140,248,0.16)",
    bgFrom: "rgba(99,102,241,0.16)",
    bgTo: "rgba(34,211,238,0.13)",
    Icon: BarChart3,
  },
  salesforce: {
    accentHex: "#38bdf8",
    accentSoft: "rgba(56,189,248,0.15)",
    bgFrom: "rgba(2,132,199,0.16)",
    bgTo: "rgba(56,189,248,0.12)",
    Icon: Briefcase,
  },
  "full-stack-web": {
    accentHex: "#60a5fa",
    accentSoft: "rgba(96,165,250,0.16)",
    bgFrom: "rgba(37,99,235,0.15)",
    bgTo: "rgba(34,211,238,0.13)",
    Icon: Globe,
  },
  iot: {
    accentHex: "#34d399",
    accentSoft: "rgba(52,211,153,0.16)",
    bgFrom: "rgba(16,185,129,0.14)",
    bgTo: "rgba(59,130,246,0.14)",
    Icon: Wifi,
  },
  "c-systems": {
    accentHex: "#94a3b8",
    accentSoft: "rgba(148,163,184,0.18)",
    bgFrom: "rgba(71,85,105,0.18)",
    bgTo: "rgba(37,99,235,0.13)",
    Icon: Terminal,
  },
};

function DomainArtworkSvg({ themeKey, color }: { themeKey: DomainThemeKey; color: string }) {
  switch (themeKey) {
    case "generative-ai":
      return (
        <svg viewBox="0 0 320 110" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.45" strokeWidth="1.2" fill="none">
            <line x1="40" y1="30" x2="120" y2="20" />
            <line x1="40" y1="30" x2="120" y2="55" />
            <line x1="40" y1="80" x2="120" y2="55" />
            <line x1="40" y1="80" x2="120" y2="90" />
            <line x1="120" y1="20" x2="210" y2="45" />
            <line x1="120" y1="55" x2="210" y2="45" />
            <line x1="120" y1="55" x2="210" y2="80" />
            <line x1="120" y1="90" x2="210" y2="80" />
            <line x1="210" y1="45" x2="285" y2="55" />
            <line x1="210" y1="80" x2="285" y2="55" />
            <circle cx="210" cy="45" r="24" strokeOpacity="0.2" strokeDasharray="3 4" />
          </g>
          <g fill={color}>
            <circle cx="40" cy="30" r="4" />
            <circle cx="40" cy="80" r="4" />
            <circle cx="120" cy="20" r="3.5" />
            <circle cx="120" cy="55" r="5" />
            <circle cx="120" cy="90" r="3.5" />
            <circle cx="210" cy="45" r="5.5" />
            <circle cx="210" cy="80" r="4" />
            <circle cx="285" cy="55" r="6" />
          </g>
        </svg>
      );
    case "devops":
      return (
        <svg viewBox="0 0 320 110" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.45" strokeWidth="1.6" fill="none">
            <rect x="28" y="38" width="52" height="34" rx="6" />
            <rect x="134" y="38" width="52" height="34" rx="6" />
            <rect x="240" y="38" width="52" height="34" rx="6" />
            <path d="M80 55 H134 M186 55 H240" strokeDasharray="4 4" />
            <path d="M160 38 C160 12, 54 12, 54 38" strokeOpacity="0.28" />
            <path d="M160 72 C160 98, 266 98, 266 72" strokeOpacity="0.28" />
          </g>
          <g fill={color} fillOpacity="0.8">
            <circle cx="54" cy="55" r="4" />
            <circle cx="160" cy="55" r="4" />
            <circle cx="266" cy="55" r="4" />
          </g>
        </svg>
      );
    case "vlsi":
      return (
        <svg viewBox="0 0 320 110" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.42" strokeWidth="1.2" fill="none">
            <rect x="115" y="18" width="90" height="74" rx="6" />
            <rect x="133" y="34" width="54" height="42" rx="3" strokeOpacity="0.7" />
            <line x1="145" y1="34" x2="145" y2="76" strokeOpacity="0.25" />
            <line x1="160" y1="34" x2="160" y2="76" strokeOpacity="0.25" />
            <line x1="175" y1="34" x2="175" y2="76" strokeOpacity="0.25" />
            <line x1="133" y1="48" x2="187" y2="48" strokeOpacity="0.25" />
            <line x1="133" y1="62" x2="187" y2="62" strokeOpacity="0.25" />
            {[28, 42, 55, 68, 82].map((y) => (
              <React.Fragment key={y}>
                <line x1="72" y1={y} x2="115" y2={y} />
                <line x1="205" y1={y} x2="248" y2={y} />
              </React.Fragment>
            ))}
          </g>
        </svg>
      );
    case "embedded-systems":
    case "iot":
      return (
        <svg viewBox="0 0 320 110" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.45" strokeWidth="1.4" fill="none">
            <path d="M24 28 H86 L108 50 H140" />
            <path d="M24 82 H74 L96 60 H140" />
            <path d="M180 50 H226 L246 30 H294" />
            <path d="M180 60 H218 L242 84 H294" />
            <rect x="140" y="34" width="40" height="42" rx="4" />
            <circle cx="24" cy="28" r="3" />
            <circle cx="24" cy="82" r="3" />
            <circle cx="294" cy="30" r="3" />
            <circle cx="294" cy="84" r="3" />
            <path d="M148 22 Q160 10 172 22" strokeOpacity="0.5" />
          </g>
          <rect x="150" y="45" width="20" height="20" rx="2" fill={color} fillOpacity="0.35" />
        </svg>
      );
    case "cybersecurity":
      return (
        <svg viewBox="0 0 320 110" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.45" strokeWidth="1.4" fill="none">
            <path d="M160 14 L204 28 V54 C204 76 184 90 160 98 C136 90 116 76 116 54 V28 Z" />
            <path d="M160 28 L188 37 V54 C188 69 175 79 160 85 C145 79 132 69 132 54 V37 Z" strokeOpacity="0.28" />
            <line x1="20" y1="55" x2="116" y2="55" strokeDasharray="3 5" strokeOpacity="0.3" />
            <line x1="204" y1="55" x2="300" y2="55" strokeDasharray="3 5" strokeOpacity="0.3" />
            <circle cx="160" cy="54" r="8" />
          </g>
          <circle cx="160" cy="54" r="3" fill={color} />
        </svg>
      );
    case "cloud-azure":
    case "salesforce":
      return (
        <svg viewBox="0 0 320 110" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.45" strokeWidth="1.4" fill="none">
            <path d="M108 66 H212 A20 20 0 0 0 212 28 A26 26 0 0 0 162 20 A22 22 0 0 0 116 34 A16 16 0 0 0 108 66 Z" />
            <line x1="128" y1="66" x2="96" y2="94" strokeDasharray="3 4" />
            <line x1="160" y1="66" x2="160" y2="94" strokeDasharray="3 4" />
            <line x1="192" y1="66" x2="224" y2="94" strokeDasharray="3 4" />
          </g>
          <g fill={color}>
            <circle cx="96" cy="94" r="3.5" />
            <circle cx="160" cy="94" r="3.5" />
            <circle cx="224" cy="94" r="3.5" />
          </g>
        </svg>
      );
    case "data-science":
      return (
        <svg viewBox="0 0 320 110" className="h-full w-full" aria-hidden="true">
          <g fill={color} fillOpacity="0.28">
            <rect x="44" y="68" width="18" height="28" rx="3" />
            <rect x="76" y="50" width="18" height="46" rx="3" />
            <rect x="108" y="60" width="18" height="36" rx="3" />
            <rect x="140" y="34" width="18" height="62" rx="3" />
            <rect x="172" y="46" width="18" height="50" rx="3" />
            <rect x="204" y="26" width="18" height="70" rx="3" />
            <rect x="236" y="38" width="18" height="58" rx="3" />
          </g>
          <polyline
            points="53,60 85,42 117,52 149,26 181,38 213,18 245,30"
            fill="none"
            stroke={color}
            strokeWidth="1.8"
          />
          <circle cx="213" cy="18" r="4" fill={color} />
        </svg>
      );
    default:
      // Java Full Stack, Python Full Stack, Full Stack Web, C Systems — architectural layers & code nodes
      return (
        <svg viewBox="0 0 320 110" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.42" strokeWidth="1.3" fill="none">
            <rect x="34" y="22" width="108" height="66" rx="7" />
            <line x1="34" y1="36" x2="142" y2="36" strokeOpacity="0.3" />
            <line x1="48" y1="50" x2="96" y2="50" />
            <line x1="48" y1="62" x2="122" y2="62" strokeOpacity="0.6" />
            <line x1="48" y1="74" x2="84" y2="74" strokeOpacity="0.4" />
            <path d="M142 55 H192" strokeDasharray="4 4" />
            <rect x="192" y="22" width="94" height="19" rx="4" />
            <rect x="192" y="46" width="94" height="19" rx="4" />
            <rect x="192" y="70" width="94" height="19" rx="4" />
          </g>
          <circle cx="167" cy="55" r="3.5" fill={color} />
        </svg>
      );
  }
}

export function DomainVisual({
  themeKey,
  tag,
  metaRight,
  className,
}: {
  themeKey: DomainThemeKey;
  tag: string;
  metaRight?: string;
  className?: string;
}) {
  const meta = DOMAIN_META[themeKey];
  const Icon = meta.Icon;

  return (
    <div
      className={cn(
        "relative h-28 w-full overflow-hidden border-b border-[var(--border-subtle)]",
        className
      )}
      style={{
        backgroundImage: `linear-gradient(135deg, ${meta.bgFrom} 0%, ${meta.bgTo} 100%)`,
      }}
    >
      <div className="absolute inset-0 opacity-85">
        <DomainArtworkSvg themeKey={themeKey} color={meta.accentHex} />
      </div>

      <div className="relative z-10 flex h-full items-start justify-between p-4">
        <span
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-glass-strong)] px-2.5 py-1 font-mono text-[11px] font-medium backdrop-blur-sm"
          style={{ color: meta.accentHex }}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden={true} />
          {tag}
        </span>

        {metaRight && (
          <span className="rounded-full bg-[var(--bg-glass-strong)] px-2.5 py-1 text-[11px] font-medium text-ink-secondary backdrop-blur-sm">
            {metaRight}
          </span>
        )}
      </div>
    </div>
  );
}
