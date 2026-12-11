'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { RECOMMENDED_PEOPLE_IDS } from '../../lib/mockData';
import { EVENT_CONFIG } from '../../lib/eventConfig';
import { Person } from '../../types';

export const DelegatePeople: React.FC = () => {
  const router = useRouter();
  const {
    attendees,
    setSelectedPersonId,
    viewSavedPeopleOnly,
    setViewSavedPeopleOnly,
    savedPeopleIds,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');

  // Strictly the curated people for People You Should Meet
  const baseList = useMemo(() => {
    if (viewSavedPeopleOnly) {
      return attendees.filter((p) => savedPeopleIds.includes(p.id));
    }
    return RECOMMENDED_PEOPLE_IDS.map((id) =>
      attendees.find((a) => a.id === id)
    ).filter(Boolean) as Person[];
  }, [attendees, viewSavedPeopleOnly, savedPeopleIds]);

  const [serverResults, setServerResults] = useState<Person[] | null>(null);

  React.useEffect(() => {
    if (!searchQuery.trim() || viewSavedPeopleOnly) {
      setServerResults(null);
      return;
    }
    const timer = setTimeout(() => {
      import('../../lib/api').then(({ api }) => {
        api.attendees.getAll({ query: searchQuery.trim() })
          .then((res) => {
            if (Array.isArray(res)) {
              setServerResults(res.map((a: any) => ({
                id: a.id,
                name: a.name,
                designation: a.designation || '',
                company: a.company || '',
                role: (
                  String(a.role || '').toLowerCase().includes('speaker') ? 'speaker' :
                  String(a.role || '').toLowerCase().includes('vip') ? 'vip' :
                  String(a.role || '').toLowerCase().includes('organizer') ? 'organizer_staff' :
                  'delegate'
                ) as any,
                avatar: (a.avatar && !String(a.avatar).startsWith('/images/')) ? a.avatar : (a.avatarUrl && !String(a.avatarUrl).startsWith('/images/')) ? a.avatarUrl : '',
                bio: a.bio || '',
                email: a.email || '',
                mobile: a.mobile || '',
                linkedin: a.linkedin || '',
                interests: a.interests || [],
                skills: a.skills || [],
                relevanceScore: a.relevanceScore || 0,
                privacy: a.privacy
                  ? {
                      preset: String(a.privacy.preset || '').toLowerCase() === 'open' ? 'Open' : 'Connections Only',
                      shareEmail: a.privacy.shareEmail ?? true,
                      sharePhone: a.privacy.sharePhone ?? false,
                      shareLinkedIn: a.privacy.shareLinkedIn ?? true,
                      shareTwitter: a.privacy.shareTwitter ?? false,
                    }
                  : { preset: 'Connections Only', shareEmail: true, sharePhone: false, shareLinkedIn: true, shareTwitter: false },
                checkedIn: Boolean(a.checkedIn),
                registrationId: a.registrationId || `#${a.id.slice(-4)}`,
                ticketType: a.ticketType || 'Delegate',
              })));
            }
          })
          .catch(() => setServerResults(null));
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, viewSavedPeopleOnly]);

  const displayedList = useMemo(() => {
    if (serverResults) return serverResults;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return baseList;

    return baseList.filter((person) => {
      return (
        person.name.toLowerCase().includes(q) ||
        person.company.toLowerCase().includes(q) ||
        person.designation.toLowerCase().includes(q) ||
        (person.interests && person.interests.some((i) => i.toLowerCase().includes(q))) ||
        (person.skills && person.skills.some((s) => s.toLowerCase().includes(q)))
      );
    });
  }, [baseList, searchQuery, serverResults]);

  return (
    <div className="flex-1 min-h-0 h-full bg-[#F8F7F4] select-none flex flex-col overflow-hidden">
      {/* Fixed Top Section: Header & Search matching reference mockup */}
      <div className="shrink-0 bg-[#F8F7F4] px-3 z-10">
        {/* Header */}
        <div className="pt-4 pb-1">
          {viewSavedPeopleOnly ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
                  {EVENT_CONFIG.shortName} · SAVED
                </p>
                <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none">
                  Saved People
                </h1>
              </div>
              <button
                onClick={() => {
                  setViewSavedPeopleOnly(false);
                  router.push('/delegate/profile');
                }}
                className="px-3.5 py-1.5 rounded-full bg-white border border-[#DEDCD7] text-[#181818] font-bold text-[11.5px] shadow-xs hover:bg-[#FAF9F5] active:scale-95 transition-all flex items-center gap-1 shrink-0"
              >
                <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Profile</span>
              </button>
            </div>
          ) : (
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
                {EVENT_CONFIG.shortName} · DIRECTORY
              </p>
              <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none">
                People
              </h1>
            </div>
          )}
        </div>

        {/* Search Bar matching reference mockup */}
        <div className="relative mt-3 pb-2">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-[18px] -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, company, or interest (e..."
            className="w-full h-11 bg-white border border-[#E2E8F0] rounded-2xl pl-10 pr-9 text-[13px] text-[#111827] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#D92335]/20 focus:border-[#D92335] shadow-2xs transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-[18px] -translate-y-1/2 text-[11px] font-bold text-[#64748B] hover:text-[#111827]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Content: Profile Cards matching reference mockup */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 no-scrollbar pb-6">
        <p className="text-[13px] font-bold text-[#64748B] px-0.5">
          {viewSavedPeopleOnly
            ? `${displayedList.length} Saved ${displayedList.length === 1 ? 'Person' : 'People'}`
            : `${displayedList.length} Attendees`}
        </p>

        {/* Attendees / Profiles List */}
        <div className="space-y-2.5">
          {displayedList.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-[22px] border border-[#E2E8F0]">
              <p className="text-xs font-semibold text-[#111827]">
                {viewSavedPeopleOnly ? 'No saved people yet' : 'No attendees found'}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">
                {viewSavedPeopleOnly
                  ? 'Explore the People directory and save profiles to view them here.'
                  : 'Try adjusting your search keywords.'}
              </p>
            </div>
          ) : (
            displayedList.map((person) => (
              <div
                key={person.id}
                onClick={() => setSelectedPersonId(person.id)}
                className="bg-white p-3.5 rounded-[22px] border border-[#E5E7EB] hover:border-[#CBD5E1] transition-all shadow-2xs cursor-pointer flex items-center justify-between gap-3.5 active:scale-[0.99] group"
              >
                <div className="flex items-center gap-3.5 overflow-hidden flex-1 min-w-0">
                  <div className="w-[52px] h-[52px] rounded-full overflow-hidden flex-shrink-0 border border-[#E5E7EB] shadow-2xs bg-[#F8FAFC]">
                    {person.avatar ? (
                      <img
                        src={person.avatar}
                        alt={person.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-bold text-[15px] text-[#111827] bg-[#F1F5F9]">
                        {person.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-[15.5px] font-bold text-[#111827] truncate leading-tight group-hover:text-[#D92335] transition-colors">
                      {person.name}
                    </h3>
                    <p className="text-[12.5px] text-[#64748B] font-normal truncate mt-1 leading-snug">
                      {person.designation ? `${person.designation} · ${person.company}` : person.company}
                    </p>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-[#94A3B8] stroke-[2] flex-shrink-0 transition-transform group-hover:translate-x-0.5" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
