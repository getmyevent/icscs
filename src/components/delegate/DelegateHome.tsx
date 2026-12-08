'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '../../lib/store';
import { RECOMMENDED_PEOPLE_IDS } from '../../lib/mockData';
import { Person } from '../../types';
import {
  Calendar,
  MapPin,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Star,
  Users,
  Map,
  Bookmark,
  BookmarkCheck,
  BedDouble,
  Award,
  FlaskConical,
  Leaf,
  Zap,
  Atom,
  Globe,
  ExternalLink,
  X,
} from 'lucide-react';

// SC-IV 2026 Official Supporting Organizations
export interface SupporterItem {
  name: string;
  shortName: string;
  type: string;
  logo: string;
  url?: string;
  description?: string;
}

const SCIV26_SUPPORTERS: SupporterItem[] = [
  {
    name: 'University Grants Commission',
    shortName: 'UGC',
    type: 'Funding Agency',
    logo: 'https://iitichemcon.iiti.ac.in/logo/UGC_India_Logo.png',
    url: 'https://www.ugc.gov.in/',
    description: 'Statutory body coordinating, determining and maintaining standards of university education and research grants in India.',
  },
  {
    name: 'Indian Institute of Technology Indore',
    shortName: 'IIT Indore',
    type: 'Host Institution',
    logo: 'https://iitichemcon.iiti.ac.in/logo/idM5ONtXxE_1780938837145.png',
    url: 'https://www.iiti.ac.in/',
    description: 'Premier national institute of science & technology, host and organizer of Sustainable Chemistry - IV 2026.',
  },
  {
    name: 'Indian Institute of Science Education & Research Kolkata',
    shortName: 'IISER Kolkata',
    type: 'Joint Host',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/c/c5/IISERKLogo.png',
    url: 'https://www.iiserkol.ac.in/',
    description: 'Premier autonomous national institute of basic sciences research and education, joint organizer of ICSCS 2026.',
  },
  {
    name: 'Norwegian Univ. of Science & Technology',
    shortName: 'NTNU',
    type: 'Intl. Partner',
    logo: 'https://iitichemcon.iiti.ac.in/logo/ntnu.png',
    url: 'https://www.ntnu.edu/',
    description: 'International collaborative university partner under the INCP2 Indo-Norwegian cooperation programme.',
  },
];

