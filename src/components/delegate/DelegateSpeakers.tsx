'use client';

import React, { useState, useMemo } from 'react';
import { Search, Star, Users } from 'lucide-react';
import { useStore } from '../../lib/store';
import { INITIAL_ATTENDEES } from '../../lib/mockData';
import { EVENT_CONFIG, INVITED_SPEAKERS, ALL_ORGANIZERS } from '../../lib/eventConfig';
import { Person, Session } from '../../types';

interface SpeakerEntry {
  key: string;
  code: string;
  codeNum: number;
  person: Person;
  isFallbackId: boolean;
  company: string;
  sessionTitle: string;
}

interface ProfileSpec {
  id: string;
  code: string;
  sessionTitle: string;
  fallbackName: string;
  fallbackCompany: string;
  fallbackTicketType: string;
}

const INAUGURAL_SPECS: ProfileSpec[] = [
  {
    id: 'oc-suhas-joshi',
    code: 'Patron · Inaugural',
    sessionTitle: 'Inaugural Address by Patrons (Directors)',
    fallbackName: 'Prof. Suhas S. Joshi',
    fallbackCompany: 'Director, IIT Indore',
    fallbackTicketType: 'Patron',
  },
  {
    id: 'oc-sunil-khare',
    code: 'Patron · Inaugural',
    sessionTitle: 'Inaugural Address by Patrons (Directors)',
    fallbackName: 'Prof. Sunil K. Khare',
    fallbackCompany: 'Director, IISER Kolkata',
    fallbackTicketType: 'Patron',
  },
  {
    id: 'oc-alakesh-bisai',
    code: 'Convener · Welcome',
    sessionTitle: 'Welcome by Conveners',
    fallbackName: 'Prof. Alakesh Bisai',
    fallbackCompany: 'IISER Kolkata',
    fallbackTicketType: 'Convener',
  },
  {
    id: 'oc-debayan-sarkar',
    code: 'Convener · Welcome',
    sessionTitle: 'Welcome by Conveners',
    fallbackName: 'Prof. Debayan Sarkar',
    fallbackCompany: 'IIT Indore',
    fallbackTicketType: 'Convener',
  },
  {
    id: 'oc-abhirup-datta',
    code: 'Inaugural Address',
    sessionTitle: 'Address by Chairs & Dean R&D',
    fallbackName: 'Prof. Abhirup Datta',
    fallbackCompany: 'Dean, R&D, IIT Indore',
    fallbackTicketType: 'Co-Convenor',
  },
];

const DIGNITARY_SPECS: ProfileSpec[] = [
  {
    id: 'spk-dr-sambit-patra',
    code: 'Special Address',
    sessionTitle: 'Sustainability in ‘VIKSHIT BHARAT 2047’',
    fallbackName: 'Dr. Sambit Patra',
    fallbackCompany: 'Honorable MP, Odisha',
    fallbackTicketType: 'Special Speaker',
  },
  {
    id: 'spk-vinod-k-singh',
    code: 'Dignitary',
    sessionTitle: 'Remarks by Distinguished Dignitaries',
    fallbackName: 'Vinod K. Singh',
    fallbackCompany: 'IIT Kanpur & President, NASI',
    fallbackTicketType: 'Distinguished Dignitary',
  },
  {
    id: 'spk-ashok-k-ganguli',
    code: 'Dignitary',
    sessionTitle: 'Remarks by Distinguished Dignitaries',
    fallbackName: 'Ashok K. Ganguli',
    fallbackCompany: 'Director, IISER Berhampur',
    fallbackTicketType: 'Distinguished Dignitary',
  },
  {
    id: 'spk-s-chandrasekaran',
    code: 'Dignitary',
    sessionTitle: 'Remarks by Distinguished Dignitaries',
    fallbackName: 'S. Chandrasekaran',
    fallbackCompany: 'IISc Bangalore',
    fallbackTicketType: 'Distinguished Dignitary',
  },
  {
    id: 'spk-sourav-pal',
    code: 'Dignitary',
    sessionTitle: 'Remarks by Distinguished Dignitaries',
    fallbackName: 'Sourav Pal',
    fallbackCompany: 'Ashoka University',
    fallbackTicketType: 'Distinguished Dignitary',
  },
  {
    id: 'spk-ganesh-pandey',
    code: 'Dignitary',
    sessionTitle: 'Remarks by Distinguished Dignitaries',
    fallbackName: 'Ganesh Pandey',
    fallbackCompany: 'BHU & Former Director, CBMR Lucknow',
    fallbackTicketType: 'Distinguished Dignitary',
  },
  {
    id: 'spk-hirendra-nath-ghosh',
    code: 'Dignitary',
    sessionTitle: 'Remarks by Distinguished Dignitaries',
    fallbackName: 'Hirendra Nath Ghosh',
    fallbackCompany: 'Director, NISER Bhubaneswar',
    fallbackTicketType: 'Distinguished Dignitary',
  },
  {
    id: 'spk-ramanuj-narayan',
    code: 'Dignitary · Chair 10A',
    sessionTitle: 'Remarks by Distinguished Dignitaries & Session 10A Chairperson',
    fallbackName: 'Ramanuj Narayan',
    fallbackCompany: 'Director, CSIR-IMMT Bhubaneswar',
    fallbackTicketType: 'Distinguished Dignitary',
  },
];

