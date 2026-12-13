import React, { useMemo } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TopHeader } from '../components/layout/TopHeader';
import { NAV_SECTIONS } from '../data/navigation';
import { usePortal } from '../context/PortalContext';

export function PortalLayout() {
  const location = useLocation();
  const { canAccessRoute } = usePortal();

  const visibleSections = useMemo(() => {
    return NAV_SECTIONS.map((sec) => {
      const allowedItems = sec.items.filter((item) => canAccessRoute(item.path));
      if (!allowedItems.length) return null;
      const displayLabel =
        sec.id === 'budget' && !allowedItems.some((i) => i.id === 'aop')
          ? 'Alerts'
          : sec.label;
      return { ...sec, displayLabel, items: allowedItems };
    }).filter(Boolean);
  }, [canAccessRoute]);

  const activeSection =
    visibleSections.find((sec) =>
      sec.items.some((i) => i.path === location.pathname)
    ) ||
    visibleSections.find((sec) => location.pathname.startsWith(sec.basePath)) ||
    visibleSections[0];

  const isRouteValidForRole = canAccessRoute(location.pathname);

  return (
    <div className="min-h-screen bg-[#F5F3EF] text-[#17172B] flex flex-col">
      <TopHeader activeSection={activeSection} visibleSections={visibleSections} />

      {/* Role-filtered Sub-Navigation Pill Bar */}
      {isRouteValidForRole && activeSection && (
        <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-1">
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
            role="navigation"
            aria-label={`${activeSection.displayLabel || activeSection.label} modules`}
          >
            {activeSection.items.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  className={`relative px-4 py-1.5 rounded-full text-[13px] whitespace-nowrap transition-colors ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-[#525568] font-medium hover:text-[#17172B] hover:bg-white/60'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="subNavActivePill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#17172B]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Module Viewport */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12">
        <Outlet />
      </main>
    </div>
  );
}
