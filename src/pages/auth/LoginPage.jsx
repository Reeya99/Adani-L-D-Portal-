import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { AdaniWordmark } from '../../components/ui/AdaniLogo';
import { usePortal } from '../../context/PortalContext';
import { PERSONAS } from '../../data/seedData';
import { getRoleConfig } from '../../data/rbac';

const LIFECYCLE_PILLS = [
  'Identify need',
  'Training Master',
  'Generate need',
  'Broadcast',
  'Nomination',
  'Readiness',
  'Calendar',
  'Delivery',
  'Attendance',
  'Effectiveness',
  'Passport',
  'Closure',
];

const ROLE_PILL_STYLES = {
  'HR / L&D': 'bg-[#E5F2FB] text-[#006AA3] border-[#C9E4F7]',
  Manager: 'bg-[#F2ECFA] text-[#643B94] border-[#E0D1F4]',
  Employee: 'bg-[#FCEBF0] text-[#B8224A] border-[#F5CBD4]',
  Leadership: 'bg-[#F2EFE9] text-[#4A4D5E] border-[#DFDBD2]',
};

export function LoginPage() {
  const { signInWithPersona } = usePortal();
  const navigate = useNavigate();
  const [selectedPersonaId, setSelectedPersonaId] = useState(PERSONAS[0].id);

  const selectedPersona =
    PERSONAS.find((p) => p.id === selectedPersonaId) || PERSONAS[0];
  const selectedRoleCfg = getRoleConfig(selectedPersona.rolePill);

  const handleLogin = (personaId = selectedPersonaId) => {
    const persona = PERSONAS.find((p) => p.id === personaId) || PERSONAS[0];
    const cfg = getRoleConfig(persona.rolePill);
    signInWithPersona(persona.id);
    navigate(cfg.defaultRoute, { replace: true });
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left Warm Editorial Column (Exact Figma Screenshot 200523) */}
      <div className="bg-[#F7F5F0] px-8 sm:px-14 lg:px-16 py-10 flex flex-col justify-between">
        <div>
          <AdaniWordmark size="lg" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="my-10 max-w-xl"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <span className="inline-block w-4 h-[2.5px] rounded-full adani-gradient-horizontal" />
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.11em] text-[#646778]">
              LEARNING &amp; DEVELOPMENT PORTAL
            </span>
          </div>

          <h1 className="text-[36px] sm:text-[48px] font-extrabold text-[#17172B] leading-[1.08] tracking-[-0.03em]">
            Every training programme, from the first need to the final result.
          </h1>

          <p className="mt-5 text-[15px] text-[#5B5E70] leading-relaxed max-w-lg">
            One place to plan courses, invite the right people, track attendance and see whether the training actually closed the skill gap.
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            {LIFECYCLE_PILLS.map((label, idx) => (
              <div
                key={label}
                className="inline-flex items-center gap-2 pl-2 pr-3.5 py-1.5 rounded-full bg-white border border-[#E5E1D8] shadow-[0_1px_2px_rgba(23,23,43,0.03)]"
              >
                <span className="w-5 h-5 rounded-full adani-gradient text-white text-[10.5px] font-bold flex items-center justify-center">
                  {idx + 1}
                </span>
                <span className="text-[12.5px] font-semibold text-[#17172B]">{label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="text-[12.5px] text-[#76798C]">
          For employees of Adani Realty and Navbharat Mega Developers Pvt. Ltd.
        </div>
      </div>

      {/* Right Adani Gradient Auth Panel */}
      <div className="relative adani-gradient flex items-center justify-center p-6 sm:p-12 overflow-hidden min-h-[540px]">
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full border-[40px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 w-96 h-96 rounded-full border-[40px] border-white/10" />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-[440px] rounded-3xl bg-white p-8 sm:p-10 shadow-2xl"
        >
          <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#76798C]">
            SIGN IN
          </div>
          <h2 className="mt-1.5 text-[28px] font-extrabold text-[#17172B] tracking-tight">
            Welcome back
          </h2>
          <p className="mt-2 text-[13.5px] text-[#5B5E70] leading-relaxed">
            Use your Adani Microsoft account. There is no separate password for this portal.
          </p>

          {/* Interactive Role Selector */}
          <div className="mt-5">
            <div className="text-[12px] font-semibold text-[#4A4D5E] mb-2">
              Select your role to sign in
            </div>
            <div className="flex flex-wrap gap-2">
              {PERSONAS.map((persona) => {
                const active = selectedPersonaId === persona.id;
                return (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => setSelectedPersonaId(persona.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] font-semibold transition-all cursor-pointer ${
                      ROLE_PILL_STYLES[persona.rolePill]
                    } ${active ? 'ring-2 ring-[#17172B] ring-offset-1 scale-[1.02]' : 'opacity-80 hover:opacity-100'}`}
                  >
                    {active && <Check className="w-3 h-3" />}
                    {persona.rolePill}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E8E4DC]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full adani-gradient text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {selectedPersona.initials}
                  </div>
                  <div>
                    <div className="text-[13px] font-bold text-[#17172B]">
                      {selectedPersona.name}
                    </div>
                    <div className="text-[11.5px] text-[#646778]">
                      {selectedPersona.roleLabel} · {selectedPersona.email}
                    </div>
                  </div>
                </div>
                <ShieldCheck className="w-4 h-4 text-[#0077B6] shrink-0" />
              </div>
              <p className="mt-2 text-[11.5px] text-[#5B5E70] leading-snug">
                {selectedRoleCfg.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleLogin(selectedPersonaId)}
            className="mt-5 w-full h-12 rounded-full bg-[#17172B] hover:bg-[#252542] active:scale-[0.99] text-white text-[14px] font-semibold transition-all shadow-sm cursor-pointer"
          >
            Sign in with Microsoft as {selectedPersona.rolePill}
          </button>

          <div className="mt-5 pt-4 border-t border-[#EFECE6] text-[12.5px] text-[#646778]">
            Can&apos;t sign in?{' '}
            <button
              type="button"
              onClick={() => toast('IT Helpdesk: ld-support@adani.com · Ext. 4400')}
              className="font-semibold text-[#0077B6] hover:underline cursor-pointer"
            >
              Contact the IT helpdesk
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