const CHAIR_SPECS: ProfileSpec[] = [
  {
    id: 'spk-subrata-ghosh-iacs',
    code: 'Chair · Session 1A',
    sessionTitle: 'Session 1A Chairperson',
    fallbackName: 'Prof. Subrata Ghosh',
    fallbackCompany: 'IACS Kolkata',
    fallbackTicketType: 'Chairperson',
  },
  {
    id: 'spk-raja-shunmugam',
    code: 'Chair · Session 1B',
    sessionTitle: 'Session 1B Chairperson',
    fallbackName: 'Prof. Raja Shunmugam',
    fallbackCompany: 'IISER Kolkata',
    fallbackTicketType: 'Chairperson',
  },
  {
    id: 'spk-shyamapada-banerjee',
    code: 'Chair · Session 16A',
    sessionTitle: 'Session 16A Chairperson',
    fallbackName: 'Shyamapada Banerjee',
    fallbackCompany: 'Sapala Organics Pvt. Ltd.',
    fallbackTicketType: 'Chairperson',
  },
];

const buildGroupEntries = (
  specs: ProfileSpec[],
  pool: Person[],
  keyPrefix: string
): SpeakerEntry[] =>
  specs.map((spec, idx) => {
    const resolved =
      pool.find((p) => p.id === spec.id) ||
      pool.find((p) => p.name.toLowerCase() === spec.fallbackName.toLowerCase());

    const person: Person = resolved || {
      id: spec.id,
      name: spec.fallbackName,
      designation: spec.code,
      company: spec.fallbackCompany,
      role: 'speaker',
      avatar: '',
      bio: spec.sessionTitle,
      interests: [],
      skills: [],
      email: '',
      mobile: '',
      privacy: { preset: 'Open', shareEmail: false, sharePhone: false, shareLinkedIn: true, shareTwitter: false },
      checkedIn: false,
      registrationId: `#${keyPrefix}-${idx + 1}`,
      ticketType: spec.fallbackTicketType,
    };

    return {
      key: `${keyPrefix}-${person.id}`,
      code: spec.code,
      codeNum: idx + 1,
      person,
      isFallbackId: !resolved,
      company: person.company || spec.fallbackCompany,
      sessionTitle: spec.sessionTitle,
    };
  });

const buildSpeakerEntries = (
  sessions: Session[],
  prefix: 'PL' | 'IL' | 'FT',
  pool: Person[]
): SpeakerEntry[] => {
  const regex = new RegExp(`^${prefix}[-\\s](\\d+):`);
  const entries: SpeakerEntry[] = [];

  for (const s of sessions) {
    const match = s.title.match(regex);
    if (!match) continue;

    const code = `${prefix}-${match[1]}`;
    const codeNum = parseInt(match[1], 10);
    const spkId = s.speakerId || (s.speakerIds && s.speakerIds[0]) || '';

    let resolved =
      (spkId ? pool.find((p) => p.id === spkId) : undefined) ||
      pool.find((p) => p.name.toLowerCase() === s.speakerName.toLowerCase());

    let isFallbackId = false;
    if (!resolved) {
      isFallbackId = true;
      resolved = {
        id: spkId || `fallback-${s.id}`,
        name: s.speakerName,
        designation: s.speakerDesignation || code,
        company: s.speakerCompany || '',
        role: 'speaker',
        avatar: '',
        bio: s.description || '',
        interests: [],
        skills: [],
        email: '',
        mobile: '',
        privacy: { preset: 'Open', shareEmail: false, sharePhone: false, shareLinkedIn: true, shareTwitter: false },
        checkedIn: false,
        registrationId: `#${code}`,
        ticketType: prefix === 'PL' ? 'Plenary Speaker' : prefix === 'IL' ? 'Invited Speaker' : 'Flash Talk',
      };
    }

    entries.push({
      key: `${code}-${resolved.id}`,
      code,
      codeNum,
      person: resolved,
      isFallbackId,
      company: s.speakerCompany || resolved.company || '',
      sessionTitle: s.title,
    });
  }

  return entries.sort((a, b) => a.codeNum - b.codeNum);
};

