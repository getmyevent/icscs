'use client';

import React from 'react';
import { useStore } from '../../lib/store';
import { Home, Calendar, BookOpen, User } from 'lucide-react';

export const DelegateBottomNav: React.FC = () => {
  const {
    activeDelegateTab,
    setActiveDelegateTab,
    setSelectedSessionId,
    setScheduleSubTab,
    sessionBackTab,
  } = useStore();

  const isHomeActive =
    activeDelegateTab === 'home' ||
    (activeDelegateTab === 'schedule' && sessionBackTab === 'home') ||
    [
      'speakers',
      'polls',
      'map',
      'sponsors',
      'organizers',
      'ai_recommendations',
      'support',
      'people',
    ].includes(activeDelegateTab);

  const isScheduleActive = activeDelegateTab === 'schedule' && sessionBackTab !== 'home';
  const isPostersActive = activeDelegateTab === 'posters';
  const isProfileActive = activeDelegateTab === 'profile';

  return (
    <nav className="flex-shrink-0 w-full z-40 bg-white border-t border-[#E5E7EB] pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.03)] select-none">
      <div className="flex items-end justify-between max-w-md mx-auto relative h-[58px] px-1 pb-1.5">
        {/* 1. Home */}
        <button
          onClick={() => {
            setSelectedSessionId(null);
            setActiveDelegateTab('home');
          }}
          className={`flex-1 flex flex-col items-center justify-end h-full transition-colors relative cursor-pointer ${
            isHomeActive ? 'text-[#D92335]' : 'text-[#4B5563] hover:text-[#181818]'
          }`}
          aria-label="Home"
        >
          <div className="relative mb-0.5">
            <Home className={`w-[22px] h-[22px] ${isHomeActive ? 'stroke-[2.2] text-[#D92335]' : 'stroke-[1.8]'}`} />
          </div>
          <span className={`text-[10.5px] leading-tight tracking-tight ${isHomeActive ? 'font-bold text-[#D92335]' : 'font-medium text-[#4B5563]'}`}>
            Home
          </span>
          <div className={`w-5 h-[2.5px] rounded-full mt-0.5 transition-all ${isHomeActive ? 'bg-[#D92335]' : 'bg-transparent'}`} />
        </button>

        {/* 2. Agenda */}
        <button
          onClick={() => {
            setSelectedSessionId(null);
            setScheduleSubTab('all');
            setActiveDelegateTab('schedule');
          }}
          className={`flex-1 flex flex-col items-center justify-end h-full transition-colors relative cursor-pointer ${
            isScheduleActive ? 'text-[#D92335]' : 'text-[#4B5563] hover:text-[#181818]'
          }`}
          aria-label="Agenda"
        >
          <div className="relative mb-0.5">
            <Calendar className={`w-[22px] h-[22px] ${isScheduleActive ? 'stroke-[2.2] text-[#D92335]' : 'stroke-[1.8]'}`} />
          </div>
          <span className={`text-[10.5px] leading-tight tracking-tight ${isScheduleActive ? 'font-bold text-[#D92335]' : 'font-medium text-[#4B5563]'}`}>
            Agenda
          </span>
          <div className={`w-5 h-[2.5px] rounded-full mt-0.5 transition-all ${isScheduleActive ? 'bg-[#D92335]' : 'bg-transparent'}`} />
        </button>

        {/* 3. Abstracts */}
        <button
          onClick={() => setActiveDelegateTab('posters')}
          className={`flex-1 flex flex-col items-center justify-end h-full transition-colors relative cursor-pointer ${
            isPostersActive ? 'text-[#D92335]' : 'text-[#4B5563] hover:text-[#181818]'
          }`}
          aria-label="Abstracts"
        >
          <div className="relative mb-0.5">
            <BookOpen className={`w-[22px] h-[22px] ${isPostersActive ? 'stroke-[2.2] text-[#D92335]' : 'stroke-[1.8]'}`} />
          </div>
          <span className={`text-[10.5px] leading-tight tracking-tight ${isPostersActive ? 'font-bold text-[#D92335]' : 'font-medium text-[#4B5563]'}`}>
            Abstracts
          </span>
          <div className={`w-5 h-[2.5px] rounded-full mt-0.5 transition-all ${isPostersActive ? 'bg-[#D92335]' : 'bg-transparent'}`} />
        </button>

        {/* 4. Profile */}
        <button
          onClick={() => setActiveDelegateTab('profile')}
          className={`flex-1 flex flex-col items-center justify-end h-full transition-colors relative cursor-pointer ${
            isProfileActive ? 'text-[#D92335]' : 'text-[#4B5563] hover:text-[#181818]'
          }`}
          aria-label="Profile"
        >
          <div className="relative mb-0.5">
            <User className={`w-[22px] h-[22px] ${isProfileActive ? 'stroke-[2.2] text-[#D92335]' : 'stroke-[1.8]'}`} />
          </div>
          <span className={`text-[10.5px] leading-tight tracking-tight ${isProfileActive ? 'font-bold text-[#D92335]' : 'font-medium text-[#4B5563]'}`}>
            Profile
          </span>
          <div className={`w-5 h-[2.5px] rounded-full mt-0.5 transition-all ${isProfileActive ? 'bg-[#D92335]' : 'bg-transparent'}`} />
        </button>
      </div>
    </nav>
  );
};
