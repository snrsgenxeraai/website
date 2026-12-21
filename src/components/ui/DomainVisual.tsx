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

interface TechLogo {
  src: string;
  alt: string;
  surface: "light" | "dark";
}

interface DomainMeta {
  accentHex: string;
  accentSoft: string;
  bgFrom: string;
  bgTo: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  logos: readonly TechLogo[];
}

export const DOMAIN_META: Record<DomainThemeKey, DomainMeta> = {
  "generative-ai": {
    accentHex: "#22d3ee",
    accentSoft: "rgba(34,211,238,0.16)",
    bgFrom: "rgba(34,211,238,0.14)",
    bgTo: "rgba(124,58,237,0.18)",
    Icon: Sparkles,
    logos: [
      { src: "/logos/pytorch.svg", alt: "PyTorch logo", surface: "light" },
      { src: "/logos/tensorflow.svg", alt: "TensorFlow logo", surface: "light" },
      { src: "/logos/python.svg", alt: "Python logo", surface: "light" },
    ],
  },
  devops: {
    accentHex: "#38bdf8",
    accentSoft: "rgba(56,189,248,0.16)",
    bgFrom: "rgba(14,165,233,0.15)",
    bgTo: "rgba(16,185,129,0.14)",
    Icon: GitBranch,
    logos: [
      { src: "/logos/docker.svg", alt: "Docker logo", surface: "light" },
      { src: "/logos/kubernetes.svg", alt: "Kubernetes logo", surface: "light" },
      {
        src: "/logos/githubactions.svg",
        alt: "GitHub Actions logo",
        surface: "light",
      },
      { src: "/logos/terraform.svg", alt: "Terraform logo", surface: "light" },
    ],
  },
  "java-full-stack": {
    accentHex: "#f59e0b",
    accentSoft: "rgba(245,158,11,0.16)",
    bgFrom: "rgba(245,158,11,0.15)",
    bgTo: "rgba(234,88,12,0.12)",
    Icon: Code2,
    logos: [
      { src: "/logos/java.svg", alt: "Java logo", surface: "light" },
      { src: "/logos/spring.svg", alt: "Spring logo", surface: "light" },
      { src: "/logos/react.svg", alt: "React logo", surface: "dark" },
    ],
  },
  "python-full-stack": {
    accentHex: "#3b82f6",
    accentSoft: "rgba(59,130,246,0.16)",
    bgFrom: "rgba(59,130,246,0.16)",
    bgTo: "rgba(234,179,8,0.13)",
    Icon: Terminal,
    logos: [
      { src: "/logos/python.svg", alt: "Python logo", surface: "light" },
      { src: "/logos/django.svg", alt: "Django logo", surface: "light" },
      { src: "/logos/fastapi.svg", alt: "FastAPI logo", surface: "light" },
    ],
  },
  "embedded-systems": {
    accentHex: "#10b981",
    accentSoft: "rgba(16,185,129,0.16)",
    bgFrom: "rgba(16,185,129,0.15)",
    bgTo: "rgba(6,182,212,0.14)",
    Icon: Cpu,
    logos: [
      { src: "/logos/arduino.svg", alt: "Arduino logo", surface: "light" },
      { src: "/logos/embeddedc.svg", alt: "Embedded C logo", surface: "dark" },
    ],
  },
  vlsi: {
    accentHex: "#a78bfa",
    accentSoft: "rgba(167,139,250,0.18)",
    bgFrom: "rgba(139,92,246,0.18)",
    bgTo: "rgba(56,189,248,0.12)",
    Icon: Microchip,
    logos: [],
  },
  "cloud-azure": {
    accentHex: "#0ea5e9",
    accentSoft: "rgba(14,165,233,0.16)",
    bgFrom: "rgba(14,165,233,0.18)",
    bgTo: "rgba(37,99,235,0.14)",
    Icon: Cloud,
    logos: [
      { src: "/logos/azure.svg", alt: "Microsoft Azure logo", surface: "light" },
    ],
  },
  cybersecurity: {
    accentHex: "#2dd4bf",
    accentSoft: "rgba(45,212,191,0.16)",
    bgFrom: "rgba(20,184,166,0.16)",
    bgTo: "rgba(15,23,42,0.22)",
    Icon: Shield,
    logos: [
      { src: "/logos/kalilinux.svg", alt: "Kali Linux logo", surface: "light" },
    ],
  },
  "data-science": {
    accentHex: "#818cf8",
    accentSoft: "rgba(129,140,248,0.16)",
    bgFrom: "rgba(99,102,241,0.16)",
    bgTo: "rgba(34,211,238,0.13)",
    Icon: BarChart3,
    logos: [
      { src: "/logos/python.svg", alt: "Python logo", surface: "light" },
      { src: "/logos/jupyter.svg", alt: "Jupyter logo", surface: "light" },
      { src: "/logos/pandas.svg", alt: "Pandas logo", surface: "light" },
    ],
  },
  salesforce: {
    accentHex: "#38bdf8",
    accentSoft: "rgba(56,189,248,0.15)",
    bgFrom: "rgba(2,132,199,0.17)",
    bgTo: "rgba(56,189,248,0.12)",
    Icon: Briefcase,
    logos: [
      {
        src: "/logos/salesforce.svg",
        alt: "Salesforce logo",
        surface: "light",
      },
    ],
  },
  "full-stack-web": {
    accentHex: "#60a5fa",
    accentSoft: "rgba(96,165,250,0.16)",
    bgFrom: "rgba(37,99,235,0.16)",
    bgTo: "rgba(34,211,238,0.13)",
    Icon: Globe,
    logos: [
      { src: "/logos/react.svg", alt: "React logo", surface: "dark" },
      { src: "/logos/nodejs.svg", alt: "Node.js logo", surface: "light" },
      {
        src: "/logos/typescript.svg",
        alt: "TypeScript logo",
        surface: "light",
      },
    ],
  },
  iot: {
    accentHex: "#34d399",
    accentSoft: "rgba(52,211,153,0.16)",
    bgFrom: "rgba(16,185,129,0.15)",
    bgTo: "rgba(59,130,246,0.14)",
    Icon: Wifi,
    logos: [
      { src: "/logos/arduino.svg", alt: "Arduino logo", surface: "light" },
      {
        src: "/logos/raspberrypi.svg",
        alt: "Raspberry Pi logo",
        surface: "light",
      },
    ],
  },
  "c-systems": {
    accentHex: "#94a3b8",
    accentSoft: "rgba(148,163,184,0.18)",
    bgFrom: "rgba(71,85,105,0.20)",
    bgTo: "rgba(37,99,235,0.14)",
    Icon: Terminal,
    logos: [{ src: "/logos/c.svg", alt: "C programming language logo", surface: "dark" }],
  },
};

