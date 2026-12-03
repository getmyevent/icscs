'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Navigation, ExternalLink, Info } from 'lucide-react';
import { EVENT_CONFIG } from '../../lib/eventConfig';

const CAMPUS_LOCATIONS = [
  { id: 'main-hall', label: 'Main Auditorium', description: 'Inaugural ceremony & keynote lectures', color: 'bg-[#D92335]', textColor: 'text-white' },
  { id: 'lecture-hall', label: 'Conference Hall 1', description: 'Oral presentations & technical symposiums', color: 'bg-[#2563EB]', textColor: 'text-white' },
  { id: 'conference-hall', label: 'Exhibition Hall', description: 'Poster presentations & research exhibitions', color: 'bg-[#059669]', textColor: 'text-white' },
  { id: 'registration', label: 'Registration Desk', description: 'Delegate check-in, badges & conference kits', color: 'bg-[#FBBF24]', textColor: 'text-[#111827]' },
  { id: 'dining', label: 'Dining Hall', description: 'Breakfast, buffet lunch, tea breaks & banquet dinner', color: 'bg-[#8B5CF6]', textColor: 'text-white' },
  { id: 'resort-reception', label: 'Resort Reception', description: 'Main arrival lobby, transport & concierge desk', color: 'bg-[#6B7280]', textColor: 'text-white' },
];

export const DelegateMap: React.FC = () => {
  const router = useRouter();

  return (
    <div className="flex-1 min-h-0 bg-[#F8F7F4] flex flex-col h-full overflow-hidden select-none">
      {/* Top Fixed Header */}
      <div className="shrink-0 bg-[#F8F7F4] px-3 z-10">
        <div className="pt-4 pb-1">
          <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
            {EVENT_CONFIG.shortName} · VENUE
          </p>
          <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none">
            Venue Map
          </h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-4 pt-3.5 no-scrollbar">

        {/* Venue card */}
        <div className="bg-[#151D31] rounded-[18px] p-4 text-white">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[9.5px] font-bold tracking-widest text-[#38BDF8] uppercase">
                VENUE
              </span>
              <h2 className="text-[16px] font-bold mt-1">Swosti Chilika Resort</h2>
              <div className="flex items-start gap-1.5 mt-2 text-[12px] text-slate-300">
                <MapPin className="w-4 h-4 text-[#38BDF8] flex-shrink-0 mt-0.5" />
                <span>Chilika Lake, Odagaon, Mandapar Sadar,<br />Puri / Ganjam, Odisha – 761029, India</span>
              </div>
            </div>
          </div>

          <a
            href="https://maps.google.com/?q=Swosti+Chilika+Resort+Odisha"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center gap-2 text-[12px] font-semibold text-[#38BDF8] hover:text-white transition-colors"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Get directions on Google Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Pending map notice */}
        <div className="bg-[#FFF7ED] border border-[#FED7AA] rounded-[14px] px-4 py-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#C2410C] flex-shrink-0 mt-0.5" />
          <p className="text-[11.5px] font-medium text-[#9A3412] leading-snug">
            Detailed hall allocations and room assignments will be updated here once confirmed by the organizing committee.
          </p>
        </div>

        {/* Direct Navigation Box */}
        <a
          href="https://maps.google.com/?q=Swosti+Chilika+Resort+Odisha"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between bg-white border border-[#DEDCD7] hover:border-[#C4C2BD] active:scale-[0.99] p-3.5 rounded-[16px] shadow-xs transition-all group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#FFF0F2] text-[#D92335] flex items-center justify-center shrink-0">
              <Navigation className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold text-[#181818] leading-tight">Go to Swosti Chilika Resort</p>
              <p className="text-[11.5px] text-[#6B7280] mt-0.5 truncate">
                Open directly in Google Maps for live directions
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-[#D92335] text-white text-[12px] font-bold px-3.5 py-1.5 rounded-full shadow-xs shrink-0 group-hover:bg-[#B81D2C] transition-colors ml-2">
            <span>Open Map</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </div>
        </a>

        {/* Key locations */}
        <div>
          <h3 className="text-[14px] font-bold text-[#111827] mb-2.5 px-0.5">
            Key Conference Locations
          </h3>
          <div className="space-y-2">
            {CAMPUS_LOCATIONS.map((loc) => (
              <div
                key={loc.id}
                className="bg-white rounded-[12px] border border-[#E5E7EB] shadow-xs p-3 flex items-center gap-3"
              >
                <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${loc.color}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold text-[#111827] truncate">{loc.label}</p>
                  <p className="text-[11.5px] text-[#6B7280] mt-0.5 leading-snug">{loc.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Getting there */}
        <div className="bg-white rounded-[16px] border border-[#E5E7EB] shadow-xs p-4">
          <h3 className="text-[13.5px] font-bold text-[#111827] mb-2.5">Getting There</h3>
          <div className="space-y-2.5 text-[12px] text-[#374151]">
            <div>
              <p className="font-semibold text-[#111827]">✈ By Air</p>
              <p className="text-[#6B7280] mt-0.5">Biju Patnaik International Airport (BBI), Bhubaneswar · ~110 km via NH-16</p>
            </div>
            <div>
              <p className="font-semibold text-[#111827]">🚆 By Train</p>
              <p className="text-[#6B7280] mt-0.5">Balugaon Railway Station (BALU) · ~18 km / ~25 min to resort</p>
            </div>
            <div>
              <p className="font-semibold text-[#111827]">🚗 By Road</p>
              <p className="text-[#6B7280] mt-0.5">NH-16, Odagaon, Chilika. Resort entrance is scenic and well-signposted.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
