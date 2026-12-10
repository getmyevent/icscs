'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  Building,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { EVENT_CONFIG } from '../../lib/eventConfig';

export const DelegateAccommodation: React.FC = () => {
  const router = useRouter();
  const { currentUser } = useStore();
  const acc = currentUser.accommodation;
  const allotmentStatus = acc?.allotmentStatus || 'PENDING';
  const isAllotted = allotmentStatus === 'ALLOTTED' || allotmentStatus === 'CONFIRMED';

  return (
    <div className="flex-1 bg-[#F8F7F4] flex flex-col h-full overflow-hidden select-none">
      {/* Top Fixed Header */}
      <div className="shrink-0 bg-[#F8F7F4] px-3 z-10">
        <div className="pt-4 pb-2 flex items-center justify-between">
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
              {EVENT_CONFIG.shortName} · STAY & VENUE
            </p>
            <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none">
              Accommodation
            </h1>
          </div>
          <button
            onClick={() => {
              if (typeof window !== 'undefined' && window.history.length > 1) {
                router.back();
              } else {
                router.push('/delegate/profile');
              }
            }}
            className="px-3.5 py-1.5 rounded-full bg-white border border-[#DEDCD7] text-[#181818] font-bold text-[11.5px] shadow-xs hover:bg-[#FAF9F5] active:scale-95 transition-all flex items-center gap-1 shrink-0 cursor-pointer"
            aria-label="Go Back"
          >
            <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Back</span>
          </button>
        </div>
      </div>

      {/* Main Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3.5 pt-1 pb-8 space-y-3.5 no-scrollbar">
        {/* Room Allotment Status Card */}
        <div className="bg-white rounded-2xl border border-[#DEDCD7] p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] flex items-center justify-center text-[#92400E]">
                <Building className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-[14.5px] font-bold text-[#181818] leading-tight">
                  Room Allotment Status
                </h3>
                <p className="text-[11px] text-[#6B7280]">
                  Conference Delegate Stay
                </p>
              </div>
            </div>
            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
              isAllotted
                ? 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]'
                : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
            }`}>
              {isAllotted ? allotmentStatus : 'Not Allotted'}
            </span>
          </div>

          {/* Delegate Details Grid */}
          <div className="grid grid-cols-2 gap-2 text-[11.5px] pt-1">
            <div className="bg-[#FAF9F5] p-2.5 rounded-xl border border-[#E5E7EB]">
              <span className="text-[#6B7280] block text-[10px] uppercase font-semibold">Guest Name</span>
              <span className="font-bold text-[#181818] truncate block mt-0.5">
                {currentUser.name || 'Delegate'}
              </span>
            </div>
            <div className="bg-[#FAF9F5] p-2.5 rounded-xl border border-[#E5E7EB]">
              <span className="text-[#6B7280] block text-[10px] uppercase font-semibold">Registration ID</span>
              <span className="font-bold text-[#181818] font-mono block mt-0.5">
                {currentUser.registrationId || '#ICSCS26-REG'}
              </span>
            </div>
            <div className="bg-[#FAF9F5] p-2.5 rounded-xl border border-[#E5E7EB]">
              <span className="text-[#6B7280] block text-[10px] uppercase font-semibold">Pass Type</span>
              <span className="font-bold text-[#181818] truncate block mt-0.5">
                {currentUser.ticketType || 'Delegate'}
              </span>
            </div>
            <div className="bg-[#FAF9F5] p-2.5 rounded-xl border border-[#E5E7EB]">
              <span className="text-[#6B7280] block text-[10px] uppercase font-semibold">Room Number</span>
              <span className={`block mt-0.5 ${acc?.roomNumber ? 'font-bold text-[#181818]' : 'font-medium text-[#9CA3AF] italic'}`}>
                {acc?.roomNumber || 'To be allotted'}
              </span>
            </div>
          </div>
          {acc?.notes && (
            <p className="text-[11px] text-[#4B5563] bg-[#FAF9F5] px-3 py-2 rounded-xl border border-[#E5E7EB]">
              {acc.notes}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
