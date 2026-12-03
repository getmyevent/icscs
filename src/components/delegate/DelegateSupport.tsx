'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, MapPin, ExternalLink, FileText, CreditCard, Building2, Headset, Clock } from 'lucide-react';
import { EVENT_CONFIG } from '../../lib/eventConfig';

export const DelegateSupport: React.FC = () => {
  const router = useRouter();

  return (
    <div className="flex-1 min-h-0 h-full bg-[#F8F7F4] select-none flex flex-col overflow-hidden">
      {/* Top Fixed Header */}
      <div className="shrink-0 bg-[#F8F7F4] px-3 z-10">
        <div className="pt-4 pb-1 flex items-center justify-between">
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
              {EVENT_CONFIG.shortName} · SUPPORT
            </p>
            <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none">
              Help & Support
            </h1>
          </div>
          <button
            onClick={() => router.push('/delegate/profile')}
            className="px-3.5 py-1.5 rounded-full bg-white border border-[#DEDCD7] text-[#181818] font-bold text-[11.5px] shadow-xs hover:bg-[#FAF9F5] active:scale-95 transition-all flex items-center gap-1 shrink-0"
            aria-label="Back to Profile"
          >
            <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Profile</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-3 py-3 pb-6 space-y-3.5 no-scrollbar">

        {/* Registration & Abstract Submission Card */}
        <div className="bg-white p-4 rounded-[16px] border border-[#DEDCD7] shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#181818]">
              Registration & Abstracts
            </span>
            <span className="text-[10.5px] font-bold text-[#D92335] bg-[#FFF0F2] border border-[#FCE8E8] px-2 py-0.5 rounded-full">
              Official Portal
            </span>
          </div>

          <p className="text-[12px] text-[#4B5563] leading-relaxed">
            Registrations and abstract submissions are managed exclusively through the official conference website.
          </p>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <a
              href={EVENT_CONFIG.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] hover:bg-white flex flex-col gap-1 transition-all group shadow-2xs"
            >
              <div className="flex items-center gap-1.5 text-[#181818]">
                <CreditCard className="w-3.5 h-3.5 text-[#D92335]" />
                <span className="text-[12px] font-bold">Register Online</span>
              </div>
              <span className="text-[10.5px] text-[#6B7280] flex items-center gap-1">
                <span>Registration Desk</span>
                <ExternalLink className="w-3 h-3" />
              </span>
            </a>

            <a
              href={EVENT_CONFIG.abstractSubmissionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] hover:bg-white flex flex-col gap-1 transition-all group shadow-2xs"
            >
              <div className="flex items-center gap-1.5 text-[#181818]">
                <FileText className="w-3.5 h-3.5 text-[#059669]" />
                <span className="text-[12px] font-bold">Submit Abstract</span>
              </div>
              <span className="text-[10.5px] text-[#6B7280] flex items-center gap-1">
                <span>Guidelines & Portal</span>
                <ExternalLink className="w-3 h-3" />
              </span>
            </a>
          </div>
        </div>

        {/* Support Desks Card */}
        <div className="bg-white p-4 rounded-[16px] border border-[#DEDCD7] shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[13.5px] font-bold text-[#181818]">
              Support Desks
            </h3>
            <span className="text-[10.5px] font-semibold text-[#6B7280]">
              Assistance
            </span>
          </div>

          <div className="space-y-2.5">
            {/* Venue Support */}
            <div className="p-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                    <Building2 className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[12.5px] font-bold text-[#181818]">Venue Support Desk</span>
                </div>
                <span className="text-[9.5px] font-semibold text-[#6B7280] bg-white border border-[#E5E7EB] px-2 py-0.5 rounded-full">
                  Hospitality & Venue
                </span>
              </div>
              <p className="text-[11px] text-[#6B7280]">
                On-site logistics, resort inquiries & venue assistance.
              </p>
              <div className="flex items-center gap-1.5 text-[11px] text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-1 rounded-lg font-medium">
                <Clock className="w-3 h-3 shrink-0 text-[#B45309]" />
                <span>Details not available now</span>
              </div>
            </div>

            {/* Technical Support */}
            <div className="p-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-[#F5F3FF] text-[#7C3AED] flex items-center justify-center shrink-0">
                    <Headset className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[12.5px] font-bold text-[#181818]">Technical Support Desk</span>
                </div>
                <span className="text-[9.5px] font-semibold text-[#6B7280] bg-white border border-[#E5E7EB] px-2 py-0.5 rounded-full">
                  App & IT Help
                </span>
              </div>
              <p className="text-[11px] text-[#6B7280]">
                Delegate app, badge QR access, presentations & session tech support.
              </p>
              <div className="flex items-center gap-1.5 text-[11px] text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-1 rounded-lg font-medium">
                <Clock className="w-3 h-3 shrink-0 text-[#B45309]" />
                <span>Details not available now</span>
              </div>
            </div>
          </div>
        </div>

        {/* Official Links & Contact Card */}
        <div className="bg-white p-4 rounded-[16px] border border-[#DEDCD7] shadow-xs space-y-3">
          <h3 className="text-[13.5px] font-bold text-[#181818]">
            Organized By
          </h3>

          <div className="space-y-2 text-[12px]">
            <a
              href="https://chemistry.iiti.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-2.5 rounded-lg bg-[#F9FAFB] hover:bg-gray-100 transition-colors"
            >
              <div className="min-w-0 pr-2">
                <span className="font-semibold text-[#181818] block truncate">Dept. of Chemistry, IIT Indore</span>
                <span className="text-[10px] text-[#6B7280]">chemistry.iiti.ac.in</span>
              </div>
              <span className="text-[#D92335] font-semibold text-[11px] flex items-center gap-1 shrink-0">
                Visit <ExternalLink className="w-3 h-3" />
              </span>
            </a>

            <a
              href="https://www.iiserkol.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-2.5 rounded-lg bg-[#F9FAFB] hover:bg-gray-100 transition-colors"
            >
              <div className="min-w-0 pr-2">
                <span className="font-semibold text-[#181818] block truncate">Dept. of Chemical Sciences, IISER Kolkata</span>
                <span className="text-[10px] text-[#6B7280]">iiserkol.ac.in</span>
              </div>
              <span className="text-[#D92335] font-semibold text-[11px] flex items-center gap-1 shrink-0">
                Visit <ExternalLink className="w-3 h-3" />
              </span>
            </a>

            <a
              href="https://iitichemcon.iiti.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-2.5 rounded-lg bg-[#F9FAFB] hover:bg-gray-100 transition-colors"
            >
              <div className="min-w-0 pr-2">
                <span className="font-semibold text-[#181818] block">Conference Portal</span>
                <span className="text-[10px] text-[#6B7280]">iitichemcon.iiti.ac.in</span>
              </div>
              <span className="text-[#D92335] font-semibold text-[11px] flex items-center gap-1 shrink-0">
                Portal <ExternalLink className="w-3 h-3" />
              </span>
            </a>
          </div>

          <div className="pt-2 border-t border-[#F3F4F6] flex items-center gap-1.5 text-[11px] text-[#6B7280]">
            <MapPin className="w-3.5 h-3.5 text-[#9CA3AF] flex-shrink-0" />
            <span>Swosti Chilika Resort, Chilika, Odisha – 761029, India</span>
          </div>
        </div>

      </div>
    </div>
  );
};
