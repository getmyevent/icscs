'use client';

import React, { useState, useMemo } from 'react';
import { Search, User, X, Download, Calendar, Tag, ArrowRight } from 'lucide-react';
import { EVENT_CONFIG, POSTER_CATEGORIES, PosterRecord, PosterCategory } from '../../lib/eventConfig';
import { INITIAL_ATTENDEES } from '../../lib/mockData';
import { useStore } from '../../lib/store';
import { Person } from '../../types';

const normalizeTitle = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const nameTokens = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^(Prof\.|Dr\.)\s+/i, '')
    .trim()
    .toLowerCase()
    .split(/[\s.]+/)
    .filter(Boolean);

const isSamePersonName = (a: string, b: string): boolean => {
  const ta = nameTokens(a);
  const tb = nameTokens(b);
  if (!ta.length || !tb.length) return false;

  const lastA = ta[ta.length - 1];
  const lastB = tb[tb.length - 1];
  const joinedLastA = ta.length >= 2 ? ta.slice(-2).join('') : lastA;
  const joinedLastB = tb.length >= 2 ? tb.slice(-2).join('') : lastB;
  if (lastA !== lastB && joinedLastA !== lastB && lastA !== joinedLastB) {
    return false;
  }

  const fa = ta[0];
  const fb = tb[0];
  if (fa === fb) {
    return true;
  }
  if ((fa.length === 1 && fb.startsWith(fa)) || (fb.length === 1 && fa.startsWith(fb))) {
    return true;
  }
  if (fa.length >= 5 && fb.length >= 5 && (fa.startsWith(fb) || fb.startsWith(fa))) {
    return true;
  }
  return false;
};

const inferPosterCategory = (text: string): Exclude<PosterCategory, 'All'> => {
  const t = text.toLowerCase();
  if (/(hydrogen|electrocatal|battery|solar|fuel|energy|perovskite)/.test(t)) return 'Clean Energy';
  if (/(waste|polystyrene|plastic|upcycl|recycl)/.test(t)) return 'Circular Economy';
  if (/(water|microdroplet|environment|pollut)/.test(t)) return 'Environmental Chemistry';
  if (/(polymer|material|cluster|nanocrystal|framework)/.test(t)) return 'Renewable Materials';
  if (/(bio|medicinal|drug|natural product|peptide|enzyme)/.test(t)) return 'Bioresources';
  if (/(cataly|photocatal|radical|coupling|superbase|cycloprop|functionalization)/.test(t)) return 'Sustainable Catalysis';
  return 'Green Chemistry';
};

