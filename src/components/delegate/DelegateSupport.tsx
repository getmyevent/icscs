'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, CalendarCheck, Building2, Headset, Clock, Phone } from 'lucide-react';
import { EVENT_CONFIG } from '../../lib/eventConfig';

interface AssistanceContact {
  name: string;
  phone: string;
}

interface AssistanceDesk {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBoxClass: string;
  contacts: AssistanceContact[];
}

const ASSISTANCE_DESKS: AssistanceDesk[] = [
  {
    id: 'conference',
    title: 'Conference Assistance',
    icon: CalendarCheck,
    iconBoxClass: 'bg-[#FFF0F2] text-[#D92335]',
    contacts: [
      { name: 'Harsha Upadhyay', phone: '+91 98930 32685' },
    ],
  },
  {
    id: 'resort',
    title: 'Resort Assistance',
    icon: Building2,
    iconBoxClass: 'bg-[#EFF6FF] text-[#2563EB]',
    contacts: [],
  },
  {
    id: 'technical',
    title: 'Technical Assistance',
    icon: Headset,
    iconBoxClass: 'bg-[#F5F3FF] text-[#7C3AED]',
    contacts: [
      { name: 'Pushpit Upadhyay', phone: '+91 84638 65310' },
      { name: 'Hari Gupta', phone: '+91 70891 57046' },
    ],
  },
];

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

        {/* Support Desks Card */}
        <div className="bg-white p-4 rounded-[16px] border border-[#DEDCD7] shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[13.5px] font-bold text-[#181818]">
              Assistance Desks
            </h3>
            <span className="text-[10.5px] font-semibold text-[#6B7280]">
              Support
            </span>
          </div>

          <div className="space-y-2.5">
            {ASSISTANCE_DESKS.map((desk) => {
              const Icon = desk.icon;
              return (
                <div
                  key={desk.id}
                  className="p-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-md ${desk.iconBoxClass} flex items-center justify-center shrink-0`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[12.5px] font-bold text-[#181818]">
                      {desk.title}
                    </span>
                  </div>
                  {desk.contacts.length > 0 ? (
                    <div className="space-y-1.5">
                      {desk.contacts.map((contact) => (
                        <div
                          key={`${desk.id}-${contact.phone}`}
                          className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-white border border-[#E5E7EB]"
                        >
                          <span className="text-[12px] font-semibold text-[#181818]">
                            {contact.name}
                          </span>
                          <a
                            href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#D92335] bg-[#FFF0F2] hover:bg-[#FFE4E8] border border-[#FCE8E8] px-2.5 py-1 rounded-full transition-colors shrink-0"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{contact.phone}</span>
                          </a>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-1 rounded-lg font-medium">
                      <Clock className="w-3 h-3 shrink-0 text-[#B45309]" />
                      <span>Details not available now</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
