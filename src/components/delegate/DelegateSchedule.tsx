'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Compass,
  ExternalLink,
  FileText,
  Globe,
  MapPin,
  Music,
  Sparkles,
  Utensils,
} from 'lucide-react';

import { useStore } from '../../lib/store';
import { INITIAL_ATTENDEES, INITIAL_SESSIONS } from '../../lib/mockData';
import { EVENT_CONFIG, INVITED_SPEAKERS, ALL_ORGANIZERS, DEMO_POSTERS } from '../../lib/eventConfig';
import { Session, Person } from '../../types';

const getSessionImage = (session: Session) => {
  const stageImages = [
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=2000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=2069&auto=format&fit=crop',
  ];
  const charCode = session.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return stageImages[charCode % stageImages.length];
};

const parseTime = (timeRange: string) => {
  if (!timeRange) return { start: 'TBD', end: '' };
  const parts = timeRange.split(/[–—-]/);
  if (parts.length >= 2) {
    const start = parts[0].trim().replace(/\s*(AM|PM)/i, '');
    const end = parts[1].trim().replace(/\s*(AM|PM)/i, '');
    return { start, end };
  }
  if (timeRange.toLowerCase().includes('onwards')) {
    const parts = timeRange.split(' ');
    return { start: parts[0].trim().replace(/\s*(AM|PM)/i, ''), end: 'Onwards' };
  }
  return { start: timeRange.trim(), end: '' };
};

const isBreakSession = (session: Session) => {
  const track = (session.track || '').toLowerCase();
  if (track === 'break' || track === 'excursion' || track === 'social & dining' || track === 'community' || track === 'departure') {
    return true;
  }
  const t = session.title.toLowerCase();
  return (
    t.includes('registration') ||
    t.includes('high tea') ||
    /\btea\b/.test(t) ||
    t.includes('coffee') ||
    t.includes('lunch') ||
    /\bbreak\b/.test(t) ||
    t.includes('mixer') ||
    t.includes('banquet') ||
    t.includes('dinner') ||
    t.includes('boating') ||
    t.includes('bird watching') ||
    t.includes('group photo') ||
    t.includes('sightseeing') ||
    t.includes('departure') ||
    t === 'networking'
  );
};

const getBreakIcon = (title: string) => {
  const t = title.toLowerCase();
  if (t.includes('sightseeing') || t.includes('boating') || t.includes('bird')) {
    return <Compass className="w-4 h-4 text-[#B45309]" />;
  }
  if (t.includes('group photo')) {
    return <Sparkles className="w-4 h-4 text-[#B45309]" />;
  }
  if (t.includes('departure')) {
    return <ArrowRight className="w-4 h-4 text-[#B45309]" />;
  }
  if (t.includes('cultural') || t.includes('dinner') || t.includes('gala') || t.includes('mixer') || t.includes('banquet')) {
    return <Music className="w-4 h-4 text-[#B45309]" />;
  }
  if (/\btea\b/.test(t) || t.includes('coffee')) {
    return <Coffee className="w-4 h-4 text-[#B45309]" />;
  }
  return <Utensils className="w-4 h-4 text-[#B45309]" />;
};

