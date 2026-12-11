'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { EVENT_CONFIG, SCIV26_SPONSORS } from '../../lib/eventConfig';

export const DelegateSponsors: React.FC = () => {
  const router = useRouter();

  return (
    <div className="flex-1 min-h-0 bg-[#F8F7F4] flex flex-col h-full overflow-hidden select-none">
      {/* Top Fixed Header */}
      <div className="shrink-0 bg-[#F8F7F4] px-3 z-10">
        <div className="pt-4 pb-1">
          <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
            {EVENT_CONFIG.shortName} · SUPPORTERS
          </p>
          <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none">
            Supporters
          </h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-4 pt-3.5 no-scrollbar">

        {/* Conference Series Note */}
        <div className="bg-[#151D31] rounded-[18px] p-4 text-white">
          <span className="text-[9.5px] font-bold tracking-widest text-[#38BDF8] uppercase">
            ICSCS26 · IIT INDORE & IISER KOLKATA
          </span>
          <h2 className="text-[16px] font-bold mt-1 leading-snug">
            SUSTAINABILITY IN CHEMICAL SCIENCES
          </h2>
          <p className="text-[12px] text-slate-300 mt-0.5 font-medium">
            Tomorrow’s Innovation, Today’s Sustainability
          </p>
          <p className="text-[11.5px] text-slate-300 mt-2 leading-snug">
            Jointly organized by Department of Chemistry, IIT Indore & Department of Chemical Sciences, IISER Kolkata. Funded by UGC & ANRF-PAIR-SAKSHAM.
          </p>
        </div>

        {/* Supporting Organisations */}
        {SCIV26_SPONSORS.map((sponsor) => (
          <div
            key={sponsor.id}
            className="bg-white rounded-[16px] border border-[#E5E7EB] shadow-xs overflow-hidden"
          >
            {/* Tier label */}
            <div className="px-4 pt-3 pb-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D92335]">
                {sponsor.tier}
              </span>
            </div>

            <div className="p-4 flex items-center gap-4">
              {/* Logo */}
              <div className="w-16 h-16 rounded-[12px] bg-[#F9FAFB] border border-[#E5E7EB] flex items-center justify-center flex-shrink-0 overflow-hidden p-2">
                <img
                  src={sponsor.logo}
                  alt={sponsor.shortName}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="text-[14.5px] font-bold text-[#181818] leading-tight tracking-tight">
                  {sponsor.name}
                </h3>
                <p className="text-[11.5px] text-[#6B7280] mt-0.5 font-medium">
                  {sponsor.shortName}
                </p>

                {/* Visit link */}
                {sponsor.url && (
                  <a
                    href={sponsor.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#D92335] hover:underline"
                  >
                    <span>Visit website</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Conference series history */}
        <div className="bg-white rounded-[16px] border border-[#E5E7EB] shadow-xs p-4">
          <h3 className="text-[13.5px] font-bold text-[#111827] mb-3">
            Conference Series
          </h3>
          <div className="space-y-2">
            {[
              { edition: 'Sustainable Chemistry-I', year: 2023, venue: 'IIT Indore' },
              { edition: 'Sustainable Chemistry-II', year: 2024, venue: 'Kenilworth Resort, Goa' },
              { edition: 'Sustainable Chemistry-III', year: 2025, venue: 'IIT Indore' },
              { edition: 'Sustainable Chemistry-IV', year: 2026, venue: 'Swosti Chilika Resort, Odisha · 12–15 Dec', current: true },
            ].map((item) => (
              <div
                key={item.edition}
                className={`flex items-center justify-between px-3 py-2 rounded-[10px] ${
                  (item as any).current
                    ? 'bg-[#FFF0F2] border border-[#FCE8E8]'
                    : 'bg-[#F9FAFB] border border-[#F3F4F6]'
                }`}
              >
                <div>
                  <p className={`text-[12.5px] font-bold ${(item as any).current ? 'text-[#D92335]' : 'text-[#374151]'}`}>
                    {item.edition}
                  </p>
                  <p className="text-[11px] text-[#6B7280]">{item.venue}</p>
                </div>
                <span className={`text-[12px] font-bold ${(item as any).current ? 'text-[#D92335]' : 'text-[#9CA3AF]'}`}>
                  {item.year}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Official website link */}
        <a
          href="https://iitichemcon.iiti.ac.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#151D31] text-white rounded-[14px] text-[13.5px] font-bold shadow-sm hover:bg-[#1A2540] transition-colors"
        >
          <span>Visit Official Conference Website</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
};
