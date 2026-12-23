import React from 'react';
import {
  Activity,
  BarChart3,
  Brain,
  Briefcase,
  Calendar,
  Cloud,
  Code2,
  Crown,
  FileText,
  FolderOpen,
  Globe,
  Handshake,
  Image,
  Kanban,
  Mail,
  Megaphone,
  MessageSquare,
  Orbit,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  StickyNote,
  Store,
  TrendingUp,
  Users,
  Video,
  Wallet,
  Workflow,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  Activity,
  BarChart3,
  Brain,
  Briefcase,
  Calendar,
  Cloud,
  Code2,
  Crown,
  FileText,
  FolderOpen,
  Globe,
  Handshake,
  Image,
  Kanban,
  Mail,
  Megaphone,
  MessageSquare,
  Orbit,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  StickyNote,
  Store,
  TrendingUp,
  Users,
  Video,
  Wallet,
  Workflow,
};

interface AppIcon3DProps {
  iconName: string;
  accentFrom: string;
  accentTo: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AppIcon3DProps['size']>, { box: string; icon: string; radius: string }> = {
  xs: { box: 'w-6 h-6', icon: 'w-3.5 h-3.5', radius: 'rounded-[7px]' },
  sm: { box: 'w-8 h-8', icon: 'w-4 h-4', radius: 'rounded-[9px]' },
  md: { box: 'w-11 h-11', icon: 'w-5 h-5', radius: 'rounded-[13px]' },
  lg: { box: 'w-14 h-14', icon: 'w-6 h-6', radius: 'rounded-[16px]' },
};

export const AppIcon3D: React.FC<AppIcon3DProps> = ({
  iconName,
  accentFrom,
  accentTo,
  size = 'md',
  className = '',
}) => {
  const Icon = ICON_MAP[iconName] ?? Orbit;
  const dims = SIZE_CLASSES[size];

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden ${dims.box} ${dims.radius} ${className}`}
      style={{
        background: `linear-gradient(145deg, ${accentFrom}, ${accentTo})`,
        boxShadow: `0 8px 18px -6px ${accentFrom}80, inset 0 1px 0 rgba(255,255,255,0.42), inset 0 -2px 6px rgba(0,0,0,0.22)`,
      }}
    >
      {/* Top specular glass highlight */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[48%] opacity-40"
        style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0) 100%)',
        }}
      />
      <Icon className={`relative z-10 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] ${dims.icon}`} strokeWidth={2} />
    </div>
  );
};

interface NexusOrbProps {
  size?: number;
  active?: boolean;
  listening?: boolean;
  className?: string;
}

export const NexusOrb: React.FC<NexusOrbProps> = ({
  size = 44,
  active = false,
  listening = false,
  className = '',
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Soft atmospheric halo */}
      <div
        className="absolute inset-[-18%] rounded-full blur-xl transition-opacity duration-300"
        style={{
          background: listening
            ? 'radial-gradient(circle, rgba(56,189,248,0.65) 0%, rgba(37,99,235,0.18) 55%, transparent 75%)'
            : 'radial-gradient(circle, rgba(59,130,246,0.42) 0%, rgba(14,165,233,0.12) 55%, transparent 75%)',
          opacity: active || listening ? 1 : 0.72,
        }}
      />
      {/* Outer precision ring */}
      <svg
        viewBox="0 0 100 100"
        className={`absolute inset-0 w-full h-full ${active || listening ? 'animate-orb-spin' : 'animate-orb-spin-slow'}`}
      >
        <defs>
          <linearGradient id="nexusRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="url(#nexusRingGrad)"
          strokeWidth={listening ? '2.5' : '1.6'}
          strokeDasharray="68 24 12 20"
          strokeLinecap="round"
        />
      </svg>
      {/* Inner glass core */}
      <div
        className="relative rounded-full overflow-hidden flex items-center justify-center animate-orb-breathe"
        style={{
          width: size * 0.68,
          height: size * 0.68,
          background: listening
            ? 'radial-gradient(circle at 32% 28%, #E0F2FE 0%, #38BDF8 34%, #1D4ED8 74%, #0B1120 100%)'
            : 'radial-gradient(circle at 32% 28%, #DBEAFE 0%, #3B82F6 38%, #1E3A8A 78%, #090D16 100%)',
          boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.55), 0 4px 16px rgba(37,99,235,0.45)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(140deg, rgba(255,255,255,0.48) 0%, transparent 45%, rgba(56,189,248,0.28) 100%)',
          }}
        />
      </div>
    </div>
  );
};
