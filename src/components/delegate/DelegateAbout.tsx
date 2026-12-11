'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Linkedin, ExternalLink, Sparkles } from 'lucide-react';

export const DelegateAbout: React.FC = () => {
  const router = useRouter();

  return (
    <div className="flex-1 bg-[#F8F7F4] flex flex-col h-full overflow-hidden select-none">
      {/* Top Fixed Header */}
      <div className="shrink-0 bg-[#F8F7F4] px-3 z-10">
        <div className="pt-4 pb-2.5">
          <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
            GETMYEVENT · FOUNDERS
          </p>
          <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none">
            About
          </h1>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3.5 pb-8 space-y-5 no-scrollbar">
        {/* Blue Mission Card - 3-4 lines max */}
        <div className="w-full rounded-2xl bg-gradient-to-br from-[#071120] via-[#0B1A33] to-[#10254C] p-4 sm:p-5 text-white shadow-md border border-white/10 select-none">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-white/15 text-white/90">
              GetMyEvent
            </span>
            <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/30">
              SC-IV 2026 Digital Partner
            </span>
          </div>

          <h2 className="text-[17px] sm:text-[18px] font-bold leading-snug tracking-tight text-white mb-2">
            Pioneering the Digital Experience Layer for Modern Summits
          </h2>

          <p className="text-[12.5px] text-slate-300 leading-relaxed font-normal">
            GetMyEvent powers premier academic and industry conferences with a seamless mobile-first companion. We eliminate paper guides, missed sessions, and disconnected networking—putting the entire conference in every delegate's pocket.
          </p>
        </div>

        {/* Section 1: Meet the Founders */}
        <div>
          <div className="mb-2.5 px-0.5">
            <h3 className="text-[16px] font-bold text-[#111827] tracking-tight">
              Meet the Founders
            </h3>
            <p className="text-[11.5px] text-[#6B7280]">
              Behind GetMyEvent
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Hari Gupta */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-3 flex flex-col items-center text-center shadow-2xs hover:shadow-xs transition-shadow">
              <div className="relative w-full h-[125px] sm:h-[135px] rounded-xl overflow-hidden bg-[#F3F4F6] border border-[#E5E7EB]">
                <img
                  src="https://res.cloudinary.com/jqqtxgl6/image/upload/v1796747889/hari-gupta.avif"
                  alt="Hari Gupta"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
                <a
                  href="https://www.linkedin.com/in/hari-gupta-159948330"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute top-2 right-2 w-5 h-5 bg-[#0A66C2] rounded flex items-center justify-center text-white shadow-xs hover:bg-[#084e96] transition-colors"
                  aria-label="Hari Gupta on LinkedIn"
                >
                  <Linkedin className="w-3 h-3 fill-current" />
                </a>
              </div>
              <h4 className="font-bold text-[12px] sm:text-[13px] text-[#111827] mt-2 leading-tight tracking-tight">
                Hari Gupta
              </h4>
              <p className="text-[11.5px] text-[#6B7280] font-medium mt-0.5">
                Co-Founder
              </p>
            </div>

            {/* Pushpit Upadhyay */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-3 flex flex-col items-center text-center shadow-2xs hover:shadow-xs transition-shadow">
              <div className="relative w-full h-[125px] sm:h-[135px] rounded-xl overflow-hidden bg-[#F3F4F6] border border-[#E5E7EB]">
                <img
                  src="https://res.cloudinary.com/vc0wtqtw/image/upload/v1793736212/pushpit-upadhyay.jpg"
                  alt="Pushpit Upadhyay"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <a
                  href="https://www.linkedin.com/in/pushpit-upadhyay/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute top-2 right-2 w-5 h-5 bg-[#0A66C2] rounded flex items-center justify-center text-white shadow-xs hover:bg-[#084e96] transition-colors"
                  aria-label="Pushpit Upadhyay on LinkedIn"
                >
                  <Linkedin className="w-3 h-3 fill-current" />
                </a>
              </div>
              <h4 className="font-bold text-[12px] sm:text-[13px] text-[#111827] mt-2 leading-tight tracking-tight">
                Pushpit Upadhyay
              </h4>
              <p className="text-[11.5px] text-[#6B7280] font-medium mt-0.5">
                Co-Founder
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Mentor & Guidance */}
        <div className="pt-1">
          <div className="mb-2 px-0.5">
            <h3 className="text-[16px] font-bold text-[#111827] tracking-tight">
              Mentor & Guidance
            </h3>
            <p className="text-[11.5px] text-[#6B7280] leading-snug mt-0.5">
              We&apos;re grateful to those who have shared their guidance, experience, and connections as we build GetMyEvent.
            </p>
          </div>

          {/* Subheading: Mentor */}
          <div className="mt-3.5 mb-2 px-0.5">
            <h4 className="text-[13.5px] font-bold text-[#111827]">
              Mentor
            </h4>
          </div>

          {/* Dr. Pratosh Bansal only at center */}
          <div className="flex justify-center">
            <div className="w-full max-w-[210px] sm:max-w-[220px] bg-white rounded-2xl border border-[#E5E7EB] p-3 flex flex-col items-center text-center shadow-2xs hover:shadow-xs transition-shadow">
              <div className="relative w-full h-[125px] sm:h-[135px] rounded-xl overflow-hidden bg-[#F3F4F6] border border-[#E5E7EB]">
                <img
                  src="https://res.cloudinary.com/vc0wtqtw/image/upload/v1792442670/pratosh_bansal.png"
                  alt="Dr. Pratosh Bansal"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <a
                  href="https://www.linkedin.com/in/pratosh-bansal/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute top-2 right-2 w-5 h-5 bg-[#0A66C2] rounded flex items-center justify-center text-white shadow-xs hover:bg-[#084e96] transition-colors"
                  aria-label="Dr. Pratosh Bansal on LinkedIn"
                >
                  <Linkedin className="w-3 h-3 fill-current" />
                </a>
              </div>
              <h4 className="font-bold text-[12px] sm:text-[13px] text-[#111827] mt-2 leading-tight tracking-tight">
                Dr. Pratosh Bansal
              </h4>
              <p className="text-[11px] text-[#6B7280] font-medium mt-0.5">
                Director
              </p>
              <p className="text-[10px] text-[#9CA3AF]">
                IET DAVV
              </p>
            </div>
          </div>

          {/* Subheading: Guidance & Support */}
          <div className="mt-5 mb-2.5 px-0.5">
            <h4 className="text-[13.5px] font-bold text-[#111827]">
              Guidance & Support
            </h4>
          </div>

          {/* Support: Akarshan and Rochak */}
          <div className="grid grid-cols-2 gap-3">
            {/* Akarshan Tyagi */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-3 flex flex-col items-center text-center shadow-2xs hover:shadow-xs transition-shadow">
              <div className="relative w-full h-[125px] sm:h-[135px] rounded-xl overflow-hidden bg-[#F3F4F6] border border-[#E5E7EB]">
                <img
                  src="https://res.cloudinary.com/vc0wtqtw/image/upload/v1792442853/akarshan_tyagi.png"
                  alt="Akarshan Tyagi"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <a
                  href="https://www.linkedin.com/in/akarshantyagi/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute top-2 right-2 w-5 h-5 bg-[#0A66C2] rounded flex items-center justify-center text-white shadow-xs hover:bg-[#084e96] transition-colors"
                  aria-label="Akarshan Tyagi on LinkedIn"
                >
                  <Linkedin className="w-3 h-3 fill-current" />
                </a>
              </div>
              <h4 className="font-bold text-[12px] sm:text-[13px] text-[#111827] mt-2 leading-tight tracking-tight">
                Akarshan Tyagi
              </h4>
              <p className="text-[11px] text-[#6B7280] font-medium mt-0.5">
                AI Engineer
              </p>
              <p className="text-[10px] text-[#9CA3AF]">
                PhysicsWallah
              </p>
            </div>

            {/* Rochak Gunavdiya */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-3 flex flex-col items-center text-center shadow-2xs hover:shadow-xs transition-shadow">
              <div className="relative w-full h-[125px] sm:h-[135px] rounded-xl overflow-hidden bg-[#F3F4F6] border border-[#E5E7EB]">
                <img
                  src="https://res.cloudinary.com/vc0wtqtw/image/upload/v1792442670/rochak_gunavdiya.png"
                  alt="Rochak Gunavdiya"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <a
                  href="https://www.linkedin.com/in/rochak-gunavdiya-28461a331/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute top-2 right-2 w-5 h-5 bg-[#0A66C2] rounded flex items-center justify-center text-white shadow-xs hover:bg-[#084e96] transition-colors"
                  aria-label="Rochak Gunavdiya on LinkedIn"
                >
                  <Linkedin className="w-3 h-3 fill-current" />
                </a>
              </div>
              <h4 className="font-bold text-[12px] sm:text-[13px] text-[#111827] mt-2 leading-tight tracking-tight">
                Rochak Gunavdiya
              </h4>
              <p className="text-[11px] text-[#6B7280] font-medium mt-0.5">
                Founder
              </p>
              <p className="text-[10px] text-[#9CA3AF]">
                LettSwap
              </p>
            </div>
          </div>
        </div>

        {/* Footer info & brand pledge */}
        <div className="pt-2 pb-4 text-center">
          <p className="text-[11px] text-[#9CA3AF]">
            GetMyEvent · Digital Experience Platform for Conferences
          </p>
          <p className="text-[10px] text-[#D1D5DB] mt-0.5">
            Designed & Powered by GetMyEvent Team
          </p>
        </div>
      </div>
    </div>
  );
};
