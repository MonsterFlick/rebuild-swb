'use client';

import React, {
  useState,
  ReactNode,
  useRef,
  useEffect,
  useCallback,
  createContext,
  useContext,
} from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface ExpandableDockContextValue {
  isExpanded: boolean;
  isCollapsed: boolean;
  expand: () => void;
  collapse: () => void;
  toggle: () => void;
}

const ExpandableDockContext = createContext<ExpandableDockContextValue>({
  isExpanded: false,
  isCollapsed: true,
  expand: () => {},
  collapse: () => {},
  toggle: () => {},
});

export function useExpandableDock() {
  return useContext(ExpandableDockContext);
}

interface ExpandableDockProps {
  headerContent: ReactNode;
  children: ReactNode;
  className?: string;
  collapsedWidth?: string;
  expandedWidth?: string;
  expandedHeight?: string;
  headerClickToggles?: boolean;
}

const ExpandableDock = ({
  headerContent,
  children,
  className,
  expandedWidth = 'min(92vw, 600px)',
  expandedHeight = 'min(76vh, 430px)',
  headerClickToggles = true,
}: ExpandableDockProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const expand = useCallback(() => setIsExpanded(true), []);
  const collapse = useCallback(() => setIsExpanded(false), []);
  const toggle = useCallback(() => setIsExpanded((prev) => !prev), []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node) &&
        isExpanded
      ) {
        setIsExpanded(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isExpanded) {
        setIsExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isExpanded]);

  const contextValue = React.useMemo(
    () => ({
      isExpanded,
      isCollapsed: !isExpanded,
      expand,
      collapse,
      toggle,
    }),
    [isExpanded, expand, collapse, toggle]
  );

  return (
    <ExpandableDockContext.Provider value={contextValue}>
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-50 flex max-w-[94vw] -translate-x-1/2 justify-center sm:bottom-5">
        <motion.div
          ref={containerRef}
          initial={false}
          animate={{
            width: isExpanded ? expandedWidth : 'fit-content',
            height: isExpanded ? expandedHeight : 58,
            borderRadius: isExpanded ? 24 : 999,
          }}
          transition={{
            width: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
            height: { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
            borderRadius: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
          }}
          className={cn(
            'pointer-events-auto flex max-w-[94vw] flex-col-reverse border border-hairline/90 bg-[rgba(250,248,245,0.82)] shadow-[var(--shadow-elevated)] backdrop-blur-xl',
            isExpanded ? 'overflow-hidden' : 'overflow-visible',
            className
          )}
        >
          <div
            onClick={headerClickToggles ? toggle : undefined}
            className={cn(
              'flex h-[58px] shrink-0 items-center justify-center px-2.5',
              headerClickToggles && 'cursor-pointer',
              isExpanded && 'w-full border-t border-hairline'
            )}
          >
            {headerContent}
          </div>

          <motion.div
            initial={false}
            animate={{
              opacity: isExpanded ? 1 : 0,
              y: isExpanded ? 0 : 10,
            }}
            transition={{ duration: isExpanded ? 0.24 : 0.14, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'flex min-h-0 flex-1 flex-col overflow-hidden',
              isExpanded ? 'p-4 sm:p-5' : 'pointer-events-none hidden'
            )}
          >
            {children}
          </motion.div>
        </motion.div>
      </div>
    </ExpandableDockContext.Provider>
  );
};

export default ExpandableDock;
