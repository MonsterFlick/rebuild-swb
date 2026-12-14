'use client';

import * as React from 'react';
import { m, type Transition } from 'motion/react';
import { cn } from '@/lib/utils';

export interface AnimatedIconProps extends React.SVGAttributes<SVGSVGElement> {
  size?: 14 | 16 | 18 | 20 | 24 | 28 | 32;
  strokeWidth?: number;
  animateOnHover?: boolean;
  isHovered?: boolean;
}

const ICON_SPRING: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 26,
  mass: 0.8,
};

function BaseSvg({
  size = 18,
  strokeWidth = 1.75,
  className,
  children,
  ...props
}: AnimatedIconProps & { children: React.ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      {children}
    </svg>
  );
}

export function ArrowRightIcon({ animateOnHover = true, isHovered, className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg
      className={cn(
        animateOnHover && 'transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5',
        isHovered && 'translate-x-0.5',
        className
      )}
      {...props}
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </BaseSvg>
  );
}

export function ArrowUpRightIcon({ animateOnHover = true, className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg
      className={cn(
        animateOnHover &&
          'transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
        className
      )}
      {...props}
    >
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </BaseSvg>
  );
}

export function ShoppingBagIcon({ animateOnHover = true, className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg
      className={cn(
        animateOnHover && 'transition-transform duration-200 group-hover:-translate-y-0.5',
        className
      )}
      {...props}
    >
      <path d="M6 8h12l1 12H5L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </BaseSvg>
  );
}

export function UserIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </BaseSvg>
  );
}

export function MenuIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h12" />
    </BaseSvg>
  );
}

export function CloseIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </BaseSvg>
  );
}

export function CheckIcon({ className, size = 18, strokeWidth = 1.75 }: AnimatedIconProps) {
  return (
    <m.svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={ICON_SPRING}
    >
      <m.path
        d="M5 13l4 4L19 7"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      />
    </m.svg>
  );
}

export function CopyIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <rect width="12" height="12" x="9" y="9" rx="2.5" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </BaseSvg>
  );
}

export function DownloadIcon({ animateOnHover = true, className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg
      className={cn(
        animateOnHover && 'transition-transform duration-200 group-hover:translate-y-0.5',
        className
      )}
      {...props}
    >
      <path d="M12 4v11" />
      <path d="m7 11 5 5 5-5" />
      <path d="M4 20h16" />
    </BaseSvg>
  );
}

export function ShieldCheckIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <path d="M12 3 4 6v5.5c0 4.6 3.4 8.7 8 9.5 4.6-.8 8-4.9 8-9.5V6l-8-3Z" />
      <path d="m9 12 2 2 4-4" />
    </BaseSvg>
  );
}

export function QrCodeIcon({ animateOnHover = true, className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg
      className={cn(
        animateOnHover && 'transition-transform duration-200 group-hover:scale-105',
        className
      )}
      {...props}
    >
      <rect width="6" height="6" x="3" y="3" rx="1" />
      <rect width="6" height="6" x="15" y="3" rx="1" />
      <rect width="6" height="6" x="3" y="15" rx="1" />
      <path d="M15 15h2v2h-2z" />
      <path d="M19 19h2v2h-2z" />
      <path d="M19 15h2" />
      <path d="M15 19v2" />
    </BaseSvg>
  );
}

export function SparklesIcon({ animateOnHover = true, className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg
      className={cn(
        animateOnHover && 'transition-transform duration-300 group-hover:rotate-12',
        className
      )}
      {...props}
    >
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
      <path d="M19 3v4" />
      <path d="M17 5h4" />
    </BaseSvg>
  );
}

export function CodeIcon({ animateOnHover = true, className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg
      className={cn(
        animateOnHover && 'transition-transform duration-200 group-hover:scale-105',
        className
      )}
      {...props}
    >
      <path d="m8 7-5 5 5 5" />
      <path d="m16 7 5 5-5 5" />
      <path d="m14 4-4 16" />
    </BaseSvg>
  );
}

export function CpuIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <rect width="12" height="12" x="6" y="6" rx="2" />
      <rect width="4" height="4" x="10" y="10" rx="0.5" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </BaseSvg>
  );
}

