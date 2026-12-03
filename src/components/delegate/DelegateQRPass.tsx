'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'react-qr-code';
import { useStore } from '../../lib/store';
import { ShieldCheck, Calendar, MapPin } from 'lucide-react';
import { EVENT_CONFIG } from '../../lib/eventConfig';

export const DelegateQRPass: React.FC = () => {
  const router = useRouter();
  const { currentUser } = useStore();

  const qrPayload = JSON.stringify({
    eventId: EVENT_CONFIG.eventId,
    delegateId: currentUser.id,
    registrationId: currentUser.registrationId,
    name: currentUser.name,
    ticketType: currentUser.ticketType,
  });

  return (
    <div className="flex-1 min-h-0 h-full bg-[#F8F7F4] select-none flex flex-col overflow-hidden">
      {/* Fixed top header wrapper matching Agenda (Schedule) design system */}
      <div className="shrink-0 bg-[#F8F7F4] px-3 z-10">
        <div className="pt-4 pb-1">
          <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
            {EVENT_CONFIG.shortName} · BADGE
          </p>
          <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none">
            My Badge
          </h1>
        </div>
      </div>

      {/* Main card viewport - balanced with equal padding from My Badge heading and floating scanner button */}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-4 pb-4 overflow-hidden">
        {/* Conference badge card - increased height */}
        <div className="w-full max-w-[340px] rounded-[22px] overflow-hidden shadow-lg border border-[#1A2540]/20 bg-white flex flex-col flex-shrink">
          {/* Dark navy header */}
          <div className="bg-[#151D31] px-4 pt-4 pb-3.5 flex-shrink-0">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[9.5px] font-bold tracking-widest text-[#38BDF8] bg-white/10 px-2.5 py-0.5 rounded border border-white/10">
                {EVENT_CONFIG.eventId}
              </span>
              <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#4ADE80] bg-green-900/30 border border-green-700/30 px-2.5 py-0.5 rounded-full">
                <ShieldCheck className="w-2.5 h-2.5" />
                <span>VALID PASS</span>
              </div>
            </div>

            <h2 className="text-[15.5px] font-bold text-white leading-tight tracking-tight">
              SUSTAINABLE CHEMISTRY <span className="text-[#38BDF8]">- IV</span>
            </h2>
            <p className="text-[11px] text-slate-300 mt-0.5">
              International Conference on Sustainable Chemistry
            </p>

            <div className="mt-2.5 space-y-1.5 text-[11px] text-[#94A3B8]">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#38BDF8] flex-shrink-0" />
                <span>11–13 December 2026</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#38BDF8] flex-shrink-0" />
                <span className="truncate">{EVENT_CONFIG.location}</span>
              </div>
            </div>
          </div>

          {/* White QR area */}
          <div className="bg-white px-4 pt-4 pb-4 flex flex-col items-center flex-shrink">
            {/* Delegate identity */}
            <div className="text-center w-full">
              <h3 className="text-[16px] font-bold text-[#181818] tracking-tight leading-snug truncate">
                {currentUser.name || 'Delegate'}
              </h3>
              <p className="text-[12px] text-[#4B5563] mt-0.5 leading-tight truncate">
                {[currentUser.designation, currentUser.company].filter(Boolean).join(' · ') || 'Delegate'}
              </p>
            </div>

            {/* QR Code */}
            <div className="mt-3 flex items-center justify-center">
              <div className="w-[176px] h-[176px] rounded-[18px] overflow-hidden border border-[#E5E7EB] flex items-center justify-center p-2.5 shadow-2xs bg-white">
                <QRCode
                  value={qrPayload}
                  size={156}
                  bgColor="#FFFFFF"
                  fgColor="#181818"
                  style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
                />
              </div>
            </div>

            {/* Delegate text visible below the QR */}
            <div className="mt-3 flex items-center justify-center">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#D92335] bg-[#FFF0F2] border border-[#FCE8E8] px-3.5 py-0.5 rounded-full">
                {currentUser.ticketType || 'Delegate'}
              </span>
            </div>
          </div>

          {/* Bottom strip */}
          <div className="bg-[#F9FAFB] border-t border-[#E5E7EB] px-4 py-2.5 text-center flex-shrink-0">
            <p className="text-[9.5px] text-[#9CA3AF] font-medium leading-tight">
              Organised by Dept. of Chemistry, IIT Indore
            </p>
            <p className="text-[9px] text-[#9CA3AF] font-medium leading-tight mt-0.5">
              Powered by GetMyEvent
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