export const DelegateSchedule: React.FC = () => {
  const router = useRouter();
  const {
    sessions,
    attendees,
    setAttendees,
    selectedPersonId,
    setSelectedPersonId,
    toggleBookmarkSession,
    selectedSessionId,
    setSelectedSessionId,
    currentUser,
    scheduleSubTab,
    setScheduleSubTab,
    scheduleActiveDay,
    setScheduleActiveDay,
    scheduleActiveHall,
    setScheduleActiveHall,
    setActiveDelegateTab,
    sessionBackTab,
    setSessionBackTab,
  } = useStore();

  const activeTab = scheduleSubTab;
  const setActiveTab = setScheduleSubTab;
  const activeDay = scheduleActiveDay;
  const setActiveDay = setScheduleActiveDay;
  const activeHall = scheduleActiveHall;
  const setActiveHall = setScheduleActiveHall;
  const [detailSubTab, setDetailSubTab] = useState<'overview' | 'speaker'>('overview');

  // Auto-switch to day with saved sessions only if current day has none saved
  useEffect(() => {
    if (activeTab === 'saved') {
      const currentDayHasSaved = sessions.some((s) => s.day === activeDay && s.isBookmarked);
      if (currentDayHasSaved) return;
      const firstSavedDay = [1, 2, 3, 4].find((d) =>
        sessions.some((s) => s.day === d && s.isBookmarked)
      );
      if (firstSavedDay) {
        setActiveDay(firstSavedDay);
      }
    }
  }, [activeTab, activeDay, sessions, setActiveDay]);

  // Helper to resolve all distinct speaker profiles for a session
  const resolveSessionSpeakers = (session: Session): Person[] => {
    if (!session) return [];

    const configSpeakers = [...INVITED_SPEAKERS] as unknown as Person[];
    const speakerPool = [
      ...INITIAL_ATTENDEES,
      ...configSpeakers,
      ...(ALL_ORGANIZERS as unknown as Person[]),
      ...attendees,
    ];

    const enrichSpeaker = (spk: Person): Person => {
      const cfgMatch = configSpeakers.find(
        (c) => c.id === spk.id || c.name.toLowerCase() === spk.name.toLowerCase()
      );
      if (!cfgMatch) return spk;
      return {
        ...cfgMatch,
        ...spk,
        talkTitle: spk.talkTitle || cfgMatch.talkTitle,
        abstract: spk.abstract || cfgMatch.abstract,
        positionsHeld: spk.positionsHeld?.length ? spk.positionsHeld : cfgMatch.positionsHeld,
        researchInterests: spk.researchInterests?.length ? spk.researchInterests : cfgMatch.researchInterests,
        awardsHonours: spk.awardsHonours?.length ? spk.awardsHonours : cfgMatch.awardsHonours,
        otherInfo: spk.otherInfo || cfgMatch.otherInfo,
        homepage: spk.homepage || cfgMatch.homepage,
        department: spk.department || cfgMatch.department,
        affiliation: spk.affiliation || cfgMatch.affiliation,
      };
    };

    const baseSession = INITIAL_SESSIONS.find((s) => s.id === session.id);
    const effectiveSpeakerIds =
      session.speakerIds && session.speakerIds.length > 0
        ? session.speakerIds
        : baseSession?.speakerIds;
    const effectiveSpeakerId = session.speakerId || baseSession?.speakerId;

    if (effectiveSpeakerIds && effectiveSpeakerIds.length > 0) {
      const matched = effectiveSpeakerIds
        .map((id) => speakerPool.find((a) => a.id === id))
        .filter(Boolean)
        .map((s) => enrichSpeaker(s as Person));
      if (matched.length > 0) return matched;
    }

    if (effectiveSpeakerId) {
      const single = speakerPool.find((a) => a.id === effectiveSpeakerId);
      if (single) return [enrichSpeaker(single)];
    }

    if (session.speakerName) {
      const rawNames = session.speakerName
        .split(/[,&]/)
        .map((n) => n.trim().replace(/^and\s+/i, ''))
        .filter(
          (n) =>
            n.length > 1 &&
            !n.toLowerCase().includes('committee') &&
            !n.toLowerCase().includes('panel') &&
            !n.toLowerCase().includes('ensemble') &&
            !n.toLowerCase().includes('all delegates') &&
            !n.toLowerCase().includes('all dignitaries') &&
            !n.toLowerCase().includes('conveners & chairs')
        );

      const found: Person[] = [];
      for (const name of rawNames) {
        const norm = name.toLowerCase();
        const match = speakerPool.find(
          (a) =>
            a.name.toLowerCase() === norm ||
            a.name.toLowerCase().includes(norm) ||
            norm.includes(a.name.toLowerCase())
        );
        if (match && !found.some((f) => f.id === match.id)) {
          found.push(enrichSpeaker(match));
        } else if (!match) {
          // Always create an individual speaker card per name rather than combining speakers
          const slug = norm.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          found.push({
            id: `spk-${slug}`,
            name,
            designation: session.speakerDesignation || 'Speaker',
            company: session.speakerCompany || 'ICSCS 2026',
            role: 'speaker',
            avatar: '',
            bio: `${name} is a speaker at ICSCS 2026.`,
            interests: ['Sustainable Chemistry', 'Green Chemistry'],
            skills: [],
            email: '',
            mobile: '',
            privacy: {
              preset: 'Connections Only',
              shareEmail: false,
              sharePhone: false,
              shareLinkedIn: true,
              shareTwitter: false,
            },
            checkedIn: false,
            ticketType: 'Speaker',
            registrationId: `#SPK-${slug.slice(0, 4).toUpperCase()}`,
          } as Person);
        }
      }
      if (found.length > 0) return found;
    }

    return [];
  };

  // If a session is selected, render Session Detail Screen (excluding breaks/informational slots)
  const activeSession = sessions.find((s) => s.id === selectedSessionId && !isBreakSession(s));

  // Day filter counts
  const daySessions = sessions.filter((s) => s.day === activeDay);
  const daySavedSessions = daySessions.filter((s) => s.isBookmarked);
  const totalSavedSessions = sessions.filter((s) => s.isBookmarked);

  // Filter sessions by Day, Hall, and Tab
  const filteredSessions = sessions.filter((s) => {
    if (s.day !== activeDay) return false;
    if (activeTab === 'saved' && !s.isBookmarked) return false;
    const track = s.track || '';
    if (activeHall === 'hall1' && track.includes('Hall 2')) return false;
    if (activeHall === 'hall2' && track.includes('Hall 1')) return false;
    return true;
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo(0, 0);
    }
  }, [selectedSessionId, activeTab, activeDay]);

  // If viewing session detail
  if (activeSession) {
    const sessionSpeakers = resolveSessionSpeakers(activeSession);

    return (
      <div ref={scrollRef} className="flex-1 bg-[#F8F7F4] select-none overflow-y-auto pb-4">
        {/* Stage Hero Image Section */}
        <div
          className="relative h-[210px] w-full bg-cover bg-center overflow-hidden flex flex-col justify-between p-3 select-none"
          style={{
            backgroundImage: `url("${getSessionImage(activeSession)}")`,
          }}
        >
          {/* Multi-stop gradient overlay for crisp text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/35 pointer-events-none" />

          {/* Top Bar with round back button and bookmark */}
          <div className="relative z-10 flex items-center justify-between">
            <button
              onClick={() => {
                setSelectedSessionId(null);
                if (typeof window !== 'undefined' && window.history.length > 1) {
                  router.back();
                } else {
                  router.push('/delegate/agenda/allsessions');
                }
              }}
              className="w-10 h-10 rounded-full bg-black/45 backdrop-blur-md border border-white/20 flex items-center justify-center text-white active:scale-95 transition-all shadow-md"
              aria-label="Back"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleBookmarkSession(activeSession.id)}
                className="w-10 h-10 rounded-full bg-black/45 backdrop-blur-md border border-white/20 flex items-center justify-center text-white active:scale-95 transition-all shadow-md"
                aria-label={activeSession.isBookmarked ? 'Saved to schedule' : 'Save session'}
              >
                {activeSession.isBookmarked ? (
                  <BookmarkCheck className="w-5 h-5 text-[#DC2626] fill-[#DC2626]" />
                ) : (
                  <Bookmark className="w-5 h-5 text-white" />
                )}
              </button>

              {activeSession.status === 'live' && (
                <span className="bg-[#DCFCE7] text-[#166534] font-bold text-[12px] px-3 py-1.5 rounded-lg shadow-sm tracking-wider uppercase backdrop-blur-sm animate-pulse">
                  LIVE NOW
                </span>
              )}
            </div>
          </div>

          {/* Bottom Time & Hall Location only */}
          <div className="relative z-10 pt-2 space-y-1">
            <p className="text-[13px] font-semibold text-white/90 tracking-wide">
              {activeSession.timeRange}
            </p>
            <h1 className="text-[19px] font-serif font-bold text-white tracking-tight leading-snug flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <span>{activeSession.room || 'Main Hall'}</span>
            </h1>
          </div>
        </div>

        {/* 2 Detail Tabs: Overview | Speaker(s) */}
        <div className="bg-white border-b border-[#E5E7EB] grid grid-cols-2 sticky top-0 z-20 shadow-xs">
          {[
            { id: 'overview' as const, label: 'Overview' },
            {
              id: 'speaker' as const,
              label: sessionSpeakers.length > 1 ? `Speakers · ${sessionSpeakers.length}` : 'Speaker',
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setDetailSubTab(tab.id);
              }}
              className={`text-[13px] transition-all flex items-center justify-center relative ${
                detailSubTab === tab.id
                  ? 'font-bold text-[#111827]'
                  : 'font-medium text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <span className="relative py-3 inline-flex items-center justify-center">
                <span>{tab.label}</span>
                {detailSubTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#DC2626] rounded-full" />
                )}
              </span>
            </button>
          ))}
        </div>

        {/* Tab Content Body */}
        <div className="px-3 pt-3 space-y-3">
          {/* TAB 1: OVERVIEW (SESSION TITLE + SUMMARY + FULL RESEARCH ABSTRACT + SPEAKER DETAILS) */}
          {detailSubTab === 'overview' && (
            <div className="space-y-3 text-xs">
              <div className="bg-white p-3.5 rounded-[16px] border border-[#E5E7EB] space-y-3 shadow-xs">
                <div className="pb-2.5 border-b border-[#E5E7EB]">
                  {activeSession.track && (
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#DC2626] mb-1">
                      {activeSession.track}
                    </p>
                  )}
                  <h2 className="text-[15.5px] font-serif font-bold text-[#111827] leading-snug">
                    {activeSession.title}
                  </h2>
                </div>

                <div>
                  <h3 className="font-bold text-[#111827] mb-1.5 uppercase tracking-wider text-[11px]">
                    Session Overview
                  </h3>
                  <p className="text-[#4B5563] leading-relaxed text-[12.5px]">
                    {activeSession.description}
                  </p>
                </div>

                {sessionSpeakers.map((spk, sIdx) => {
                  const spkNorm = spk.name.replace(/^(Prof\.|Dr\.)\s+/i, '').toLowerCase();
                  const matchingPoster = DEMO_POSTERS.find((p) => {
                    const pNorm = p.presentingAuthor.replace(/^(Prof\.|Dr\.)\s+/i, '').toLowerCase();
                    return (
                      pNorm === spkNorm ||
                      (spk.talkTitle && p.title.toLowerCase() === spk.talkTitle.toLowerCase())
                    );
                  });
                  const abstractText = spk.abstract || matchingPoster?.abstract || '';
                  const docUrl = (spk as any).bioSketchUrl || matchingPoster?.pdfUrl || '';
                  const hasExtraBio =
                    Boolean(spk.department) ||
                    Boolean(spk.homepage) ||
                    Boolean(spk.positionsHeld && spk.positionsHeld.length > 0) ||
                    Boolean(spk.researchInterests && spk.researchInterests.length > 0) ||
                    Boolean(spk.awardsHonours && spk.awardsHonours.length > 0) ||
                    Boolean(spk.otherInfo);

                  if (!abstractText && !spk.talkTitle && !docUrl && !hasExtraBio) return null;

                  return (
                    <div
                      key={spk.id || sIdx}
                      className="pt-3 border-t border-[#E5E7EB] space-y-3"
                    >
                      {spk.talkTitle && !activeSession.title.toLowerCase().includes(spk.talkTitle.toLowerCase()) && (
                        <div>
                          <h4 className="font-bold text-[#111827] mb-1 uppercase tracking-wider text-[10.5px]">
                            Talk Title
                          </h4>
                          <p className="text-[#181818] font-semibold text-[12.5px] leading-snug">
                            {spk.talkTitle}
                          </p>
                        </div>
                      )}

                      {abstractText && (
                        <div>
                          <h4 className="font-bold text-[#111827] mb-1.5 uppercase tracking-wider text-[11px]">
                            Research Abstract{sessionSpeakers.length > 1 ? ` — ${spk.name}` : ''}
                          </h4>
                          <ul className="space-y-1.5 text-[#374151] text-[12px] leading-relaxed bg-[#FAF9F5] p-3 rounded-xl border border-[#E5E7EB]">
                            {abstractText
                              .split('\n')
                              .map((line) => line.trim())
                              .filter(Boolean)
                              .map((point, pIdx) => (
                                <li key={pIdx} className="flex items-start gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] mt-1.5 flex-shrink-0" />
                                  <span>{point}</span>
                                </li>
                              ))}
                          </ul>
                        </div>
                      )}

                      {(spk.researchInterests && spk.researchInterests.length > 0) && (
                        <div>
                          <h4 className="font-bold text-[#111827] mb-1.5 uppercase tracking-wider text-[10.5px]">
                            Research Interests
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {spk.researchInterests.map((interest, iIdx) => (
                              <span
                                key={iIdx}
                                className="inline-block text-[11px] font-medium text-[#181818] bg-[#F3F4F6] border border-[#E5E7EB] px-2.5 py-0.5 rounded-md"
                              >
                                {interest}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {(spk.positionsHeld && spk.positionsHeld.length > 0) && (
                        <div>
                          <h4 className="font-bold text-[#111827] mb-1.5 uppercase tracking-wider text-[10.5px]">
                            Positions Held
                          </h4>
                          <ul className="space-y-1 text-[#4B5563] text-[11.5px]">
                            {spk.positionsHeld.map((pos, pIdx) => (
                              <li key={pIdx} className="flex items-start gap-1.5 leading-snug">
                                <span className="text-[#9CA3AF] shrink-0 font-bold">•</span>
                                <span>{pos}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {(spk.awardsHonours && spk.awardsHonours.length > 0) && (
                        <div>
                          <h4 className="font-bold text-[#111827] mb-1.5 uppercase tracking-wider text-[10.5px]">
                            Awards &amp; Honours
                          </h4>
                          <ul className="space-y-1 text-[#4B5563] text-[11.5px]">
                            {spk.awardsHonours.map((award, aIdx) => (
                              <li key={aIdx} className="flex items-start gap-1.5 leading-snug">
                                <span className="text-[#9CA3AF] shrink-0 font-bold">•</span>
                                <span>{award}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {spk.otherInfo && (
                        <div>
                          <h4 className="font-bold text-[#111827] mb-1 uppercase tracking-wider text-[10.5px]">
                            Additional Information
                          </h4>
                          <p className="text-[#4B5563] leading-relaxed text-[12px]">
                            {spk.otherInfo}
                          </p>
                        </div>
                      )}

                      {(spk.homepage || docUrl) && (
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          {spk.homepage && (
                            <a
                              href={spk.homepage}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#181818] hover:text-[#DC2626] hover:underline"
                            >
                              <Globe className="w-3.5 h-3.5" />
                              <span>Speaker Homepage</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {docUrl && (
                            <a
                              href={docUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#DC2626] hover:underline"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Abstract &amp; Bio-sketch File</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {activeSession.takeaways && activeSession.takeaways.length > 0 && (
                  <div className="pt-2 border-t border-[#E5E7EB]">
                    <h3 className="font-bold text-[#111827] mb-2 uppercase tracking-wider text-[11px]">
                      Key Takeaways & Highlights
                    </h3>
                    <ul className="space-y-1.5 text-[#4B5563] text-[12px]">
                      {activeSession.takeaways.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] mt-1.5 flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: SPEAKERS - CLICKABLE TO OPEN FULL PROFILE, NO DESCRIPTION IN LIST */}
          {detailSubTab === 'speaker' && (
            <div className="space-y-2.5">
              {sessionSpeakers.length === 0 ? (
                <div className="bg-white p-6 rounded-[16px] border border-[#E5E7EB] text-center text-xs text-[#6B7280]">
                  No speaker profiles published for this session.
                </div>
              ) : (
                sessionSpeakers.map((spk, idx) => (
                  <div
                    key={spk.id || idx}
                    onClick={() => {
                      if (spk.id) {
                        if (!attendees.some((a) => a.id === spk.id)) {
                          setAttendees((prev) => [...prev, spk]);
                        }
                        setSelectedPersonId(spk.id);
                      } else if (spk.name) {
                        setSelectedPersonId(spk.name);
                      }
                    }}
                    className="group bg-white p-3 sm:p-3.5 rounded-[16px] border border-[#E5E7EB] hover:border-[#DC2626]/40 shadow-xs hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-3 active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {spk.avatar ? (
                        <img
                          src={spk.avatar}
                          alt={spk.name}
                          loading="lazy"
                          decoding="async"
                          className="w-12 h-12 rounded-full object-cover object-top border border-[#E5E7EB] flex-shrink-0 shadow-xs group-hover:ring-2 group-hover:ring-[#DC2626]/20 transition-all"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-[#FEE2E2] border border-[#FECACA] flex items-center justify-center font-bold text-[14px] text-[#DC2626] flex-shrink-0">
                          {spk.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h3 className="text-[13.5px] sm:text-[14px] font-bold text-[#111827] group-hover:text-[#DC2626] transition-colors truncate">
                          {spk.name}
                        </h3>

                        <p className="text-[11.5px] sm:text-[12px] text-[#4B5563] mt-0.5 truncate">
                          {spk.designation} · <strong className="text-[#111827]">{spk.company}</strong>
                        </p>
                      </div>
                    </div>

                    {/* Right side: LinkedIn shortcut & Arrow to open profile */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {spk.linkedin && (
                        <a
                          href={spk.linkedin.startsWith('http') ? spk.linkedin : `https://${spk.linkedin}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-[10.5px] font-bold text-[#0A66C2] bg-[#E8F3FF] hover:bg-[#D0E8FF] px-2.5 py-1 rounded-full transition-colors"
                          title={`View ${spk.name} on LinkedIn`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span>LinkedIn</span>
                        </a>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#DC2626] group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // SCHEDULE LIST VIEW
  return (
    <div className="flex-1 min-h-0 h-full bg-[#F8F7F4] select-none flex flex-col overflow-hidden">
      {/* Fixed Top Section matching reference mockup */}
      <div className="shrink-0 bg-[#F8F7F4] px-3 z-10">
        {/* Header Title */}
        <div className="pt-4 pb-1">
          <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
            {EVENT_CONFIG.shortName} · PROGRAMME
          </p>
          <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none">
            Schedule
          </h1>
        </div>

        {/* Segmented Top Toggle: All Sessions (X) | My Schedule (Y) */}
        <div className="pt-2 pb-2.5">
          <div className="flex bg-[#F1EFEA] p-1 rounded-2xl border border-[#E2DFD8]">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-2 rounded-xl text-[13px] font-bold transition-all ${
                activeTab === 'all'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#64748B] hover:text-[#111827] font-medium'
              }`}
            >
              All Sessions ({daySessions.length})
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`flex-1 py-2 rounded-xl text-[13px] transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'saved'
                  ? 'bg-white text-[#111827] font-bold shadow-xs'
                  : 'text-[#64748B] hover:text-[#111827] font-medium'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>My Schedule ({daySavedSessions.length})</span>
            </button>
          </div>
        </div>

        {/* Day Selector Tabs: Non-slidable, all fit in one row, Day 1 - Day 4 */}
        <div className="flex w-full -mb-[1px]">
          {[
            { day: 1, label: 'Day 1', date: '12 Dec' },
            { day: 2, label: 'Day 2', date: '13 Dec' },
            { day: 3, label: 'Day 3', date: '14 Dec' },
            { day: 4, label: 'Day 4', date: '15 Dec' },
          ].map((d) => (
            <button
              key={d.day}
              onClick={() => setActiveDay(d.day)}
              className={`flex-1 py-2 text-center transition-all border-b-2 flex flex-col items-center justify-center ${
                activeDay === d.day
                  ? 'text-[#111827] border-[#D92335]'
                  : 'text-[#64748B] hover:text-[#111827] border-transparent'
              }`}
            >
              <span className={`text-[13px] leading-tight ${activeDay === d.day ? 'font-bold text-[#111827]' : 'font-semibold text-[#64748B]'}`}>
                {d.label}
              </span>
              <span className={`text-[10.5px] leading-tight mt-0.5 ${activeDay === d.day ? 'text-[#D92335] font-semibold' : 'text-[#94A3B8]'}`}>
                {d.date}
              </span>
            </button>
          ))}
        </div>

        {/* Parallel Track / Hall Filter Strip */}
        <div className="flex items-center gap-1.5 py-2 border-t border-[#ECEAE4]">
          {[
            { id: 'all' as const, label: 'All Halls' },
            { id: 'hall1' as const, label: 'Hall 1 (Track A)' },
            { id: 'hall2' as const, label: 'Hall 2 (Track B)' },
          ].map((hall) => (
            <button
              key={hall.id}
              onClick={() => setActiveHall(hall.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                activeHall === hall.id
                  ? 'bg-[#181818] text-white shadow-2xs'
                  : 'bg-white text-[#4B5563] border border-[#E5E7EB] hover:border-[#181818]/40'
              }`}
            >
              {hall.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Scroll Container */}
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto px-4 pt-3.5 pb-4 no-scrollbar">
        {filteredSessions.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-[18px] border border-[#E5E7EB] shadow-2xs my-4">
            <Bookmark className="w-8 h-8 text-[#D1D5DB] mx-auto mb-2" />
            <p className="text-[13.5px] font-bold text-[#111827]">
              {activeTab === 'saved'
                ? `No saved sessions for Day ${activeDay}`
                : `No sessions scheduled for Day ${activeDay}`}
            </p>
            <p className="text-[11.5px] text-[#6B7280] mt-1 leading-relaxed max-w-[260px] mx-auto">
              {activeTab === 'saved'
                ? 'Tap the bookmark icon on any session card to save it to your schedule.'
                : 'Please select another conference day above to explore the schedule.'}
            </p>
          </div>
        ) : (
          <div className="relative">
            {filteredSessions.map((session, index) => {
              const time = parseTime(session.timeRange);
              const isSpecialBreak = isBreakSession(session);

              return (
                <div key={session.id} className="relative flex items-stretch group">
                  {/* Left Column: Time column (Start Time bold, End Time lighter) */}
                  <div className="w-[52px] flex-shrink-0 text-right pr-2 pt-1 select-none">
                    <span className="block text-[12.5px] font-bold text-[#111827] leading-none font-mono tracking-tight">
                      {time.start}
                    </span>
                    {time.end && (
                      <span className="block text-[10.5px] font-medium text-[#94A3B8] leading-none font-mono mt-1">
                        {time.end}
                      </span>
                    )}
                  </div>

                  {/* Center Column: Continuous Timeline Line & Dot Node */}
                  <div className="w-4 flex-shrink-0 flex flex-col items-center relative">
                    {/* Top line */}
                    <div
                      className={`w-[2px] flex-1 ${
                        index === 0 ? 'bg-transparent' : 'bg-[#E2E8F0]'
                      }`}
                    />
                    {/* Dot circle node */}
                    <div
                      className={`w-2.5 h-2.5 rounded-full flex-shrink-0 my-0.5 border border-white shadow-2xs ${
                        isSpecialBreak
                          ? 'bg-[#D97706] ring-2 ring-[#FEF3C7]'
                          : 'bg-[#64748B]'
                      }`}
                    />
                    {/* Bottom line */}
                    <div
                      className={`w-[2px] flex-1 ${
                        index === filteredSessions.length - 1 ? 'bg-transparent' : 'bg-[#E2E8F0]'
                      }`}
                    />
                  </div>

                  {/* Right Column: Session Box matching reference mockup */}
                  <div className={`flex-1 min-w-0 pl-2.5 pt-0 pb-3`}>
                    {isSpecialBreak ? (
                      /* Break / Dining / Social Session Card */
                      <div
                        onClick={() => router.push(`/delegate/agenda/sessions/${session.id}`)}
                        className="bg-[#FFFDF5] border border-[#FDE68A] hover:border-[#F59E0B]/60 rounded-[14px] p-2.5 sm:p-3 flex items-center gap-2.5 shadow-2xs transition-all cursor-pointer select-none group"
                      >
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FEF3C7] border border-[#FDE68A] flex items-center justify-center flex-shrink-0 text-[#B45309]">
                          {getBreakIcon(session.title)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-[12.5px] sm:text-[13px] font-bold text-[#78350F] leading-tight truncate group-hover:text-[#92400E] transition-colors">
                            {session.title}
                          </h4>
                          {session.room && (
                            <div className="mt-0.5 flex items-center gap-1 text-[10.5px] text-[#92400E]">
                              <MapPin className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate">{session.room}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      /* White Session Card matching reference mockup */
                      <div
                        onClick={() => router.push(`/delegate/agenda/sessions/${session.id}`)}
                        className="bg-white rounded-[14px] border border-[#E5E7EB] hover:border-[#CBD5E1] p-3 shadow-2xs hover:shadow-xs transition-all cursor-pointer relative group"
                      >
                        {/* Top row: Track Pill & Bookmark button */}
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[9px] uppercase font-bold tracking-wider text-[#475569] bg-[#F1F5F9] px-2 py-0.5 rounded-md truncate max-w-[200px]">
                            {session.track || 'Keynote'}
                          </span>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBookmarkSession(session.id);
                            }}
                            className="p-1 -mr-1 -mt-1 text-[#94A3B8] hover:text-[#D92335] transition-colors"
                            aria-label={session.isBookmarked ? 'Remove bookmark' : 'Bookmark session'}
                          >
                            {session.isBookmarked ? (
                              <BookmarkCheck className="w-3.5 h-3.5 text-[#D92335] fill-[#D92335]" />
                            ) : (
                              <Bookmark className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {/* Title */}
                        <h3 className="text-[13px] sm:text-[13.5px] font-bold text-[#111827] leading-snug group-hover:text-[#D92335] transition-colors mb-1">
                          {session.title}
                        </h3>

                        {/* Speaker Name & Photos */}
                        {session.speakerName && (() => {
                          const resolved = resolveSessionSpeakers(session);
                          const avatars = resolved.filter((s) => s.avatar).slice(0, 4);
                          return (
                            <div className="flex items-center gap-2 mb-1.5">
                              {avatars.length > 0 && (
                                <div className="flex items-center -space-x-1.5 flex-shrink-0">
                                  {avatars.map((s) => (
                                    <img
                                      key={s.id}
                                      src={s.avatar}
                                      alt={s.name}
                                      loading="lazy"
                                      decoding="async"
                                      className="w-6 h-6 rounded-full object-cover object-top border border-white ring-1 ring-[#E5E7EB] flex-shrink-0"
                                      onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                      }}
                                    />
                                  ))}
                                </div>
                              )}
                              <p className="text-[11.5px] sm:text-[12px] text-[#4B5563] font-medium leading-snug truncate">
                                {session.speakerName}
                              </p>
                            </div>
                          );
                        })()}

                        {/* Location / Room */}
                        {session.room && (
                          <div className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px] text-[#6B7280]">
                            <MapPin className="w-3 h-3 text-[#9CA3AF] flex-shrink-0" />
                            <span className="truncate">{session.room}</span>
                          </div>
                        )}

                        {/* Bottom Row: Details Button */}
                        <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-gray-100">
                          {session.status === 'live' ? (
                            <span className="flex items-center gap-1 text-[9px] font-bold text-[#166534] bg-[#DCFCE7] px-1.5 py-0.5 rounded-full animate-pulse">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                              LIVE NOW
                            </span>
                          ) : (
                            <span />
                          )}

                          <span className="text-[11px] sm:text-[11.5px] font-semibold text-[#111827] group-hover:text-[#D92335] flex items-center gap-0.5 ml-auto">
                            Details
                            <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
