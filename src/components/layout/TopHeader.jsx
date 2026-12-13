import React, { useMemo, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, ChevronDown, LogOut, Menu, RotateCcw, UserCheck, X } from 'lucide-react';
import { AdaniWordmark } from '../ui/AdaniLogo';
import { NAV_SECTIONS } from '../../data/navigation';
import { PERSONAS } from '../../data/seedData';
import { getRoleConfig } from '../../data/rbac';
import { usePortal } from '../../context/PortalContext';
import { NotificationPopover } from './NotificationPopover';

export function TopHeader({ activeSection, visibleSections }) {
  const {
    entityFilter,
    setEntityFilter,
    currentUser,
    signInWithPersona,
    signOut,
    unreadAlertsCount,
    resetDemoData,
    defaultRoute,
  } = usePortal();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const entities = ['All', 'Adani Realty', 'NMDPL'];

  const sectionsToRender = useMemo(
    () => visibleSections || NAV_SECTIONS,
    [visibleSections]
  );

  const handleSwitchPersona = (persona) => {
    const cfg = getRoleConfig(persona.rolePill);
    signInWithPersona(persona.id);
    setProfileOpen(false);
    if (!cfg.allowedRoutes.includes(location.pathname)) {
      navigate(cfg.defaultRoute);
    }
  };

  const handleSignOut = () => {
    setProfileOpen(false);
    setMobileMenuOpen(false);
    signOut();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-white border-b border-[#EAE7E0]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand + Role-Filtered Top Nav */}
          <div className="flex items-center gap-6 lg:gap-8 min-w-0">
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden w-9 h-9 rounded-full border border-[#E5E1D8] flex items-center justify-center text-[#17172B] hover:bg-[#F5F3EF] cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate(defaultRoute)}
                className="flex items-center gap-3.5 text-left cursor-pointer"
              >
                <AdaniWordmark size="md" />
                <span className="hidden sm:block h-7 w-[1px] bg-[#DFDBD2]" />
                <span className="hidden sm:flex flex-col text-[12px] font-semibold leading-[1.2] text-[#17172B]">
                  <span>Learning &amp;</span>
                  <span>Development</span>
                </span>
              </button>
            </div>

            {/* Primary Top Tabs filtered by role */}
            <nav className="hidden lg:flex items-center gap-7 h-16" aria-label="Primary navigation">
              {sectionsToRender.map((sec) => {
                const isActive = activeSection?.id === sec.id;
                const targetPath = sec.items[0]?.path || sec.defaultPath;
                return (
                  <NavLink
                    key={sec.id}
                    to={targetPath}
                    className={`relative h-full inline-flex items-center text-[13.5px] transition-colors ${
                      isActive
                        ? 'font-bold text-[#17172B]'
                        : 'font-medium text-[#646778] hover:text-[#17172B]'
                    }`}
                  >
                    {sec.displayLabel || sec.label}
                    {isActive && (
                      <motion.span
                        layoutId="topNavUnderline"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full adani-gradient-horizontal"
                      />
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Right: Entity Switcher, Bell, User Profile, Sign out */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Segmented Entity Pill */}
            <div
              className="hidden md:inline-flex items-center bg-[#F2EFE9] rounded-full p-1 border border-[#E6E2D9]"
              role="group"
              aria-label="Entity selector"
            >
              {entities.map((ent) => {
                const active = entityFilter === ent;
                return (
                  <button
                    key={ent}
                    type="button"
                    onClick={() => setEntityFilter(ent)}
                    className={`relative px-3 py-1 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                      active ? 'text-[#17172B]' : 'text-[#646778] hover:text-[#17172B]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="entityPillBg"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 bg-white rounded-full shadow-xs border border-[#E5E1D8]/70"
                      />
                    )}
                    <span className="relative z-10">{ent === 'All' ? 'Combined' : ent}</span>
                  </button>
                );
              })}
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative w-9 h-9 rounded-full border border-[#E5E1D8] bg-white hover:bg-[#FAF8F4] flex items-center justify-center text-[#17172B] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadAlertsCount > 0 && (
                  <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#BC205B] ring-2 ring-white" />
                )}
              </button>
              <NotificationPopover open={notifOpen} onClose={() => setNotifOpen(false)} />
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-[#FAF8F4] transition-colors cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full adani-gradient text-white text-[12.5px] font-bold flex items-center justify-center shrink-0 shadow-xs">
                  {currentUser.initials}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-[13px] font-semibold text-[#17172B] leading-tight">
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] text-[#76798C] leading-tight">
                    {currentUser.roleLabel}
                  </div>
                </div>
                <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-[#76798C]" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#E8E4DC] shadow-2xl z-40 overflow-hidden"
                    >
                      <div className="px-4 py-3.5 border-b border-[#EFECE6] bg-[#FAF9F6]">
                        <div className="text-[13px] font-bold text-[#17172B]">{currentUser.name}</div>
                        <div className="text-[11.5px] text-[#646778]">{currentUser.email}</div>
                        <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#E7F3FB] text-[#006AA3] text-[11px] font-semibold">
                          <UserCheck className="w-3 h-3" />
                          {currentUser.rolePill}
                        </div>
                      </div>

                      <div className="p-2">
                        <div className="px-2.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
                          Switch Role
                        </div>
                        {PERSONAS.map((persona) => (
                          <button
                            key={persona.id}
                            type="button"
                            onClick={() => handleSwitchPersona(persona)}
                            className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between text-[12.5px] transition-colors cursor-pointer ${
                              currentUser.id === persona.id
                                ? 'bg-[#EAF3FB] text-[#006AA3] font-semibold'
                                : 'text-[#17172B] hover:bg-[#FAF9F6]'
                            }`}
                          >
                            <span>{persona.name}</span>
                            <span className="text-[11px] text-[#646778]">{persona.rolePill}</span>
                          </button>
                        ))}
                      </div>

                      <div className="p-2 border-t border-[#EFECE6] space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            resetDemoData();
                            setProfileOpen(false);
                          }}
                          className="w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2 text-[12.5px] font-medium text-[#4A4D5E] hover:bg-[#FAF9F6] cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reset Demo Data
                        </button>
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2 text-[12.5px] font-semibold text-[#B8224A] hover:bg-[#FCEBED]/60 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign out
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Direct Sign Out pill button */}
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[#E5E1D8] bg-white hover:bg-[#FCEBED]/60 hover:border-[#F5CBD4] hover:text-[#B8224A] text-[12px] font-semibold text-[#4A4D5E] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Responsive Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#17172B]/40 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="relative z-10 w-80 max-w-[85vw] h-full bg-white border-r border-[#E8E4DC] flex flex-col"
            >
              <div className="px-5 h-16 border-b border-[#EFECE6] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <AdaniWordmark size="sm" />
                  <span className="text-[12px] font-semibold text-[#17172B]">
                    {currentUser.rolePill}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#646778] hover:bg-[#F5F3EF]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 border-b border-[#EFECE6]">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C] mb-2">
                  Entity Scope
                </div>
                <div className="grid grid-cols-3 gap-1 bg-[#F2EFE9] p-1 rounded-full">
                  {entities.map((ent) => (
                    <button
                      key={ent}
                      type="button"
                      onClick={() => setEntityFilter(ent)}
                      className={`py-1.5 rounded-full text-[11.5px] font-semibold ${
                        entityFilter === ent ? 'bg-white text-[#17172B] shadow-xs' : 'text-[#646778]'
                      }`}
                    >
                      {ent === 'All' ? 'Combined' : ent}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                {sectionsToRender.map((sec) => (
                  <div key={sec.id}>
                    <div className="px-2 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
                      {sec.displayLabel || sec.label}
                    </div>
                    <div className="space-y-1">
                      {sec.items.map((item) => {
                        const active = location.pathname === item.path;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              navigate(item.path);
                              setMobileMenuOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-xl text-[13.5px] transition-colors flex items-center justify-between ${
                              active
                                ? 'bg-[#17172B] text-white font-semibold'
                                : 'text-[#4A4D5E] hover:bg-[#F5F3EF] hover:text-[#17172B]'
                            }`}
                          >
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-[#EFECE6]">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full h-10 rounded-full bg-[#FCEBED] text-[#B8224A] text-[13px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