interface SpeakerCardProps {
  entry: SpeakerEntry;
  isSaved: boolean;
  onSelect: (entry: SpeakerEntry) => void;
  onToggleSave: (id: string) => void;
}

const SpeakerCard: React.FC<SpeakerCardProps> = ({
  entry,
  isSaved,
  onSelect,
  onToggleSave,
}) => {
  const { person, code, company } = entry;
  const subtitle = company ? `${code} · ${company}` : code;

  return (
    <div
      onClick={() => onSelect(entry)}
      className="bg-white rounded-[16px] border border-[#E5E7EB] p-2 shadow-xs hover:border-[#CBD5E1] transition-all cursor-pointer flex flex-col justify-between group active:scale-[0.99]"
    >
      <div>
        <div className="relative w-full h-[108px] rounded-[12px] overflow-hidden bg-[#F8FAFC] border border-slate-100 flex items-center justify-center">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(person.id);
            }}
            className="absolute top-1.5 left-1.5 w-6 h-6 rounded-full bg-white/90 backdrop-blur-2xs shadow-xs border border-gray-100 flex items-center justify-center transition-transform active:scale-90 z-10 cursor-pointer"
            title="Save Speaker"
          >
            <Star
              className={`w-3 h-3 ${
                isSaved ? 'fill-amber-400 text-amber-500' : 'text-[#9CA3AF]'
              }`}
            />
          </button>

          {person.avatar ? (
            <img
              src={person.avatar}
              alt={person.name}
              className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F8FAFC] to-[#EDF2F7] text-[#1E293B] px-1 text-center">
              <span className="font-bold text-[15px] tracking-tight text-[#0F172A]">
                {person.name
                  .replace(/^(Prof\.|Dr\.)\s+/i, '')
                  .split(' ')
                  .filter(Boolean)
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)}
              </span>
              <span className="text-[9px] font-medium text-slate-500 mt-0.5 truncate max-w-full">
                {company}
              </span>
            </div>
          )}
        </div>

        <div className="mt-1.5 px-0.5 min-w-0">
          <h4 className="text-[12px] font-bold text-[#181818] leading-tight line-clamp-2 group-hover:text-[#D92335] transition-colors">
            {person.name}
          </h4>
          <p
            className="text-[10px] sm:text-[10.5px] text-[#6B6B6B] truncate mt-0.5 leading-tight"
            title={subtitle}
          >
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};

