'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Star,
  Users,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { EVENT_CONFIG, ALL_ORGANIZERS, OrganizerRecord } from '../../lib/eventConfig';

const matchesSearch = (member: OrganizerRecord, query: string): boolean => {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  return (
    member.name.toLowerCase().includes(q) ||
    member.company.toLowerCase().includes(q) ||
    member.designation.toLowerCase().includes(q) ||
    member.category.toLowerCase().includes(q) ||
    member.mobile.includes(q) ||
    member.email.toLowerCase().includes(q)
  );
};

const getRoleBadgeClasses = (category: string): string => {
  if (category === 'Patron') {
    return 'bg-[#FEF2F2] text-[#DC2626] border border-[#FEE2E2]';
  }
  if (category === 'Conference Chair' || category === 'Chairperson') {
    return 'bg-[#FEF2F2] text-[#DC2626] border border-[#FEE2E2]';
  }
  if (category.includes('Convener') || category.includes('Convenor')) {
    return 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]';
  }
  if (category.includes('Secretary')) {
    return 'bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]';
  }
  if (category.includes('Member')) {
    return 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]';
  }
  return 'bg-[#F1F5F9] text-[#475569]';
};

interface OrganizerCardProps {
  member: OrganizerRecord;
  isSaved: boolean;
  onSelect: (id: string) => void;
  onToggleSave: (id: string) => void;
  imageHeightClass?: string;
  subtitle?: string;
}

const OrganizerCard: React.FC<OrganizerCardProps> = ({
  member,
  isSaved,
  onSelect,
  onToggleSave,
  imageHeightClass = 'h-[112px]',
  subtitle,
}) => {
  const displaySubtitle =
    subtitle ?? ([member.designation, member.company].filter(Boolean).join(' · ') || member.company);

  return (
    <div
      onClick={() => onSelect(member.id)}
      className="bg-white rounded-[18px] border border-[#E5E7EB] p-2.5 shadow-xs hover:border-[#CBD5E1] transition-all cursor-pointer flex flex-col justify-between group active:scale-[0.99]"
    >
      <div>
        <div className={`relative w-full ${imageHeightClass} rounded-[14px] overflow-hidden bg-[#F8FAFC] border border-slate-100 flex items-center justify-center`}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(member.id);
            }}
            className="absolute top-1.5 left-1.5 w-6 h-6 rounded-full bg-white/90 backdrop-blur-2xs shadow-xs border border-gray-100 flex items-center justify-center transition-transform active:scale-90 z-10 cursor-pointer"
            title="Save Organizer"
          >
            <Star
              className={`w-3 h-3 ${
                isSaved ? 'fill-amber-400 text-amber-500' : 'text-[#9CA3AF]'
              }`}
            />
          </button>

          {member.avatar ? (
            <img
              src={member.avatar}
              alt={member.name}
              className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F8FAFC] to-[#EDF2F7] text-[#1E293B]">
              <span className="font-bold text-[15px] tracking-tight text-[#0F172A]">
                {member.name
                  .replace(/^(Prof\.|Dr\.)\s+/i, '')
                  .split(' ')
                  .filter(Boolean)
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)}
              </span>
              <span className="text-[9px] font-medium text-slate-500 mt-0.5">{member.company}</span>
            </div>
          )}
        </div>

        <div className="mt-2 px-0.5 min-w-0">
          <h4 className="text-[12.5px] sm:text-[13px] font-bold text-[#181818] leading-tight line-clamp-2 group-hover:text-[#D92335] transition-colors">
            {member.name}
          </h4>
          <p className="text-[11px] text-[#6B6B6B] line-clamp-2 mt-0.5 leading-snug">
            {displaySubtitle}
          </p>
        </div>
      </div>

      <div className="mt-2 px-0.5 flex items-center justify-between gap-1.5 flex-wrap">
        <span className={`inline-block text-[9px] font-semibold px-2 py-0.5 rounded-md truncate max-w-full ${getRoleBadgeClasses(member.category)}`}>
          {member.category}
        </span>

        {member.bioSketchUrl && (
          <a
            href={member.bioSketchUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-[#D92335] bg-[#FFF0F2] border border-[#FCE8E8] hover:bg-[#FFE4E8] px-2 py-0.5 rounded-md transition-colors"
          >
            <FileText className="w-2.5 h-2.5" />
            <span>Bio-sketch</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        )}
      </div>
    </div>
  );
};