function DomainBackgroundSvg({
  themeKey,
  color,
}: {
  themeKey: DomainThemeKey;
  color: string;
}) {
  switch (themeKey) {
    case "generative-ai":
      return (
        <svg viewBox="0 0 320 128" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.38" strokeWidth="1.2" fill="none">
            <line x1="150" y1="30" x2="215" y2="20" />
            <line x1="150" y1="30" x2="215" y2="64" />
            <line x1="150" y1="96" x2="215" y2="64" />
            <line x1="150" y1="96" x2="215" y2="106" />
            <line x1="215" y1="20" x2="285" y2="50" />
            <line x1="215" y1="64" x2="285" y2="50" />
            <line x1="215" y1="64" x2="285" y2="90" />
            <line x1="215" y1="106" x2="285" y2="90" />
            <circle
              cx="285"
              cy="50"
              r="22"
              strokeOpacity="0.18"
              strokeDasharray="3 4"
            />
          </g>
          <g fill={color} fillOpacity="0.8">
            <circle cx="150" cy="30" r="3.5" />
            <circle cx="150" cy="96" r="3.5" />
            <circle cx="215" cy="20" r="3" />
            <circle cx="215" cy="64" r="4.5" />
            <circle cx="215" cy="106" r="3" />
            <circle cx="285" cy="50" r="5" />
            <circle cx="285" cy="90" r="3.5" />
          </g>
        </svg>
      );
    case "devops":
      return (
        <svg viewBox="0 0 320 128" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.34" strokeWidth="1.4" fill="none">
            <rect x="166" y="48" width="40" height="28" rx="5" />
            <rect x="224" y="48" width="40" height="28" rx="5" />
            <rect x="278" y="48" width="28" height="28" rx="5" />
            <path d="M206 62 H224 M264 62 H278" strokeDasharray="3 3" />
            <path d="M244 48 C244 22, 186 22, 186 48" strokeOpacity="0.24" />
            <path d="M244 76 C244 104, 292 104, 292 76" strokeOpacity="0.24" />
          </g>
          <g fill={color} fillOpacity="0.7">
            <circle cx="186" cy="62" r="3" />
            <circle cx="244" cy="62" r="3" />
          </g>
        </svg>
      );
    case "vlsi":
      return (
        <svg viewBox="0 0 320 128" className="h-full w-full" aria-hidden="true">
          {/* Semiconductor IC package & silicon die */}
          <g stroke={color} strokeOpacity="0.52" strokeWidth="1.3" fill="none">
            <rect
              x="148"
              y="22"
              width="86"
              height="84"
              rx="8"
              fill={color}
              fillOpacity="0.1"
            />
            <rect
              x="166"
              y="38"
              width="50"
              height="52"
              rx="4"
              strokeOpacity="0.85"
              fill={color}
              fillOpacity="0.18"
            />
            <line x1="178" y1="38" x2="178" y2="90" strokeOpacity="0.35" />
            <line x1="191" y1="38" x2="191" y2="90" strokeOpacity="0.35" />
            <line x1="204" y1="38" x2="204" y2="90" strokeOpacity="0.35" />
            <line x1="166" y1="52" x2="216" y2="52" strokeOpacity="0.35" />
            <line x1="166" y1="64" x2="216" y2="64" strokeOpacity="0.35" />
            <line x1="166" y1="76" x2="216" y2="76" strokeOpacity="0.35" />
            {[34, 48, 64, 80, 94].map((y) => (
              <React.Fragment key={y}>
                <line x1="120" y1={y} x2="148" y2={y} strokeWidth="2" />
                <line x1="234" y1={y} x2="262" y2={y} strokeWidth="2" />
              </React.Fragment>
            ))}
            {[164, 178, 191, 204, 218].map((x) => (
              <React.Fragment key={x}>
                <line x1={x} y1="6" x2={x} y2="22" strokeWidth="2" />
                <line x1={x} y1="106" x2={x} y2="122" strokeWidth="2" />
              </React.Fragment>
            ))}
          </g>
          {/* Pin 1 marker */}
          <circle cx="158" cy="31" r="2.5" fill={color} />
          <text
            x="191"
            y="68"
            textAnchor="middle"
            fontSize="9"
            fontFamily="monospace"
            fill={color}
            fillOpacity="0.95"
            fontWeight="700"
          >
            RTL·IC
          </text>
        </svg>
      );
    case "embedded-systems":
    case "iot":
      return (
        <svg viewBox="0 0 320 128" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.38" strokeWidth="1.4" fill="none">
            <path d="M148 32 H200 L220 52 H256" />
            <path d="M148 96 H192 L212 76 H256" />
            <path d="M276 52 H296 L310 38" />
            <path d="M276 76 H296 L310 90" />
            <rect x="256" y="42" width="28" height="44" rx="4" />
            <circle cx="148" cy="32" r="3" />
            <circle cx="148" cy="96" r="3" />
            <path d="M258 32 Q270 18 282 32" strokeOpacity="0.45" />
            <path d="M250 24 Q270 6 290 24" strokeOpacity="0.28" />
          </g>
          <rect
            x="263"
            y="53"
            width="14"
            height="22"
            rx="2"
            fill={color}
            fillOpacity="0.35"
          />
        </svg>
      );
    case "cybersecurity":
      return (
        <svg viewBox="0 0 320 128" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.42" strokeWidth="1.4" fill="none">
            <path d="M236 16 L278 30 V58 C278 82 258 98 236 108 C214 98 194 82 194 58 V30 Z" />
            <path
              d="M236 30 L264 40 V58 C264 74 251 85 236 93 C221 85 208 74 208 58 V40 Z"
              strokeOpacity="0.26"
            />
            <line
              x1="120"
              y1="62"
              x2="194"
              y2="62"
              strokeDasharray="3 5"
              strokeOpacity="0.28"
            />
            <rect x="225" y="56" width="22" height="17" rx="3" />
            <path d="M230 56 V49 A6 6 0 0 1 242 49 V56" />
          </g>
          <circle cx="236" cy="64" r="2.5" fill={color} />
        </svg>
      );
    case "cloud-azure":
    case "salesforce":
      return (
        <svg viewBox="0 0 320 128" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.38" strokeWidth="1.3" fill="none">
            <path d="M180 76 H276 A18 18 0 0 0 276 42 A24 24 0 0 0 230 34 A20 20 0 0 0 188 46 A14 14 0 0 0 180 76 Z" />
            <line x1="196" y1="76" x2="176" y2="106" strokeDasharray="3 4" />
            <line x1="228" y1="76" x2="228" y2="106" strokeDasharray="3 4" />
            <line x1="260" y1="76" x2="280" y2="106" strokeDasharray="3 4" />
          </g>
          <g fill={color} fillOpacity="0.75">
            <circle cx="176" cy="106" r="3" />
            <circle cx="228" cy="106" r="3" />
            <circle cx="280" cy="106" r="3" />
          </g>
        </svg>
      );
    case "data-science":
      return (
        <svg viewBox="0 0 320 128" className="h-full w-full" aria-hidden="true">
          <g fill={color} fillOpacity="0.24">
            <rect x="172" y="76" width="14" height="34" rx="2.5" />
            <rect x="196" y="58" width="14" height="52" rx="2.5" />
            <rect x="220" y="68" width="14" height="42" rx="2.5" />
            <rect x="244" y="42" width="14" height="68" rx="2.5" />
            <rect x="268" y="52" width="14" height="58" rx="2.5" />
            <rect x="292" y="30" width="14" height="80" rx="2.5" />
          </g>
          <polyline
            points="179,68 203,48 227,58 251,32 275,44 299,22"
            fill="none"
            stroke={color}
            strokeOpacity="0.8"
            strokeWidth="1.8"
          />
          <circle cx="299" cy="22" r="3.5" fill={color} />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 128" className="h-full w-full" aria-hidden="true">
          <g stroke={color} strokeOpacity="0.32" strokeWidth="1.2" fill="none">
            <rect x="178" y="28" width="118" height="72" rx="7" />
            <line x1="178" y1="43" x2="296" y2="43" strokeOpacity="0.26" />
            <line x1="194" y1="58" x2="246" y2="58" />
            <line x1="194" y1="71" x2="274" y2="71" strokeOpacity="0.55" />
            <line x1="194" y1="84" x2="232" y2="84" strokeOpacity="0.4" />
          </g>
        </svg>
      );
  }
}