export const DelegatePosters: React.FC = () => {
  const { sessions, attendees, posters } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<PosterCategory>('All');
  const [selectedPoster, setSelectedPoster] = useState<PosterRecord | null>(null);

  const allAbstracts = useMemo(() => {
    const pool: Person[] = [...INITIAL_ATTENDEES, ...attendees];
    const usedPosterIds = new Set<string>();
    const talkEntries: { order: number; record: PosterRecord }[] = [];

    for (const s of sessions) {
      const m = s.title.match(/^(PL|IL|FT)[-\s](\d+):\s*(.*)$/);
      if (!m) continue;
      const prefix = m[1];
      const num = parseInt(m[2], 10);
      const code = `${prefix}-${m[2]}`;
      const spkId = s.speakerId || (s.speakerIds && s.speakerIds[0]) || '';
      const spk =
        (spkId ? pool.find((p) => p.id === spkId) : undefined) ||
        pool.find((p) => p.name.toLowerCase() === s.speakerName.toLowerCase());

      const talkTitle = spk?.talkTitle?.trim() || m[3].trim();
      const normTalkTitle = normalizeTitle(talkTitle);

      const matchedPoster =
        posters.find((p) => normalizeTitle(p.title) === normTalkTitle) ||
        posters.find(
          (p) =>
            (spk && isSamePersonName(spk.name, p.presentingAuthor)) ||
            isSamePersonName(s.speakerName, p.presentingAuthor)
        );

      if (matchedPoster) {
        usedPosterIds.add(matchedPoster.id);
      }

      const abstractText = spk?.abstract?.trim() || matchedPoster?.abstract?.trim() || '';
      if (!abstractText) continue;

      const resolvedTitle = matchedPoster?.title || talkTitle;
      const resolvedAuthor = spk?.name || matchedPoster?.presentingAuthor || s.speakerName;
      const resolvedInstitution =
        s.speakerCompany || spk?.company || spk?.affiliation || matchedPoster?.institution || '';
      const resolvedPdfUrl = spk?.bioSketchUrl || matchedPoster?.pdfUrl || '';
      const resolvedAvatar = spk?.avatar || matchedPoster?.authorAvatar;
      const resolvedCategory =
        matchedPoster?.category ||
        inferPosterCategory(`${resolvedTitle} ${abstractText} ${(spk?.interests || []).join(' ')}`);

      const prefixRank = prefix === 'PL' ? 0 : prefix === 'IL' ? 10000 : 20000;
      talkEntries.push({
        order: prefixRank + num,
        record: {
          id: matchedPoster ? `${matchedPoster.id}-${code}` : `abstract-${s.id}`,
          posterId: code,
          title: resolvedTitle,
          presentingAuthor: resolvedAuthor,
          authorAvatar: resolvedAvatar,
          coAuthors: matchedPoster?.coAuthors || [],
          institution: resolvedInstitution,
          category: resolvedCategory,
          pdfUrl: resolvedPdfUrl,
          sessionInfo: `Day ${s.day} · ${s.timeRange} · ${s.room}`,
          abstract: abstractText,
        },
      });
    }

    talkEntries.sort((a, b) => a.order - b.order);
    const remainingPosters = posters.filter((p) => !usedPosterIds.has(p.id));
    return [...talkEntries.map((e) => e.record), ...remainingPosters];
  }, [sessions, attendees, posters]);

  const filteredPosters = useMemo(() => {
    let results = allAbstracts;

    if (activeCategory !== 'All') {
      results = results.filter((p) => p.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      results = results.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.presentingAuthor.toLowerCase().includes(q) ||
          p.institution.toLowerCase().includes(q) ||
          p.posterId.toLowerCase().includes(q)
      );
    }

    return results;
  }, [allAbstracts, searchQuery, activeCategory]);

  return (
    <div className="flex-1 bg-[#F8F7F4] flex flex-col h-full overflow-hidden select-none">
      {/* Top Fixed Header matching reference mockup */}
      <div className="shrink-0 bg-[#F8F7F4] px-3 z-10">
        <div className="pt-4 pb-2.5">
          <p className="text-[10.5px] uppercase tracking-[0.15em] text-[#6B6B6B] font-semibold mb-0.5">
            {EVENT_CONFIG.shortName} · DIRECTORY
          </p>
          <h1 className="text-[29px] font-sans font-semibold text-[#181818] tracking-tight leading-none">
            Abstracts
          </h1>
        </div>

        {/* Search Input */}
        <div className="relative mb-2.5">
          <Search className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="poster-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, author or institution"
            className="w-full h-11 bg-white border border-[#E5E7EB] rounded-2xl pl-10 pr-9 text-[13px] focus:ring-2 focus:ring-[#D92335]/20 focus:border-[#D92335] outline-none text-[#181818] placeholder-[#9CA3AF] shadow-2xs transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Filter Chips */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2.5">
          {POSTER_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#D92335] text-white font-semibold shadow-xs'
                  : 'bg-white text-[#374151] border border-[#DEDCD7] hover:border-gray-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Poster List */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-6 no-scrollbar">
        {/* Count row */}
        <div className="pt-3 pb-2.5 px-0.5">
          <p className="text-[13.5px] font-bold text-[#181818]">
            {filteredPosters.length} Abstract{filteredPosters.length !== 1 ? 's' : ''}
          </p>
        </div>

        {filteredPosters.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-[#F3F4F6] flex items-center justify-center mb-3">
              <Search className="w-7 h-7 text-[#9CA3AF]" />
            </div>
            <p className="text-[14px] font-bold text-[#374151]">No abstracts found</p>
            <p className="text-[12px] text-[#6B7280] mt-1 max-w-[240px]">
              {searchQuery
                ? `No abstracts matching "${searchQuery}"`
                : `No abstracts listed under the "${activeCategory}" category.`}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPosters.map((poster) => (
              <PosterCard
                key={poster.id}
                poster={poster}
                onSelect={() => setSelectedPoster(poster)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Poster Details / Abstract Modal */}
      {selectedPoster && (
        <PosterDetailsModal
          poster={selectedPoster}
          onClose={() => setSelectedPoster(null)}
        />
      )}
    </div>
  );
};

function AuthorAvatar({
  src,
  alt,
  className,
  fallback,
}: {
  src?: string;
  alt: string;
  className: string;
  fallback?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <>{fallback ?? null}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

interface PosterCardProps {
  poster: PosterRecord;
  onSelect: () => void;
}

function PosterCard({ poster, onSelect }: PosterCardProps) {
  return (
    <div
      onClick={onSelect}
      className="bg-white rounded-[16px] p-3.5 border border-[#E5E7EB] hover:border-[#CBD5E1] shadow-2xs hover:shadow-xs transition-all cursor-pointer group active:scale-[0.99]"
    >
      {/* Top Row: Poster Code Badge (Just like KEYNOTE box in Session Card) */}
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[9px] uppercase font-bold tracking-wider text-[#475569] bg-[#F1F5F9] px-2 py-0.5 rounded-md">
          {poster.posterId}
        </span>
      </div>

      {/* Title (Same font & styling as Session Box heading) */}
      <h3 className="text-[13px] sm:text-[13.5px] font-bold text-[#111827] leading-snug group-hover:text-[#D92335] transition-colors mb-2.5">
        {poster.title}
      </h3>

      {/* Bottom Area: Author Details with vertical divider & View details -> */}
      <div className="flex items-center justify-between gap-3 pt-0.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <AuthorAvatar
            key={poster.id}
            src={poster.authorAvatar}
            alt={poster.presentingAuthor}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover object-top border border-[#E5E7EB] shrink-0 bg-white"
            fallback={<User className="w-4 h-4 sm:w-5 sm:h-5 text-[#6B7280] stroke-[1.8] shrink-0" />}
          />
          <div className="h-6 sm:h-7 w-[1px] bg-[#E5E7EB] shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] sm:text-[13px] font-bold text-[#181818] leading-tight truncate">
              {poster.presentingAuthor}
            </p>
            {poster.institution && (
              <p className="text-[11px] sm:text-[11.5px] text-[#6B7280] leading-tight mt-0.5 truncate">
                {poster.institution}
              </p>
            )}
          </div>
        </div>

        {/* View details → */}
        <div className="flex items-center gap-1 text-[11.5px] sm:text-[12px] font-semibold text-[#181818] group-hover:text-[#D92335] transition-colors shrink-0">
          <span>View details</span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[2]" />
        </div>
      </div>
    </div>
  );
}

function PosterDetailsModal({
  poster,
  onClose,
}: {
  poster: PosterRecord;
  onClose: () => void;
}) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = () => {
    if (poster.pdfUrl) {
      const a = document.createElement('a');
      a.href = poster.pdfUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.download = '';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    setDownloading(true);
    setTimeout(() => {
      const content = `ICSCS 2026\nDepartment of Chemistry, IIT Indore & IISER Kolkata\n\nPoster ID: ${poster.posterId}\nTitle: ${poster.title}\nCategory: ${poster.category}\nPresenting Author: ${poster.presentingAuthor} (${poster.institution})\nCo-authors: ${poster.coAuthors.join(', ')}\n\nABSTRACT:\n${poster.abstract || 'No abstract text available.'}\n\n---\nConference Website: https://iitichemcon.iiti.ac.in/`;
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${poster.posterId}_abstract.txt`;
      a.click();
      URL.revokeObjectURL(url);
      setDownloading(false);
    }, 400);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-2xs p-0 sm:p-4 animate-in fade-in select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[24px] sm:rounded-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom border border-[#DEDCD7]"
      >
        {/* Modal Header */}
        <div className="px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between bg-[#F8F7F4] shrink-0 border-b border-[#E5E7EB]">
          <div className="flex items-center gap-2">
            <span className="text-[9px] uppercase font-bold tracking-wider text-[#475569] bg-[#E2E8F0] px-2 py-0.5 rounded-md">
              {poster.posterId}
            </span>
            <span className="text-[10px] font-bold tracking-wider text-[#D92335] bg-[#FFF0F2] border border-[#FCE8E8] px-2.5 py-0.5 rounded-full uppercase">
              {poster.category}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white border border-[#E5E7EB] text-[#6B7280] hover:text-[#181818] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close abstract details"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-3.5 sm:p-5 overflow-y-auto space-y-3 text-left">
          {/* Title - Compact for Mobile */}
          <div>
            <h2 className="text-[14.5px] sm:text-[15.5px] font-bold text-[#181818] leading-snug">
              {poster.title}
            </h2>
          </div>

          {/* Authors Card */}
          <div className="bg-[#FAF9F5] rounded-xl p-3 border border-[#E5E7EB] space-y-1.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[9.5px] uppercase tracking-wider font-bold text-[#6B7280]">
                  Presenting Author
                </p>
                <p className="text-[13px] font-bold text-[#181818] mt-0.5">
                  {poster.presentingAuthor}
                </p>
                <p className="text-[11.5px] text-[#6B7280]">
                  {poster.institution}
                </p>
              </div>
              <AuthorAvatar
                key={poster.id}
                src={poster.authorAvatar}
                alt={poster.presentingAuthor}
                className="w-14 h-14 rounded-xl object-cover object-top border border-[#E5E7EB] shadow-2xs shrink-0 bg-white"
              />
            </div>

            {poster.coAuthors.length > 0 && (
              <div className="pt-1.5 border-t border-[#E5E7EB]">
                <p className="text-[9.5px] uppercase tracking-wider font-bold text-[#6B7280]">
                  Co-Authors
                </p>
                <p className="text-[11.5px] text-[#374151] mt-0.5">
                  {poster.coAuthors.join(', ')}
                </p>
              </div>
            )}
          </div>

          {/* Session Presentation Details (only shown when scheduled) */}
          {poster.sessionInfo && (
            <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 border border-gray-100 text-[11px]">
              <Calendar className="w-3.5 h-3.5 text-[#D92335] shrink-0" />
              <span className="text-[#374151] font-medium truncate">{poster.sessionInfo}</span>
            </div>
          )}

          {/* Abstract */}
          {poster.abstract && (
            <div className="space-y-1 pt-0.5">
              <h4 className="text-[10px] uppercase tracking-wider font-bold text-[#6B7280]">
                Research Abstract
              </h4>
              <ul className="space-y-1.5 text-[11.5px] text-[#374151] leading-snug bg-white p-3 rounded-xl border border-[#E5E7EB]">
                {poster.abstract
                  .split('\n')
                  .map((line) => line.trim())
                  .filter(Boolean)
                  .map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D92335] mt-1.5 shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>

        {/* Modal Footer - Share button removed, full-width Download */}
        <div className="p-3 sm:p-4 border-t border-[#E5E7EB] bg-[#F8F7F4] shrink-0">
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="w-full py-2.5 bg-[#D92335] hover:bg-[#B51F32] active:scale-[0.99] text-white rounded-xl text-[12.5px] font-bold flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            <span>{downloading ? 'Preparing File...' : 'Download Abstract'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
