'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Users } from 'lucide-react';
import { useStore } from '../../lib/store';
import { EVENT_CONFIG, CHIEF_GUEST, INVITED_SPEAKERS } from '../../lib/eventConfig';
import { Person } from '../../types';

export const DelegateSpeakers: React.FC = () => {
  const router = useRouter();
  const { setSelectedPersonId } = useStore();

  const [searchQuery, setSearchQuery] = useState('');

  const chiefGuest = CHIEF_GUEST as unknown as Person;
  const invitedSpeakers = INVITED_SPEAKERS as unknown as Person[];

  // Uniform speakers list: Chief Guest + all Invited Speakers in uniform 2-column grid
  const allSpeakers = useMemo(() => {
    return [chiefGuest, ...invitedSpeakers];
  }, [chiefGuest, invitedSpeakers]);

  const filteredSpeakers = useMemo(() => {
    if (!searchQuery.trim()) return allSpeakers;
    const q = searchQuery.toLowerCase();
    return allSpeakers.filter(
      (speaker) =>
        speaker.name.toLowerCase().includes(q) ||
        speaker.company.toLowerCase().includes(q) ||
        speaker.designation.toLowerCase().includes(q)
    );
  }, [searchQuery, allSpeakers]);

  const totalSpeakersCount = filteredSpeakers.length;

  return (
    <div className="flex-1 min-h-0 bg-[#F8F7F4] flex flex-col h-full overflow-hidden select-none">
      {/* Top Header matching Schedule layout */}
      <div className="shrink-0 bg-[#F8F7F4] px-3 z-10">
        <div className="pt-4 pb-1">
          <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
            {EVENT_CONFIG.shortName} · SPEAKERS
          </p>
          <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none">
            Speakers
          </h1>
        </div>

        {/* Search Input */}
        <div className="relative mt-2 pb-1">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search speakers by name, company, or institution..."
            className="w-full h-10 bg-white border border-[#E5E7EB] rounded-2xl pl-10 pr-9 text-[12.5px] text-[#181818] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#D92335]/20 focus:border-[#D92335] shadow-2xs transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#64748B] hover:text-[#181818]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Main Content matching reference mockup */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-6 pt-2.5 space-y-3 no-scrollbar">
        {/* Count & Conference Pill Row */}
        <div className="flex items-center justify-between px-0.5">
          <div className="leading-tight">
            <span className="block text-[14px] font-bold text-[#181818]">
              {totalSpeakersCount} Official
            </span>
            <span className="block text-[14px] font-bold text-[#181818]">
              Speakers
            </span>
          </div>

          <div className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] rounded-full px-3 py-1 text-[11px] font-semibold text-center leading-tight shadow-2xs">
            <div>ICSCS 2026</div>
            <div className="font-bold text-[9.5px] uppercase tracking-wider text-[#2563EB]">Key Speakers</div>
          </div>
        </div>

        {totalSpeakersCount === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-[#F3F4F6] flex items-center justify-center mb-3">
              <Users className="w-7 h-7 text-[#9CA3AF]" />
            </div>
            <p className="text-[14px] font-bold text-[#374151]">No speakers found</p>
            <p className="text-[12px] text-[#6B7280] mt-1 max-w-[240px]">
              No speakers matching &quot;{searchQuery}&quot;. Try a different name or institution.
            </p>
          </div>
        ) : (
          /* Uniform 2-Column Grid matching reference mockup */
          <div className="grid grid-cols-2 gap-3 pt-0.5">
            {filteredSpeakers.map((speaker) => (
              <div
                key={speaker.id}
                onClick={() => setSelectedPersonId(speaker.id)}
                className="bg-white rounded-[20px] border border-[#E5E7EB] p-2.5 shadow-xs hover:border-[#CBD5E1] transition-all cursor-pointer flex flex-col justify-between group active:scale-[0.99]"
              >
                <div>
                  {/* Photo Container */}
                  <div className="relative w-full aspect-[4/4.5] rounded-[16px] overflow-hidden bg-[#F1F5F9] border border-slate-100 flex items-center justify-center">
                    {/* LinkedIn badge on top right */}
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-[5px] bg-[#0077B5] text-white flex items-center justify-center shadow-xs z-10">
                      <span className="text-[10px] font-bold font-sans leading-none tracking-tighter">in</span>
                    </div>

                    {speaker.avatar ? (
                      <img
                        src={speaker.avatar}
                        alt={speaker.name}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#F1F5F9] font-bold text-xl text-[#111827]">
                        {speaker.name
                          .replace(/^(Prof\.|Dr\.)\s+/i, '')
                          .split(' ')
                          .filter(Boolean)
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)}
                      </div>
                    )}
                  </div>

                  {/* Speaker Name & Subtitle */}
                  <div className="mt-2.5 px-0.5 min-w-0">
                    <h3 className="text-[13px] sm:text-[13.5px] font-bold text-[#181818] leading-tight truncate group-hover:text-[#D92335] transition-colors">
                      {speaker.name}
                    </h3>
                    <p className="text-[11px] sm:text-[11.5px] text-[#6B7280] truncate mt-0.5 leading-snug">
                      {[speaker.designation, speaker.company].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