export function DomainVisual({
  themeKey,
  tag,
  metaRight,
  size = "card",
  className,
}: {
  themeKey: DomainThemeKey;
  tag: string;
  metaRight?: string;
  size?: "card" | "modal";
  className?: string;
}) {
  const meta = DOMAIN_META[themeKey];
  const Icon = meta.Icon;
  const tileSize = size === "modal" ? "h-12 w-12 p-2" : "h-10 w-10 p-1.5";
  const imgSize = size === "modal" ? 32 : 28;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden border-b border-[var(--border-subtle)]",
        size === "modal" ? "h-36" : "h-32",
        className
      )}
      style={{
        backgroundImage: `linear-gradient(135deg, ${meta.bgFrom} 0%, ${meta.bgTo} 100%)`,
      }}
    >
      <div className="absolute inset-0 opacity-90">
        <DomainBackgroundSvg themeKey={themeKey} color={meta.accentHex} />
      </div>

      <div className="relative z-10 flex h-full flex-col justify-between p-4">
        <div className="flex items-start justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-glass-strong)] px-2.5 py-1 font-mono text-[11px] font-medium backdrop-blur-sm"
            style={{ color: meta.accentHex }}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden={true} />
            {tag}
          </span>

          {metaRight && (
            <span className="shrink-0 rounded-full bg-[var(--bg-glass-strong)] px-2.5 py-1 text-[11px] font-medium text-ink-secondary backdrop-blur-sm">
              {metaRight}
            </span>
          )}
        </div>

        {/* Official Technology Logo Row */}
        {meta.logos.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {meta.logos.map((logo) => (
              <div
                key={logo.src}
                title={logo.alt.replace(" logo", "")}
                className={cn(
                  "flex items-center justify-center rounded-xl shadow-sm ring-1 backdrop-blur-sm",
                  tileSize,
                  logo.surface === "dark"
                    ? "bg-[#0f172a] ring-white/15"
                    : "bg-white/95 ring-black/10"
                )}
              >
                <img
                  src={logo.src}
                  alt={logo.alt}
                  width={imgSize}
                  height={imgSize}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-glass-strong)] px-2.5 py-1 font-mono text-[11px] font-medium text-ink-primary backdrop-blur-sm">
              Silicon · Verilog HDL · FPGA
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