export const DelegateSpeakers: React.FC = () => {
  const {
    sessions,
    attendees,
    setAttendees,
    setSelectedPersonId,
    savedPeopleIds,
    toggleSavePerson,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');

  const speakerPool = useMemo(
    () => [
      ...INITIAL_ATTENDEES,
      ...(INVITED_SPEAKERS as unknown as Person[]),
      ...(ALL_ORGANIZERS as unknown as Person[]),
      ...attendees,
    ],
    [attendees]
  );

  const plenarySpeakers = useMemo(
    () => buildSpeakerEntries(sessions, 'PL', speakerPool),
    [sessions, speakerPool]
  );
  const invitedSpeakers = useMemo(
    () => buildSpeakerEntries(sessions, 'IL', speakerPool),
    [sessions, speakerPool]
  );
  const flashTalkSpeakers = useMemo(
    () => buildSpeakerEntries(sessions, 'FT', speakerPool),
    [sessions, speakerPool]
  );
  const dignitarySpeakers = useMemo(
    () => buildGroupEntries(DIGNITARY_SPECS, speakerPool, 'DIG'),
    [speakerPool]
  );
  const inauguralSpeakers = useMemo(
    () => buildGroupEntries(INAUGURAL_SPECS, speakerPool, 'ING'),
    [speakerPool]
  );
  const chairSpeakers = useMemo(
    () => buildGroupEntries(CHAIR_SPECS, speakerPool, 'CHR'),
    [speakerPool]
  );

  const filterByQuery = (list: SpeakerEntry[]) => {
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (item) =>
        item.person.name.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.sessionTitle.toLowerCase().includes(q)
    );
  };

  const filteredDignitaries = useMemo(
    () => filterByQuery(dignitarySpeakers),
    [dignitarySpeakers, searchQuery]
  );
  const filteredInaugural = useMemo(
    () => filterByQuery(inauguralSpeakers),
    [inauguralSpeakers, searchQuery]
  );
  const filteredPlenary = useMemo(
    () => filterByQuery(plenarySpeakers),
    [plenarySpeakers, searchQuery]
  );
  const filteredInvited = useMemo(
    () => filterByQuery(invitedSpeakers),
    [invitedSpeakers, searchQuery]
  );
  const filteredFlash = useMemo(
    () => filterByQuery(flashTalkSpeakers),
    [flashTalkSpeakers, searchQuery]
  );
  const filteredChairs = useMemo(
    () => filterByQuery(chairSpeakers),
    [chairSpeakers, searchQuery]
  );

  const totalSpeakersCount =
    filteredDignitaries.length +
    filteredInaugural.length +
    filteredPlenary.length +
    filteredInvited.length +
    filteredFlash.length +
    filteredChairs.length;

  const handleSelectSpeaker = (entry: SpeakerEntry) => {
    if (!entry.isFallbackId && entry.person.id) {
      if (!attendees.some((a) => a.id === entry.person.id)) {
        setAttendees((prev) => [...prev, entry.person]);
      }
      setSelectedPersonId(entry.person.id);
    } else {
      setSelectedPersonId(entry.person.name);
    }
  };

  return (
    <div className="flex-1 min-h-0 bg-[#F8F7F4] flex flex-col h-full overflow-hidden select-none">
      {/* Top Header matching Organizers layout */}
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
            placeholder="Search speakers by name, code, or institution..."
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

      {/* Main Content matching Organizers layout */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-6 pt-2.5 space-y-3 no-scrollbar">
        {/* Count & Conference Pill Row */}
        <div className="flex items-center justify-between px-0.5">
          <div className="leading-tight">
            <span className="block text-[14px] font-bold text-[#181818]">
              {totalSpeakersCount} Official
            </span>
            <span className="block text-[14px] font-bold text-[#181818]">
              Profiles
            </span>
          </div>

          <div className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] rounded-full px-3 py-1 text-[11px] font-semibold text-center leading-tight shadow-2xs">
            <div>ICSCS 2026</div>
            <div className="font-bold text-[9.5px] uppercase tracking-wider text-[#2563EB]">
              Speakers &amp; Dignitaries
            </div>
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
          <>
            {[
              { title: 'Special Address & Dignitaries', color: 'text-[#B91C1C]', items: filteredDignitaries, topPad: '' },
              { title: 'Inaugural Address & Conveners', color: 'text-[#0F766E]', items: filteredInaugural, topPad: 'pt-1' },
              { title: 'Plenary Lectures', color: 'text-[#DC2626]', items: filteredPlenary, topPad: 'pt-1' },
              { title: 'Invited Lectures', color: 'text-[#1D4ED8]', items: filteredInvited, topPad: 'pt-1' },
              { title: 'Flash Talks', color: 'text-[#181818]', items: filteredFlash, topPad: 'pt-1' },
              { title: 'Session Chairpersons', color: 'text-[#6D28D9]', items: filteredChairs, topPad: 'pt-1' },
            ].map(
              (section) =>
                section.items.length > 0 && (
                  <div key={section.title} className={`space-y-2 ${section.topPad}`}>
                    <div className="px-0.5 flex items-center justify-between">
                      <span className={`text-[11px] font-bold uppercase tracking-wider ${section.color}`}>
                        {section.title}
                      </span>
                      <span className="text-[10px] text-[#64748B]">
                        {section.items.length} {section.items.length === 1 ? 'Profile' : 'Profiles'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {section.items.map((entry) => (
                        <SpeakerCard
                          key={entry.key}
                          entry={entry}
                          isSaved={savedPeopleIds.includes(entry.person.id)}
                          onSelect={handleSelectSpeaker}
                          onToggleSave={toggleSavePerson}
                        />
                      ))}
                    </div>
                  </div>
                )
            )}
          </>
        )}
      </div>
    </div>
  );
};
