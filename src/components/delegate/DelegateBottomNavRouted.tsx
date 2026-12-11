'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Calendar, BookOpen, User } from 'lucide-react';
import { useStore } from '../../lib/store';

export const DelegateBottomNavRouted: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { setSelectedSessionId, setScheduleSubTab, setSessionBackTab } = useStore();

  useEffect(() => {
    router.prefetch('/delegate/home');
    router.prefetch('/delegate/agenda/allsessions');
    router.prefetch('/delegate/posters');
    router.prefetch('/delegate/profile');
  }, [router]);

  const getActiveId = (): string => {
    if (!pathname) return 'home';
    if (
      pathname === '/delegate/home' ||
      pathname === '/delegate/speakers' ||
      pathname === '/delegate/organizers' ||
      pathname === '/delegate/about' ||
      pathname === '/delegate/polls' ||
      pathname === '/delegate/map' ||
      pathname === '/delegate/sponsors' ||
      pathname.startsWith('/delegate/people')
    ) return 'home';
    if (pathname.startsWith('/delegate/agenda')) return 'agenda';
    if (pathname === '/delegate/qr') return 'badge';
    if (pathname.startsWith('/delegate/posters')) return 'posters';
    if (
      pathname === '/delegate/profile' ||
      pathname.startsWith('/delegate/profile/')
    ) return 'profile';
    return 'home';
  };

  const activeId = getActiveId();

  const handleNavClick = (id: string, href: string) => {
    if (id === 'agenda') {
      setSelectedSessionId(null);
      setScheduleSubTab('all');
      setSessionBackTab('schedule');
    }
    if (id === 'home') {
      setSelectedSessionId(null);
    }
    router.push(href);
  };

  return (
    <nav className="flex-shrink-0 w-full z-40 bg-white border-t border-[#E5E7EB] pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.03)] select-none">
      <div className="flex items-end justify-between max-w-md mx-auto relative h-[58px] px-1 pb-1.5">
        {/* 1. Home */}
        <button
          onClick={() => handleNavClick('home', '/delegate/home')}
          className={`flex-1 flex flex-col items-center justify-end h-full transition-colors relative cursor-pointer ${
            activeId === 'home' ? 'text-[#D92335]' : 'text-[#4B5563] hover:text-[#181818]'
          }`}
          aria-label="Home"
        >
          <div className="relative mb-0.5">
            <Home className={`w-[22px] h-[22px] ${activeId === 'home' ? 'stroke-[2.2] text-[#D92335]' : 'stroke-[1.8]'}`} />
          </div>
          <span className={`text-[10.5px] leading-tight tracking-tight ${activeId === 'home' ? 'font-bold text-[#D92335]' : 'font-medium text-[#4B5563]'}`}>
            Home
          </span>
          <div className={`w-5 h-[2.5px] rounded-full mt-0.5 transition-all ${activeId === 'home' ? 'bg-[#D92335]' : 'bg-transparent'}`} />
        </button>

        {/* 2. Agenda */}
        <button
          onClick={() => handleNavClick('agenda', '/delegate/agenda/allsessions')}
          className={`flex-1 flex flex-col items-center justify-end h-full transition-colors relative cursor-pointer ${
            activeId === 'agenda' ? 'text-[#D92335]' : 'text-[#4B5563] hover:text-[#181818]'
          }`}
          aria-label="Agenda"
        >
          <div className="relative mb-0.5">
            <Calendar className={`w-[22px] h-[22px] ${activeId === 'agenda' ? 'stroke-[2.2] text-[#D92335]' : 'stroke-[1.8]'}`} />
          </div>
          <span className={`text-[10.5px] leading-tight tracking-tight ${activeId === 'agenda' ? 'font-bold text-[#D92335]' : 'font-medium text-[#4B5563]'}`}>
            Agenda
          </span>
          <div className={`w-5 h-[2.5px] rounded-full mt-0.5 transition-all ${activeId === 'agenda' ? 'bg-[#D92335]' : 'bg-transparent'}`} />
        </button>

        {/* 3. Abstracts */}
        <button
          onClick={() => handleNavClick('posters', '/delegate/posters')}
          className={`flex-1 flex flex-col items-center justify-end h-full transition-colors relative cursor-pointer ${
            activeId === 'posters' ? 'text-[#D92335]' : 'text-[#4B5563] hover:text-[#181818]'
          }`}
          aria-label="Abstracts"
        >
          <div className="relative mb-0.5">
            <BookOpen className={`w-[22px] h-[22px] ${activeId === 'posters' ? 'stroke-[2.2] text-[#D92335]' : 'stroke-[1.8]'}`} />
          </div>
          <span className={`text-[10.5px] leading-tight tracking-tight ${activeId === 'posters' ? 'font-bold text-[#D92335]' : 'font-medium text-[#4B5563]'}`}>
            Abstracts
          </span>
          <div className={`w-5 h-[2.5px] rounded-full mt-0.5 transition-all ${activeId === 'posters' ? 'bg-[#D92335]' : 'bg-transparent'}`} />
        </button>

        {/* 4. Profile */}
        <button
          onClick={() => handleNavClick('profile', '/delegate/profile')}
          className={`flex-1 flex flex-col items-center justify-end h-full transition-colors relative cursor-pointer ${
            activeId === 'profile' ? 'text-[#D92335]' : 'text-[#4B5563] hover:text-[#181818]'
          }`}
          aria-label="Profile"
        >
          <div className="relative mb-0.5">
            <User className={`w-[22px] h-[22px] ${activeId === 'profile' ? 'stroke-[2.2] text-[#D92335]' : 'stroke-[1.8]'}`} />
          </div>
          <span className={`text-[10.5px] leading-tight tracking-tight ${activeId === 'profile' ? 'font-bold text-[#D92335]' : 'font-medium text-[#4B5563]'}`}>
            Profile
          </span>
          <div className={`w-5 h-[2.5px] rounded-full mt-0.5 transition-all ${activeId === 'profile' ? 'bg-[#D92335]' : 'bg-transparent'}`} />
        </button>
      </div>
    </nav>
  );
};