export const DelegateHome: React.FC = () => {
  const router = useRouter();
  const {
    currentUser,
    event,
    attendees,
    connections,
    connectWith,
    setActiveDelegateTab,
    setSelectedSessionId,
    setSessionBackTab,
    setSelectedPersonId,
    sessions,
    toggleBookmarkSession,
    showToast,
  } = useStore();

  // Find the first non-break session as "Up next" – or show an empty state
  const featuredSession = useMemo(() => {
    const isBreak = (title: string) =>
      /registration|high tea|lunch|tea break|break|dining/i.test(title);
    return sessions.find((s) => !isBreak(s.title)) || null;
  }, [sessions]);

  const isFeaturedBookmarked = featuredSession
    ? sessions.some((s) => s.id === featuredSession.id && s.isBookmarked)
    : false;

  // Recommended speakers for the horizontal scroll
  const recommendedPeople = useMemo(() => {
    return RECOMMENDED_PEOPLE_IDS
      .map((id) => attendees.find((a) => a.id === id))
      .filter(Boolean) as Person[];
  }, [attendees]);

  const [activeSlide, setActiveSlide] = useState(0);
  const totalSlides = 3;

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % totalSlides);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };
  const onTouchMove = (e: React.TouchEvent) => setTouchEnd(e.targetTouches[0].clientX);
  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 50) setActiveSlide((prev) => (prev + 1) % totalSlides);
    else if (distance < -50) setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const isConnected = (personId: string) =>
    connections.some((c) => c.personId === personId && c.status === 'connected');
  const isPending = (personId: string) =>
    connections.some((c) => c.personId === personId && c.status === 'pending');

  return (
    <div className="flex-1 min-h-0 h-full px-3 pt-0 pb-2 space-y-3 bg-[#F8F7F4] overflow-y-auto select-none">

      {/* Top Greeting & Attendee Identity Header */}
      <div className="pt-4 pb-1">
        <div className="flex items-center justify-between">
          <div className="min-w-0 pr-2">
            <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
              SC-IV 2026 · DELEGATE
            </p>
            <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none truncate">
              {currentUser.name || 'Delegate'}
            </h1>
            <p className="text-[12px] text-[#6B6B6B] font-medium mt-1 truncate">
              {[currentUser.designation, currentUser.company].filter(Boolean).join(' · ') || 'SC-IV 2026 Delegate'}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 ml-2">
            <button
              onClick={() => router.push('/delegate/profile')}
              className="relative group focus:outline-none flex-shrink-0"
              aria-label="View Profile"
            >
              {currentUser.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name || 'Delegate'}
                  className="w-12 h-12 rounded-full border-2 border-white object-cover shadow-sm"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#181818] text-white flex items-center justify-center font-bold text-base border-2 border-white shadow-sm">
                  {currentUser.name ? currentUser.name.split(' ').filter(Boolean).map((n) => n[0]).join('').slice(0, 2) : '?'}
                </div>
              )}
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#22C55E] border-2 border-white rounded-full shadow-xs" />
            </button>
          </div>
        </div>
      </div>

      {/* Hero Carousel Banner Card */}
      <div
        className="relative rounded-[18px] shadow-sm overflow-hidden bg-[#151D31] min-h-[163px]"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="flex transition-transform duration-500 ease-in-out min-h-[163px]"
          style={{ transform: `translateX(-${activeSlide * 100}%)` }}
        >

          {/* Slide 1: Main Conference Card */}
          <div className="w-full flex-shrink-0 px-3 py-2.5 relative min-h-[163px] bg-gradient-to-br from-[#151D31] via-[#1A2540] to-[#0F1829] select-none flex flex-col justify-between">
            {/* Subtle ambient teal glow */}
            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-[#0D9488]/15 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -top-6 -left-6 w-24 h-24 bg-[#D92335]/10 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between mb-1">
              <span className="text-[9.5px] font-bold tracking-wider text-slate-300 bg-white/10 px-2 py-0.5 rounded-md border border-white/10">
                SCIV26
              </span>
              <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#38BDF8] bg-[#0284C7]/20 border border-[#38BDF8]/40 px-2 py-0.5 rounded-full shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
                <span className="tracking-wider">UPCOMING</span>
              </div>
            </div>

            <div className="relative z-10">
              <h2 className="text-[14.5px] font-bold text-white tracking-tight leading-snug">
                SUSTAINABLE CHEMISTRY <span className="text-[#38BDF8]">- IV</span>
              </h2>
              <p className="text-[11px] text-slate-300 mt-0.5">
                International Conference on Sustainable Chemistry
              </p>
            </div>

            <div className="relative z-10 mt-1 text-[11px] text-[#94A3B8] space-y-0.5">
              <div className="flex items-center gap-1.5 truncate">
                <MapPin className="w-3 h-3 flex-shrink-0 text-[#38BDF8]" />
                <span className="truncate">Swosti Chilika Resort, Odisha</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3 h-3 flex-shrink-0 text-[#38BDF8]" />
                <span>12–15 December 2026</span>
              </div>
            </div>

            <div className="relative z-10 mt-1.5 flex items-center gap-1.5 text-[10.5px] whitespace-nowrap overflow-x-auto no-scrollbar pb-0.5 pr-8">
              <span className="bg-[#1E293B]/70 border border-slate-700/60 text-slate-300 px-2 py-0.5 rounded-md shrink-0">
                <strong className="text-white font-semibold">4</strong> Days
              </span>
              <span className="bg-[#1E293B]/70 border border-slate-700/60 text-slate-300 px-2 py-0.5 rounded-md shrink-0">
                Keynotes
              </span>
              <span className="bg-[#1E293B]/70 border border-slate-700/60 text-slate-300 px-2 py-0.5 rounded-md shrink-0">
                Oral & Poster Sessions
              </span>
            </div>
          </div>

          {/* Slide 2: Research Themes */}
          <div className="w-full flex-shrink-0 px-3 py-3 relative min-h-[163px] bg-gradient-to-br from-[#151D31] via-[#1A2540] to-[#0F1829] select-none flex flex-col justify-between">
            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-[#0D9488]/15 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between mb-1">
              <span className="text-[9.5px] font-bold tracking-wider text-slate-300 bg-white/10 px-2 py-0.5 rounded-md border border-white/10">
                RESEARCH THEMES
              </span>
              <div className="flex items-center gap-1 text-[9px] font-bold text-[#4ADE80] bg-green-900/30 border border-green-700/40 px-2 py-0.5 rounded-full shadow-sm">
                <Leaf className="w-2.5 h-2.5" />
                <span>SUSTAINABLE</span>
              </div>
            </div>

            <h2 className="text-[13.5px] font-bold text-white tracking-tight leading-snug mt-0.5">
              Advancing <span className="text-[#4ADE80]">Sustainable</span> Chemical Sciences
            </h2>

            <div className="mt-1.5 grid grid-cols-2 gap-2 pb-0.5">
              <div className="bg-[#1E293B]/70 border border-slate-700/60 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                <FlaskConical className="w-3 h-3 text-[#4ADE80] shrink-0" />
                <span className="text-[10px] font-medium text-slate-200 truncate">Green Chemistry</span>
              </div>
              <div className="bg-[#1E293B]/70 border border-slate-700/60 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                <Atom className="w-3 h-3 text-[#38BDF8] shrink-0" />
                <span className="text-[10px] font-medium text-slate-200 truncate">Catalysis</span>
              </div>
              <div className="bg-[#1E293B]/70 border border-slate-700/60 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                <Zap className="w-3 h-3 text-[#FBBF24] shrink-0" />
                <span className="text-[10px] font-medium text-slate-200 truncate">Clean Energy</span>
              </div>
              <div className="bg-[#1E293B]/70 border border-slate-700/60 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                <Leaf className="w-3 h-3 text-[#A3E635] shrink-0" />
                <span className="text-[10px] font-medium text-slate-200 truncate">Bioresources</span>
              </div>
            </div>
          </div>

          {/* Slide 3: Organised & Supported By */}
          <div className="w-full flex-shrink-0 px-4 py-3 relative min-h-[163px] bg-gradient-to-br from-[#060D19] via-[#091527] to-[#0D1D3A] flex flex-col justify-between select-none overflow-hidden">
            <div className="text-center pt-0.5">
              <div className="flex items-center justify-center gap-1.5">
                <span className="w-4 h-[1.5px] bg-[#38BDF8]" />
                <span className="text-[9px] font-extrabold tracking-[0.2em] text-[#38BDF8] uppercase">
                  ORGANISED & SUPPORTED BY
                </span>
                <span className="w-4 h-[1.5px] bg-[#38BDF8]" />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2.5 max-w-[280px] mx-auto w-full my-auto py-1">
              {SCIV26_SUPPORTERS.map((s) => (
                <div key={s.shortName} className="flex flex-col items-center gap-1">
                  <div className="w-[42px] h-[42px] rounded-xl bg-white/95 border border-white/20 flex items-center justify-center overflow-hidden shadow-xs p-1.5">
                    <img
                      src={s.logo}
                      alt={s.shortName}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                  <span className="text-[8px] font-semibold text-slate-300 text-center leading-tight truncate max-w-[56px]">
                    {s.shortName}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-center text-[8px] text-slate-300 font-medium pb-0.5">
              Funded by UGC & ANRF-PAIR-SAKSHAM · IIT Indore & IISER Kolkata
            </p>
          </div>
        </div>

        {/* Carousel Dots */}
        <div className="absolute bottom-2 right-2.5 flex gap-1 z-20 pointer-events-auto">
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              onClick={() => setActiveSlide(i)}
              className={`w-1.5 h-1.5 rounded-full transition-all ${
                activeSlide === i ? 'bg-white scale-125' : 'bg-white/40'
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Up Next Section */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-[16px] font-bold text-[#111827] tracking-tight">Up next</h3>
          <button
            onClick={() => router.push('/delegate/agenda/allsessions')}
            className="text-[12px] font-semibold text-[#DC2626] flex items-center gap-0.5 hover:underline"
          >
            <span>View full programme</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {featuredSession ? (
          <div
            onClick={() => router.push(`/delegate/agenda/sessions/${featuredSession.id}`)}
            className="bg-white rounded-[16px] p-3.5 border border-[#E5E7EB] shadow-xs cursor-pointer hover:border-gray-300 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-bold text-[#111827]">
                {featuredSession.timeRange === 'Programme will be updated'
                  ? 'Time TBC'
                  : featuredSession.timeRange}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleBookmarkSession(featuredSession.id);
                }}
                className="text-[#111827] p-0.5 hover:scale-110 transition-transform"
                aria-label="Bookmark session"
              >
                {isFeaturedBookmarked ? (
                  <BookmarkCheck className="w-4.5 h-4.5 text-[#DC2626] fill-[#DC2626]" />
                ) : (
                  <Bookmark className="w-4.5 h-4.5 text-[#111827]" />
                )}
              </button>
            </div>

            <div className="mt-1">
              <h4 className="text-[14.5px] font-bold text-[#111827] tracking-tight leading-snug">
                {featuredSession.title}
              </h4>
              <div className="flex items-center gap-1.5 text-[11.5px] text-[#6B7280] mt-1">
                <MapPin className="w-3.5 h-3.5 text-[#9CA3AF]" />
                <span>{featuredSession.room}</span>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/delegate/agenda/sessions/${featuredSession.id}`);
              }}
              className="w-full mt-2.5 py-2 bg-[#FAF7F2] hover:bg-[#F2ECE3] text-[#111827] rounded-xl text-[12px] font-bold flex items-center justify-center gap-1 border border-[#EBE7DF] transition-colors"
            >
              <span>View details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-[16px] p-4 border border-[#E5E7EB] shadow-xs text-center">
            <div className="w-10 h-10 rounded-full bg-[#F0FDF4] flex items-center justify-center mx-auto mb-2">
              <Calendar className="w-5 h-5 text-[#16A34A]" />
            </div>
            <p className="text-[13px] font-semibold text-[#111827]">Programme will be updated</p>
            <p className="text-[11.5px] text-[#6B7280] mt-0.5">
              Official schedule for SC-IV 2026 will be published here once confirmed.
            </p>
            <button
              onClick={() => router.push('/delegate/agenda/allsessions')}
              className="mt-2.5 text-[12px] font-semibold text-[#DC2626] flex items-center gap-0.5 mx-auto hover:underline"
            >
              <span>View agenda</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Quick Access */}
      <div>
        <h3 className="text-[16px] font-bold text-[#111827] tracking-tight mb-2 px-0.5">
          Quick access
        </h3>
        <div className="grid grid-cols-4 gap-2">
          {[
            { id: 'speakers', label: 'Speakers', icon: Users, path: '/delegate/speakers' },
            { id: 'accommodation', label: 'Stay Info', icon: BedDouble, path: '/delegate/profile/accommodation' },
            { id: 'map', label: 'Map', icon: Map, path: '/delegate/map' },
            { id: 'organizers', label: 'Organizers', icon: Award, path: '/delegate/organizers' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveDelegateTab(item.id as any);
                router.push(item.path);
              }}
              className="flex flex-col items-center justify-center py-3 px-1 bg-white rounded-2xl shadow-xs border border-[#E5E7EB] active:scale-95 transition-all text-[#111827] hover:border-gray-400 cursor-pointer"
            >
              <item.icon className="w-5.5 h-5.5 mb-1.5 text-[#111827] stroke-[1.8]" />
              <span className="text-[11.5px] font-semibold text-[#111827] tracking-tight">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* People you should meet */}
      {recommendedPeople.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between px-0.5">
            <h3
              onClick={() => router.push('/delegate/people')}
              className="text-[17px] font-bold text-[#111827] tracking-tight cursor-pointer hover:text-[#D92335] transition-colors"
            >
              People you should meet
            </h3>
            <button
              onClick={() => router.push('/delegate/people')}
              className="text-[13px] font-semibold text-[#111827] flex items-center gap-0.5 hover:underline shrink-0"
            >
              <span>View all</span>
              <ChevronRight className="w-4 h-4 stroke-[2]" />
            </button>
          </div>

          <div className="overflow-x-auto no-scrollbar -mx-3 px-3 pb-1 pt-1">
            <div className="flex gap-3 w-max">
              {recommendedPeople.map((person) => (
                <div
                  key={person.id}
                  onClick={() => setSelectedPersonId(person.id)}
                  className="bg-white p-3 rounded-[16px] border border-[#E5E7EB] flex-shrink-0 w-[185px] flex flex-col justify-between gap-2.5 cursor-pointer shadow-xs hover:border-[#D92335]/40 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    {person.avatar ? (
                      <img
                        src={person.avatar}
                        alt={person.name}
                        className="w-10 h-10 rounded-full object-cover object-top flex-shrink-0 border border-slate-200"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#EFEBE5] flex items-center justify-center font-bold text-xs text-[#181818] flex-shrink-0 border border-[#DEDCD7]">
                        {person.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-[13px] font-bold text-[#111827] truncate leading-tight">
                        {person.name}
                      </h4>
                      <p className="text-[11px] text-[#6B7280] truncate mt-0.5">
                        {person.company || person.designation}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-center gap-1 text-[11.5px] font-semibold text-[#111827] border-t border-gray-100 text-center">
                    <span>View profile</span>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Organised & Supported By – Styled exactly like Partners section in reference mockup */}
      <OrganisedAndSupportedSection />

      {/* Places to Visit – Below Organised & Supported By */}
      <PlacesToVisitSection />

      {/* About GetMyEvent Card – Below Places to Visit */}
      <AboutGetMyEventCard />

    </div>
  );
};

function OrganisedAndSupportedSection() {
  const [selectedSupporter, setSelectedSupporter] = useState<SupporterItem | null>(null);

  return (
    <div className="pt-1.5 pb-3">
      {/* Section Header – Same font, size, and padding as Quick Access */}
      <h3 className="text-[16px] font-bold text-[#111827] tracking-tight mb-2 px-0.5">
        Organised & Supported By
      </h3>

      {/* 4-Column Grid: Sized compactly so all four adjust in one single line simultaneously */}
      <div className="grid grid-cols-4 gap-2 px-0.5">
        {SCIV26_SUPPORTERS.map((supporter) => (
          <div
            key={supporter.shortName}
            onClick={() => setSelectedSupporter(supporter)}
            className="flex flex-col items-center text-center cursor-pointer group active:scale-95 transition-transform"
          >
            {/* Rounded Square Logo Box */}
            <div className="w-[54px] h-[54px] sm:w-[58px] sm:h-[58px] rounded-[16px] bg-white border border-[#E5E7EB] shadow-2xs p-1.5 sm:p-2 flex items-center justify-center overflow-hidden group-hover:border-[#D92335]/40 transition-all">
              <img
                src={supporter.logo}
                alt={supporter.shortName}
                className="w-full h-full object-contain pointer-events-none group-hover:scale-105 transition-transform"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>

            {/* Partner Name */}
            <h4 className="text-[11px] font-bold text-[#181818] text-center leading-tight mt-1.5 truncate w-full">
              {supporter.shortName}
            </h4>

            {/* Partner Tier / Role */}
            <p className="text-[9.5px] text-[#6B7280] text-center mt-0.5 leading-tight truncate w-full">
              {supporter.type}
            </p>
          </div>
        ))}
      </div>

      {/* Supporter Details Dialog */}
      {selectedSupporter && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-2xs p-0 sm:p-4 animate-in fade-in duration-150 select-none"
          onClick={() => setSelectedSupporter(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-t-2xl sm:rounded-2xl p-5 shadow-xl animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 p-1 flex items-center justify-center overflow-hidden shadow-xs">
                  <img
                    src={selectedSupporter.logo}
                    alt={selectedSupporter.shortName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h4 className="text-[15px] font-bold text-[#111827] leading-snug">
                    {selectedSupporter.name}
                  </h4>
                  <span className="text-[10px] font-semibold text-[#D92335] bg-[#FFF0F2] border border-[#FCE8E8] px-2 py-0.5 rounded-full inline-block mt-0.5">
                    {selectedSupporter.type}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedSupporter(null)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[12.5px] text-[#4B5563] leading-relaxed mb-4">
              {selectedSupporter.description}
            </p>

            {selectedSupporter.url && (
              <a
                href={selectedSupporter.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 bg-[#D92335] hover:bg-[#B51F32] active:scale-[0.98] text-white rounded-xl text-[12.5px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
              >
                <span>Visit Official Website</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export interface PlaceToVisit {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  distance: string;
  mapUrl: string;
  image: string;
  description: string;
  highlights: string[];
}

const PLACES_TO_VISIT: PlaceToVisit[] = [
  {
    id: 'chilika-lake',
    name: 'Chilika Lake',
    subtitle: 'Lagoon views · Boat experiences · Birdlife',
    category: 'Scenic Lagoon',
    distance: '0 km · Direct lakeside at Swosti Chilika Resort',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Chilika+Lake+Odisha',
    image: 'https://res.cloudinary.com/jqqtxgl6/image/upload/v1796544214/chilika_lake.jpg',
    description: "Asia's largest brackish lagoon spans over 1,100 sq km and hosts over a million winter migratory birds. Famous for spectacular sunrise boat rides, rare Irrawaddy dolphin sightings, and serene coastal tranquility.",
    highlights: [
      'Direct boat departures from resort jetty',
      'Scenic sunrise and golden sunset cruises',
      'Over 160 species of winter migratory birds',
    ],
  },
  {
    id: 'maa-kalijai',
    name: 'Maa Kalijai Temple',
    subtitle: 'Island temple · Scenic boat trip',
    category: 'Heritage & Pilgrimage',
    distance: '~12 km to Barkul Jetty + 15 min scenic boat ride',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Maa+Kalijai+Temple+Chilika+Lake',
    image: 'https://res.cloudinary.com/jqqtxgl6/image/upload/v1796544211/maa_kalijai.jpg',
    description: 'Revered island shrine located in the heart of Chilika Lake, sacred to local fishermen and travelers. The scenic boat trip offers sweeping 360-degree lagoon views and picturesque Eastern Ghats hills.',
    highlights: [
      'Historic island shrine of Goddess Kalijai',
      'Panoramic 360° lagoon and island views',
      'Scenic boat cruise across blue waters',
    ],
  },
  {
    id: 'satpada',
    name: 'Satapada (Dolphin Sanctuary)',
    subtitle: 'Irrawaddy dolphins · Sea mouth · Boat ride',
    category: 'Dolphin Sanctuary',
    distance: '~45 km drive via NH16 or ~1 hr lagoon boat cruise',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Satapada+Chilika+Lake+Odisha',
    image: 'https://res.cloudinary.com/jqqtxgl6/image/upload/v1796544213/satpada.jpg',
    description: 'Located where Chilika Lake meets the Bay of Bengal, Satapada is world-renowned for Irrawaddy dolphins. Guided boat tours take visitors into open waters to spot dolphins leaping near sea mouth beaches.',
    highlights: [
      'Irrawaddy dolphin watching boat safaris',
      'Meeting point of Chilika Lake and Bay of Bengal',
      'Rajhans Island & pristine sea mouth sandbar',
    ],
  },
  {
    id: 'nalabana',
    name: 'Nalabana Bird Sanctuary',
    subtitle: 'Flamingos · Birdwatching · Wetlands',
    category: 'Wildlife Sanctuary',
    distance: '~18 km boat safari from Resort / Barkul Jetty',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Nalbana+Bird+Sanctuary+Chilika',
    image: 'https://res.cloudinary.com/jqqtxgl6/image/upload/v1796544212/nalbana.jpg',
    description: 'Designated Ramsar wetland and the primary ecological core of Chilika Lake. During peak winter months, massive flocks of greater flamingos, pelicans, and pintails feed across these tranquil marshes.',
    highlights: [
      'Spectacular flocks of Greater & Lesser Flamingos',
      'Protected biodiversity core & Ramsar site',
      'Premier guided bird photography boat safaris',
    ],
  },
];

function PlacesToVisitSection() {
  const [selectedPlace, setSelectedPlace] = useState<PlaceToVisit | null>(null);
  const [showAllModal, setShowAllModal] = useState(false);

  return (
    <div className="pt-1 pb-2">
      {/* Header matching user mockup */}
      <div className="flex items-center justify-between mb-2.5 px-0.5">
        <h3 className="text-[16px] font-bold text-[#111827] tracking-tight">
          Places to Visit
        </h3>
        <button
          onClick={() => setShowAllModal(true)}
          className="text-[12.5px] font-bold text-[#DC2626] hover:text-[#B91C1C] flex items-center gap-1 transition-colors cursor-pointer group"
          aria-label="Explore all places to visit"
        >
          <span>Explore all</span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[2.5] group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* 2-Column Grid: Sized compactly so two place boxes fit in one frame efficiently */}
      <div className="grid grid-cols-2 gap-2 px-0.5">
        {PLACES_TO_VISIT.slice(0, 2).map((place) => (
          <div
            key={place.id}
            onClick={() => setSelectedPlace(place)}
            className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden shadow-2xs hover:shadow-xs transition-all cursor-pointer group flex flex-col active:scale-[0.98]"
          >
            {/* Attraction Image - Reduced Height */}
            <div className="h-[76px] sm:h-[84px] w-full overflow-hidden bg-gray-100 relative">
              <img
                src={place.image}
                alt={place.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>

            {/* Name only - Description removed */}
            <div className="px-2 py-1.5 text-center">
              <h4 className="text-[12px] sm:text-[12.5px] font-bold text-[#111827] leading-tight group-hover:text-[#D92335] transition-colors truncate">
                {place.name}
              </h4>
            </div>
          </div>
        ))}
      </div>

      {/* Place Detail Modal */}
      {selectedPlace && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-2xs p-0 sm:p-4 animate-in fade-in duration-150 select-none"
          onClick={() => setSelectedPlace(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-xl animate-in slide-in-from-bottom duration-200 border border-[#DEDCD7]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header image with close button */}
            <div className="h-44 w-full relative bg-gray-100">
              <img
                src={selectedPlace.image}
                alt={selectedPlace.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedPlace(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center text-white cursor-pointer shadow-md transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-2.5 left-3">
                <span className="text-[10px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-md bg-white/95 text-[#181818] shadow-xs">
                  {selectedPlace.category}
                </span>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 space-y-3">
              <div>
                <h3 className="text-[17px] font-bold text-[#181818] leading-tight">
                  {selectedPlace.name}
                </h3>
                <div className="flex items-center gap-1.5 text-[11px] text-[#DC2626] font-semibold mt-1.5 bg-[#FFF0F2] px-2.5 py-1 rounded-lg border border-[#FCE8E8] w-fit">
                  <MapPin className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                  <span>{selectedPlace.distance}</span>
                </div>
              </div>

              <p className="text-[12.5px] text-[#4B5563] leading-relaxed">
                {selectedPlace.description}
              </p>

              {/* Highlights */}
              <div className="pt-1">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#6B6B6B] mb-2">
                  Highlights
                </h4>
                <div className="space-y-1.5">
                  {selectedPlace.highlights.map((h, i) => (
                    <div key={i} className="flex items-center gap-2 text-[12px] text-[#374151]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D92335] shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons: Google Maps & Close */}
              <div className="pt-2 flex items-center gap-2">
                <a
                  href={selectedPlace.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-3 bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.98] text-white rounded-xl text-[12.5px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Google Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  onClick={() => setSelectedPlace(null)}
                  className="py-2.5 px-4 bg-[#FAF7F2] hover:bg-[#F2ECE3] border border-[#E5E7EB] text-[#181818] font-bold text-[12.5px] rounded-xl shadow-2xs transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Explore All Places Modal */}
      {showAllModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-2xs p-0 sm:p-4 animate-in fade-in duration-150 select-none"
          onClick={() => setShowAllModal(false)}
        >
          <div
            className="w-full max-w-md max-h-[85vh] bg-white rounded-t-2xl sm:rounded-2xl p-4 sm:p-5 shadow-xl animate-in slide-in-from-bottom duration-200 border border-[#DEDCD7] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] shrink-0">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#DC2626]">
                  Chilika & Odisha Attractions
                </p>
                <h3 className="text-[17px] font-bold text-[#181818]">
                  Places to Visit
                </h3>
              </div>
              <button
                onClick={() => setShowAllModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto py-3 space-y-3 no-scrollbar">
              {PLACES_TO_VISIT.map((place) => (
                <div
                  key={place.id}
                  onClick={() => {
                    setShowAllModal(false);
                    setSelectedPlace(place);
                  }}
                  className="flex items-center gap-3 p-2.5 rounded-xl border border-[#E5E7EB] hover:border-[#D92335]/30 hover:bg-[#FAF9F5] transition-all cursor-pointer group"
                >
                  <img
                    src={place.image}
                    alt={place.name}
                    className="w-16 h-16 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[9.5px] font-bold uppercase text-[#D92335]">
                      {place.category}
                    </span>
                    <h4 className="text-[13.5px] font-bold text-[#181818] group-hover:text-[#D92335] transition-colors truncate">
                      {place.name}
                    </h4>
                    <p className="text-[11px] text-[#4B5563] font-medium flex items-center gap-1 mt-0.5 min-w-0">
                      <MapPin className="w-3 h-3 text-[#6B7280] shrink-0" />
                      <span className="truncate">{place.distance}</span>
                    </p>
                    <p className="text-[11px] text-[#6B7280] line-clamp-1 mt-0.5">
                      {place.subtitle}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="pt-2 border-t border-[#E5E7EB] shrink-0">
              <button
                onClick={() => setShowAllModal(false)}
                className="w-full py-2.5 bg-[#FAF7F2] hover:bg-[#F2ECE3] border border-[#E5E7EB] text-[#181818] font-bold text-[13px] rounded-xl shadow-2xs transition-colors cursor-pointer"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AboutGetMyEventCard() {
  const router = useRouter();

  return (
    <div className="pt-1 pb-0 px-0.5">
      <div
        onClick={() => router.push('/delegate/about')}
        className="bg-white rounded-2xl border border-[#E5E7EB] p-3.5 flex items-center justify-between shadow-2xs hover:shadow-xs transition-all cursor-pointer group active:scale-[0.99]"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#FFF0F2] flex items-center justify-center shrink-0 border border-[#FCE8E8]">
            <Users className="w-5 h-5 text-[#DC2626]" />
          </div>
          <div>
            <h4 className="text-[15px] font-bold text-[#111827] leading-tight group-hover:text-[#DC2626] transition-colors">
              About GetMyEvent
            </h4>
            <p className="text-[12px] text-[#6B7280] mt-0.5 leading-snug">
              Meet our mentors, founders & the team
            </p>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-[#DC2626] shrink-0 group-hover:translate-x-1 transition-transform stroke-[2.2]" />
      </div>
    </div>
  );
}