export function SmartphoneIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <rect width="12" height="18" x="6" y="3" rx="2.5" />
      <path d="M11 17h2" />
    </BaseSvg>
  );
}

export function MonitorIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <rect width="18" height="12" x="3" y="4" rx="2" />
      <path d="M8 20h8" />
      <path d="M12 16v4" />
    </BaseSvg>
  );
}

export function BookOpenIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11a3 3 0 0 1 1 .17A3 3 0 0 1 13 3h6.5A2.5 2.5 0 0 1 22 5.5V19a1 1 0 0 1-1 1h-7a2 2 0 0 0-2 2 2 2 0 0 0-2-2H3a1 1 0 0 1-1-1V5.5Z" />
      <path d="M12 4v17" />
    </BaseSvg>
  );
}

export function SearchIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </BaseSvg>
  );
}

export function ChevronDownIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <path d="m6 9 6 6 6-6" />
    </BaseSvg>
  );
}

export function TrashIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <path d="M4 7h16" />
      <path d="M9 7V4h6v3" />
      <path d="M6 7l1 13h10l1-13" />
    </BaseSvg>
  );
}

export function LayersIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
      <path d="m3 12 9 4.5 9-4.5" />
      <path d="m3 16.5 9 4.5 9-4.5" />
    </BaseSvg>
  );
}

export function MailIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <rect width="18" height="14" x="3" y="5" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </BaseSvg>
  );
}

export function MessageCircleIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <path d="M12 20a8 8 0 1 0-6.8-3.8L4 20l3.9-1.1A7.9 7.9 0 0 0 12 20Z" />
    </BaseSvg>
  );
}

export function GlobeIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a13 13 0 0 1 3.5 9 13 13 0 0 1-3.5 9 13 13 0 0 1-3.5-9A13 13 0 0 1 12 3Z" />
    </BaseSvg>
  );
}

export function LockIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <rect width="16" height="10" x="4" y="11" rx="2.5" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </BaseSvg>
  );
}

export function UploadIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <path d="M12 16V5" />
      <path d="m7 10 5-5 5 5" />
      <path d="M4 20h16" />
    </BaseSvg>
  );
}

export function AlertTriangleIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </BaseSvg>
  );
}

export function SlidersIcon({ className, ...props }: AnimatedIconProps) {
  return (
    <BaseSvg className={className} {...props}>
      <path d="M4 7h10M18 7h2" />
      <circle cx="16" cy="7" r="2" />
      <path d="M4 17h4M12 17h8" />
      <circle cx="10" cy="17" r="2" />
    </BaseSvg>
  );
}

export function StudioIconByKey({
  iconKey,
  ...props
}: AnimatedIconProps & { iconKey: string }) {
  switch (iconKey) {
    case 'qr-code':
      return <QrCodeIcon {...props} />;
    case 'code':
      return <CodeIcon {...props} />;
    case 'sparkles':
      return <SparklesIcon {...props} />;
    case 'cpu':
      return <CpuIcon {...props} />;
    case 'smartphone':
      return <SmartphoneIcon {...props} />;
    case 'monitor':
      return <MonitorIcon {...props} />;
    case 'book':
      return <BookOpenIcon {...props} />;
    case 'layers':
      return <LayersIcon {...props} />;
    case 'sliders':
      return <SlidersIcon {...props} />;
    case 'message':
      return <MessageCircleIcon {...props} />;
    default:
      return <SparklesIcon {...props} />;
  }
}

export function WhatsAppIcon({ size = 20, className, ...props }: AnimatedIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      <path
        fill="currentColor"
        d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.98.58 3.91 1.68 5.56L2.5 22l4.54-1.19a9.97 9.97 0 0 0 5 1.34h.01c5.53 0 10.02-4.49 10.02-10.02A9.97 9.97 0 0 0 12.04 2Zm5.83 14.23c-.25.7-1.45 1.33-2 1.42-.51.08-1.15.11-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.9-4.27-5.05-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.34.07.12.07.7-.18 1.4Z"
      />
    </svg>
  );
}