export const DelegateOrganizers: React.FC = () => {
  const router = useRouter();
  const {
    setSelectedPersonId,
    savedPeopleIds,
    toggleSavePerson,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');

  const patrons = useMemo(() => ALL_ORGANIZERS.filter((o) => o.category === 'Patron'), []);
  const conferenceChairs = useMemo(() => ALL_ORGANIZERS.filter((o) => o.category === 'Conference Chair'), []);
  const conveners = useMemo(() => ALL_ORGANIZERS.filter((o) => o.category === 'Convener'), []);
  const committeeMembers = useMemo(
    () =>
      ALL_ORGANIZERS.filter(
        (o) => o.category !== 'Patron' && o.category !== 'Conference Chair' && o.category !== 'Convener'
      ),
    []
  );

  const filteredPatrons = useMemo(
    () => patrons.filter((m) => matchesSearch(m, searchQuery)),
    [searchQuery, patrons]
  );
  const filteredChairs = useMemo(
    () => conferenceChairs.filter((m) => matchesSearch(m, searchQuery)),
    [searchQuery, conferenceChairs]
  );
  const filteredConveners = useMemo(
    () => conveners.filter((m) => matchesSearch(m, searchQuery)),
    [searchQuery, conveners]
  );
  const filteredMembers = useMemo(
    () => committeeMembers.filter((m) => matchesSearch(m, searchQuery)),
    [searchQuery, committeeMembers]
  );

  const totalCount =
    filteredPatrons.length +
    filteredChairs.length +
    filteredConveners.length +
    filteredMembers.length;

  return (
    <div className="flex-1 min-h-0 bg-[#F8F7F4] flex flex-col h-full overflow-hidden select-none">
      {/* Top Header matching Schedule layout */}
      <div className="shrink-0 bg-[#F8F7F4] px-3 z-10">
        <div className="pt-4 pb-1">
          <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
            {EVENT_CONFIG.shortName} · COMMITTEE
          </p>
          <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none">
            Organizers
          </h1>
        </div>

        {/* Search Input */}
        <div className="relative mt-2 pb-1">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search organizers by name, role, or department..."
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

      {/* Main Content matching Speakers page layout */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-6 pt-2.5 space-y-2.5 no-scrollbar">
        {/* Count & Conference Pill Row */}
        <div className="flex items-center justify-between px-0.5">
          <div className="leading-tight">
            <span className="block text-[14px] font-bold text-[#181818]">
              {totalCount} Official
            </span>
            <span className="block text-[14px] font-bold text-[#181818]">
              Organizers
            </span>
          </div>

          <div className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] rounded-full px-3 py-1 text-[11px] font-semibold text-center leading-tight shadow-2xs">
            <div>ICSCS 2026</div>
            <div className="font-bold text-[9.5px] uppercase tracking-wider text-[#2563EB]">Organizing Team</div>
          </div>
        </div>

        {totalCount === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-[#F3F4F6] flex items-center justify-center mb-3">
              <Users className="w-7 h-7 text-[#9CA3AF]" />
            </div>
            <p className="text-[14px] font-bold text-[#374151]">No organizers found</p>
            <p className="text-[12px] text-[#6B7280] mt-1 max-w-[240px]">
              No organizers matching &quot;{searchQuery}&quot;. Try a different name or role.
            </p>
          </div>
        ) : (
          <>
            {/* 1. Patrons Section */}
            {filteredPatrons.length > 0 && (
              <div className="space-y-2">
                <div className="px-0.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">
                    Patrons
                  </span>
                  <span className="text-[10px] text-[#64748B]">Leadership</span>
                </div>
                <div className={`grid ${filteredPatrons.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
                  {filteredPatrons.map((patron) => (
                    <OrganizerCard
                      key={patron.id}
                      member={patron}
                      isSaved={savedPeopleIds.includes(patron.id)}
                      onSelect={setSelectedPersonId}
                      onToggleSave={toggleSavePerson}
                      imageHeightClass="h-[124px]"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 2. Conference Chairs Section */}
            {filteredChairs.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="px-0.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">
                    Conference Chairs
                  </span>
                  <span className="text-[10px] text-[#64748B]">
                    {filteredChairs.length} Chairs
                  </span>
                </div>
                <div className={`grid ${filteredChairs.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
                  {filteredChairs.map((chair) => (
                    <OrganizerCard
                      key={chair.id}
                      member={chair}
                      isSaved={savedPeopleIds.includes(chair.id)}
                      onSelect={setSelectedPersonId}
                      onToggleSave={toggleSavePerson}
                      imageHeightClass="h-[118px]"
                      subtitle={chair.company}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 3. Conveners Section */}
            {filteredConveners.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="px-0.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                    Conveners
                  </span>
                  <span className="text-[10px] text-[#64748B]">
                    {filteredConveners.length} Conveners
                  </span>
                </div>
                <div className={`grid ${filteredConveners.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
                  {filteredConveners.map((convener) => (
                    <OrganizerCard
                      key={convener.id}
                      member={convener}
                      isSaved={savedPeopleIds.includes(convener.id)}
                      onSelect={setSelectedPersonId}
                      onToggleSave={toggleSavePerson}
                      imageHeightClass="h-[118px]"
                      subtitle={convener.company}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 4. Organizing Committee Grid */}
            {filteredMembers.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="px-0.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#181818]">
                    Organizing Committee & Team
                  </span>
                  <span className="text-[10px] text-[#64748B]">
                    {filteredMembers.length} Members
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {filteredMembers.map((member) => (
                    <OrganizerCard
                      key={member.id}
                      member={member}
                      isSaved={savedPeopleIds.includes(member.id)}
                      onSelect={setSelectedPersonId}
                      onToggleSave={toggleSavePerson}
                      imageHeightClass="h-[105px]"
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
