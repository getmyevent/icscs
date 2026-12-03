'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  Building,
  MapPin,
  Calendar,
  Clock,
  ExternalLink,
  Info,
  ShieldCheck,
  User,
  Phone,
  Mail,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { EVENT_CONFIG } from '../../lib/eventConfig';

export const DelegateAccommodation: React.FC = () => {
  const router = useRouter();
  const { currentUser } = useStore();

  const venueGoogleMapsUrl =
    'https://www.google.com/maps/search/?api=1&query=Swosti+Chilika+Resort+Odagaon+Odisha';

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
            onClick={() => router.push('/delegate/profile')}
            className="px-3.5 py-1.5 rounded-full bg-white border border-[#DEDCD7] text-[#181818] font-bold text-[11.5px] shadow-xs hover:bg-[#FAF9F5] active:scale-95 transition-all flex items-center gap-1 shrink-0 cursor-pointer"
            aria-label="Back to Profile"
          >
            <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Profile</span>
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
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
              Not Allotted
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
              <span className="font-medium text-[#9CA3AF] italic block mt-0.5">
                To be allotted
              </span>
            </div>
          </div>
        </div>

        {/* Official Venue & Stay Details Card */}
        <div className="bg-white rounded-2xl border border-[#DEDCD7] p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-2 border-b border-[#F3F4F6] pb-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F0FDF4] border border-[#DCFCE7] flex items-center justify-center text-[#16A34A]">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-[14.5px] font-bold text-[#181818] leading-tight">
                Conference Venue & Resort
              </h3>
              <p className="text-[11px] text-[#6B7280]">
                Official Hospitality Partner
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-[15px] font-bold text-[#111827]">
              Swosti Chilika Resort
            </h4>
            <p className="text-[12px] text-[#4B5563] mt-1 leading-relaxed">
              Chilika Lake, Odagaon, Mandapar Sadar, Puri / Ganjam, Odisha – 761029, India
            </p>
          </div>

          {/* Stay Timeline */}
          <div className="grid grid-cols-2 gap-2 text-[11.5px] pt-1">
            <div className="bg-[#FAF9F5] p-2.5 rounded-xl border border-[#E5E7EB]">
              <div className="flex items-center gap-1.5 text-[#16A34A] font-semibold mb-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Check-in</span>
              </div>
              <p className="font-bold text-[#181818]">12 Dec 2026</p>
              <p className="text-[10.5px] text-[#6B7280] mt-0.5">From 12:00 PM</p>
            </div>
            <div className="bg-[#FAF9F5] p-2.5 rounded-xl border border-[#E5E7EB]">
              <div className="flex items-center gap-1.5 text-[#DC2626] font-semibold mb-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Check-out</span>
              </div>
              <p className="font-bold text-[#181818]">15 Dec 2026</p>
              <p className="text-[10.5px] text-[#6B7280] mt-0.5">Until 12:00 PM</p>
            </div>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 text-[11.5px] text-[#475569] space-y-1">
            <p className="font-semibold text-[#1E293B]">Resort Amenities Included:</p>
            <p>• Complimentary breakfast & conference buffet dining</p>
            <p>• High-speed Wi-Fi across guest rooms & conference halls</p>
            <p>• Access to lakeside promenade & wellness recreation</p>
          </div>
        </div>

        {/* Venue Google Maps Action Button at Bottom */}
        <div className="pt-1">
          <a
            href={venueGoogleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 bg-[#D92335] hover:bg-[#B51F32] active:scale-[0.98] text-white rounded-2xl text-[13.5px] font-bold flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
          >
            <MapPin className="w-4 h-4" />
            <span>Open Venue on Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <p className="text-center text-[11px] text-[#9CA3AF] mt-2">
            Swosti Chilika Resort · Direct GPS Navigation & Directions
          </p>
        </div>
      </div>
    </div>
  );
};
