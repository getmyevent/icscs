'use client';

import React, { useState, useEffect } from 'react';
import { useStore } from '../../lib/store';
import { api, OrganizerMetrics } from '../../lib/api';
import {
  Users,
  Mic,
  BookOpen,
  CheckCircle2,
  Scan,
  MapPin,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import { EVENT_CONFIG, DEMO_POSTERS, POSTER_CATEGORIES } from '../../lib/eventConfig';

export const OrganizerOverview: React.FC = () => {
  const {
    event,
    setActiveOrganizerTab,
    attendees,
  } = useStore();

  const [liveMetrics, setLiveMetrics] = useState<OrganizerMetrics | null>(null);

  useEffect(() => {
    api.organizer.getMetrics()
      .then((data) => {
        if (data && data.totalRegistered !== undefined) {
          setLiveMetrics(data);
        }
      })
      .catch((err) => {
        console.warn('Live metrics not available, using store data:', err);
      });
  }, []);

  const totalRegistered = liveMetrics?.totalRegistered ?? attendees.length ?? 0;
  const totalCheckedIn = liveMetrics?.totalCheckedIn ?? attendees.filter((a) => a.checkedIn).length ?? event.totalCheckedIn;
  const speakersCount = event.totalSpeakers || 7;
  const postersCount = DEMO_POSTERS.length;

  const kpis = [
    {
      label: 'Registered Delegates',
      value: totalRegistered.toLocaleString(),
      icon: Users,
    },
    {
      label: 'Checked In',
      value: totalCheckedIn.toLocaleString(),
      icon: CheckCircle2,
    },
    {
      label: 'Invited Speakers',
      value: speakersCount.toString(),
      icon: Mic,
    },
    {
      label: 'Research Posters (Demo)',
      value: postersCount.toString(),
      icon: BookOpen,
    },
  ];

  // Category breakdown
  const categoryCounts = POSTER_CATEGORIES.filter((c) => c !== 'All').map((cat) => {
    const count = DEMO_POSTERS.filter((p) => p.category === cat).length;
    return { name: cat, count };
  });

  return (
    <div className="space-y-6 select-text max-w-[1360px] mx-auto w-full">
      {/* Event Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[12px] uppercase tracking-wider font-semibold text-[#64748B] block">
            {EVENT_CONFIG.eventId} · {EVENT_CONFIG.organizer.toUpperCase()}
          </span>
          <h1 className="text-[28px] sm:text-[30px] font-semibold text-[#172033] tracking-tight leading-tight mt-1">
            {EVENT_CONFIG.eventName}
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[13px] text-[#64748B]">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#3563F6]" />
              <span>{EVENT_CONFIG.eventDates}</span>
            </span>
            <span>·</span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#3563F6]" />
              <span>{EVENT_CONFIG.location}</span>
            </span>
          </div>
        </div>

        {/* Quick launch staff scanner button */}
        <button
          onClick={() => setActiveOrganizerTab('scanner')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D92335] hover:bg-[#B51F32] text-white text-[13px] font-bold rounded-xl transition-all shadow-sm shrink-0"
        >
          <Scan className="w-4 h-4" />
          <span>Launch Entry Scanner</span>
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-xl p-5 border border-[#E2E8F0] shadow-2xs flex flex-col justify-between h-[104px]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-[#64748B]">{kpi.label}</span>
                <Icon className="w-4 h-4 text-[#94A3B8]" />
              </div>
              <div>
                <span className="text-[26px] font-semibold text-[#172033] tracking-tight leading-none tabular-nums">
                  {kpi.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Research Categories vs Today's Key Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

        {/* Left Column: Research Poster Categories */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-[#F1F5F9] mb-1">
            <div>
              <h2 className="text-[17px] font-semibold text-[#172033]">Research Categories</h2>
              <p className="text-[12px] text-[#64748B]">
                Track distribution for poster & oral sessions
              </p>
            </div>
            <span className="text-[11px] font-bold text-[#D92335] bg-[#FFF0F2] px-2.5 py-1 rounded-full border border-[#FCE8E8]">
              SC-IV 2026
            </span>
          </div>

          <div className="divide-y divide-[#F1F5F9] flex-1 flex flex-col justify-between">
            {categoryCounts.map((cat) => (
              <div key={cat.name} className="py-3 flex items-center gap-4 text-xs">
                <div className="w-44 shrink-0 min-w-0">
                  <p className="text-[13.5px] font-medium text-[#172033] truncate">{cat.name}</p>
                </div>

                <div className="flex-1 bg-[#F1F5F9] h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[#059669] h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(15, (cat.count / Math.max(1, postersCount)) * 100)}%` }}
                  />
                </div>

                <div className="w-20 text-right shrink-0">
                  <span className="text-[13px] font-bold text-[#172033] tabular-nums">
                    {cat.count > 0 ? `${cat.count} Demo` : 'Pending'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-[11.5px] text-[#64748B]">
            <span>Accepted poster list will be updated when officially released</span>
            <a
              href={EVENT_CONFIG.officialWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#D92335] font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span>Conference Portal</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Right Column: Programme Overview */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-[#F1F5F9] mb-1">
            <div>
              <h2 className="text-[17px] font-semibold text-[#172033]">Key Programme Activities</h2>
              <p className="text-[12px] text-[#64748B]">12–15 December 2026 · Swosti Chilika Resort, Odisha</p>
            </div>
            <button
              onClick={() => setActiveOrganizerTab('sessions')}
              className="text-[13px] font-medium text-[#3563F6] hover:text-[#2554E5] hover:underline transition-colors"
            >
              All sessions
            </button>
          </div>

          <div className="divide-y divide-[#F1F5F9] flex-1 flex flex-col justify-between">
            <div className="py-3 flex items-start gap-3">
              <div className="w-12 text-[12px] font-bold text-[#D92335] pt-0.5 shrink-0">
                Day 1
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-[13.5px] font-bold text-[#172033] truncate">
                  Inaugural Address by Patrons
                </h3>
                <p className="text-[11.5px] text-[#64748B] mt-0.5">
                  Prof. Suhas S. Joshi &amp; Prof. Sunil K. Khare · Hall 1
                </p>
              </div>
            </div>

            <div className="py-3 flex items-start gap-3">
              <div className="w-12 text-[12px] font-bold text-[#D92335] pt-0.5 shrink-0">
                Day 1
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-[13.5px] font-bold text-[#172033] truncate">
                  Keynote – Prof. Burkhard König
                </h3>
                <p className="text-[11.5px] text-[#64748B] mt-0.5">
                  Univ. of Regensburg · Photocatalysis
                </p>
              </div>
            </div>

            <div className="py-3 flex items-start gap-3">
              <div className="w-12 text-[12px] font-bold text-[#D92335] pt-0.5 shrink-0">
                Day 2
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-[13.5px] font-bold text-[#172033] truncate">
                  Keynote – Prof. Elisabeth Egholm Jacobsen
                </h3>
                <p className="text-[11.5px] text-[#64748B] mt-0.5">
                  NTNU, Norway · Biocatalysis
                </p>
              </div>
            </div>

            <div className="py-3 flex items-start gap-3">
              <div className="w-12 text-[12px] font-bold text-[#D92335] pt-0.5 shrink-0">
                Day 3
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-[13.5px] font-bold text-[#172033] truncate">
                  Poster Awards & Valedictory Ceremony
                </h3>
                <p className="text-[11.5px] text-[#64748B] mt-0.5">
                  Dept. of Chemistry, IIT Indore
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F1F5F9] text-center">
            <span className="text-[11px] text-[#9CA3AF] font-medium">
              Programme timings subject to official confirmation
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};
