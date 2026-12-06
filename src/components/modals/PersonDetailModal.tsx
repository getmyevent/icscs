'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '../../lib/store';
import { INITIAL_ATTENDEES } from '../../lib/mockData';
import { ALL_ORGANIZERS, INVITED_SPEAKERS, CHIEF_GUEST } from '../../lib/eventConfig';
import { Person } from '../../types';
import { X, Mail, Phone, Linkedin, Twitter, Star, Pencil, Save, Globe, FileText, ExternalLink } from 'lucide-react';

export const PersonDetailModal: React.FC = () => {
  const {
    selectedPersonId,
    setSelectedPersonId,
    attendees,
    sessions,
    connections,
    connectWith,
    disconnectFrom,
    savedPeopleIds,
    toggleSavePerson,
    updateAttendee,
    currentUser,
    role,
  } = useStore();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    designation: '',
    company: '',
    bio: '',
    email: '',
    mobile: '',
    linkedin: '',
    twitter: '',
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPersonId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSelectedPersonId]);

  if (!selectedPersonId) return null;

  const normalizedSearch = (selectedPersonId || '').toLowerCase().trim();

  // Multi-tier resolution:
  const person: Person | null =
    (INVITED_SPEAKERS.find((s) => s.id === selectedPersonId) as unknown as Person) ||
    (CHIEF_GUEST.id === selectedPersonId ? (CHIEF_GUEST as unknown as Person) : null) ||
    attendees.find((a) => a.id === selectedPersonId) ||
    INITIAL_ATTENDEES.find((a) => a.id === selectedPersonId) ||
    (ALL_ORGANIZERS.find((o) => o.id === selectedPersonId) as unknown as Person) ||
    (INVITED_SPEAKERS.find((s) => s.name.toLowerCase() === normalizedSearch) as unknown as Person) ||
    attendees.find((a) => a.name.toLowerCase() === normalizedSearch) ||
    INITIAL_ATTENDEES.find((a) => a.name.toLowerCase() === normalizedSearch) ||
    (ALL_ORGANIZERS.find((o) => o.name.toLowerCase() === normalizedSearch) as unknown as Person) ||
    attendees.find((a) => a.id.toLowerCase().includes(normalizedSearch)) ||
    INITIAL_ATTENDEES.find((a) => a.id.toLowerCase().includes(normalizedSearch)) ||
    (() => {
      // Find matching session
      for (const s of (sessions || [])) {
        const matches =
          s.speakerId === selectedPersonId ||
          `spk-${s.id}` === selectedPersonId ||
          (s.speakerIds && s.speakerIds.includes(selectedPersonId)) ||
          s.speakerName?.toLowerCase() === normalizedSearch ||
          (s.speakerName && normalizedSearch.includes(s.speakerName.toLowerCase()));

        if (matches) {
          return {
            id: selectedPersonId,
            name: s.speakerName,
            designation: s.speakerDesignation || 'Keynote Speaker',
            company: s.speakerCompany || 'Department of Chemistry, IIT Indore',
            role: 'speaker' as const,
            bio: `${s.speakerName} is a distinguished researcher and speaker at Sustainable Chemistry-IV 2026, IIT Indore, presenting on "${s.title}". Active in advancing sustainable chemical research and academic innovation.`,
            interests: ['Sustainable Chemistry', 'Green Chemistry', 'Catalysis', 'Renewable Energy', 'Chemical Sciences'],
            skills: ['Chemical Research', 'Academic Leadership', 'Green Synthesis'],
            email: 'Not publicly listed',
            mobile: 'Not publicly listed',
            linkedin: 'https://linkedin.com',
            privacy: {
              preset: 'Open' as const,
              shareEmail: false,
              sharePhone: false,
              shareLinkedIn: true,
              shareTwitter: false,
            },
            checkedIn: true,
            ticketType: 'Speaker',
            registrationId: `#SPK-${selectedPersonId.slice(-4).toUpperCase()}`,
            relevanceScore: 98,
          } as Person;
        }
      }
      return null;
    })();

  if (!person) return null;

  const isConnected = connections.some((c) => c.personId === person.id && c.status === 'connected');
  const isPending = connections.some((c) => c.personId === person.id && c.status === 'pending');
  const isSaved = savedPeopleIds.includes(person.id);

  const isSpeaker =
    person.role === 'speaker' ||
    person.ticketType === 'Speaker' ||
    person.ticketType === 'Speaker Pass' ||
    person.ticketType === 'Chief Guest' ||
    !!person.talkTitle ||
    !!person.abstract;

  const matchingSession = (sessions || []).find(
    (s) =>
      s.speakerId === person.id ||
      (s.speakerIds && s.speakerIds.includes(person.id)) ||
      (s.speakerName && s.speakerName.toLowerCase() === person.name.toLowerCase())
  );

  const talkTitle = person.talkTitle || matchingSession?.title || 'Keynote Presentation: Sustainable Chemistry';
  const talkAbstract = person.abstract || matchingSession?.description || '';

  const handleStartEdit = () => {
    setEditForm({
      name: person.name || '',
      designation: person.designation || '',
      company: person.company || '',
      bio: person.bio || '',
      email: person.email || '',
      mobile: person.mobile || '',
      linkedin: person.linkedin || '',
      twitter: person.twitter || '',
    });
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    setIsSaving(true);
    try {
      await updateAttendee(person.id, editForm);
      setIsEditing(false);
    } catch {
      // toast in store
    } finally {
      setIsSaving(false);
    }
  };

  const handleConnect = () => {
    if (isConnected || isPending) {
      disconnectFrom(person.id);
    } else {
      connectWith(person.id, 'direct');
    }
  };

  return (
    <div
      onClick={() => setSelectedPersonId(null)}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 animate-in fade-in select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-4 sm:p-5 space-y-3.5 shadow-2xl border border-[#DEDCD7]"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-[#DEDCD7]">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#DC2626]">
            {person.role === 'speaker' || person.ticketType === 'Speaker' || person.ticketType === 'Speaker Pass' || person.ticketType === 'Chief Guest'
              ? 'Featured Speaker Profile'
              : (person as any).category || person.ticketType?.includes('Convenor') || person.ticketType?.includes('Convener') || person.ticketType?.includes('Chair') || person.ticketType?.includes('Secretary') || person.ticketType?.includes('Patron') || person.ticketType?.includes('Member')
              ? 'Organizing Committee Profile'
              : 'Attendee Profile'}
          </span>
          <div className="flex items-center gap-1.5">
            {!isEditing && role === 'organizer' && (
              <button
                onClick={handleStartEdit}
                className="p-1 rounded-md text-[#6B6B6B] hover:text-[#181818] hover:bg-gray-100 transition-colors"
                title="Edit Info"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => setSelectedPersonId(null)}
              className="p-1 rounded-md text-[#6B6B6B] hover:text-[#181818] hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {isEditing && role === 'organizer' ? (
          /* EDIT MODE */
          <div className="space-y-3 pt-1 text-xs">
            <h3 className="font-bold text-[#181818] text-sm pb-1 border-b border-gray-100">
              Edit Attendee Information
            </h3>

            <div className="space-y-1">
              <label className="font-semibold text-[#4B5563]">Full Name</label>
              <input
                type="text"
                value={editForm.name}
                onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#DEDCD7] text-xs focus:outline-none focus:ring-1 focus:ring-[#181818]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="font-semibold text-[#4B5563]">Designation</label>
                <input
                  type="text"
                  value={editForm.designation}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, designation: e.target.value }))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#DEDCD7] text-xs focus:outline-none focus:ring-1 focus:ring-[#181818]"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-[#4B5563]">Company</label>
                <input
                  type="text"
                  value={editForm.company}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, company: e.target.value }))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#DEDCD7] text-xs focus:outline-none focus:ring-1 focus:ring-[#181818]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[#4B5563]">Bio / Description</label>
              <textarea
                rows={3}
                value={editForm.bio}
                onChange={(e) => setEditForm((prev) => ({ ...prev, bio: e.target.value }))}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#DEDCD7] text-xs focus:outline-none focus:ring-1 focus:ring-[#181818] resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="font-semibold text-[#4B5563]">Email</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#DEDCD7] text-xs focus:outline-none focus:ring-1 focus:ring-[#181818]"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-[#4B5563]">Mobile</label>
                <input
                  type="text"
                  value={editForm.mobile}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, mobile: e.target.value }))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#DEDCD7] text-xs focus:outline-none focus:ring-1 focus:ring-[#181818]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[#4B5563]">LinkedIn URL</label>
              <input
                type="text"
                placeholder="https://linkedin.com/in/username"
                value={editForm.linkedin}
                onChange={(e) => setEditForm((prev) => ({ ...prev, linkedin: e.target.value }))}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#DEDCD7] text-xs focus:outline-none focus:ring-1 focus:ring-[#181818]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={isSaving}
                className="px-3.5 py-1.5 rounded-lg bg-[#181818] text-white hover:bg-black font-semibold flex items-center gap-1.5 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        ) : isSpeaker ? (
          /* SPEAKER VIEW - MATCHING EXACT TEMPLATE:
             Title
             Speaker*
             Affiliation
             e-mail:
             Abstract:
             Bio-Sketch of Speaker
             Prof. XXXXXX
             Position | Recent Photo
             Department of XXXX
             Affiliation
             e-Mail:
             Homepage:
             About Speaker:
             Positions Held:
             Research Interests:
             Awards and Honours:
             Other Information (if any):
          */
          <div className="space-y-4 pt-1">
            {/* Top Star action */}
            <div className="flex items-center justify-between pb-1">
              <span className="inline-block text-[10px] font-bold text-[#DC2626] bg-[#FEF2F2] border border-[#FEE2E2] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                {(person as any).category || person.ticketType || 'Keynote Speaker'}
              </span>
              <button
                onClick={() => toggleSavePerson(person.id)}
                className="p-1 text-[#9CA3AF] hover:text-amber-500 transition-colors"
                title={isSaved ? "Remove from Saved" : "Save Speaker"}
              >
                <Star className={`w-5 h-5 ${isSaved ? 'fill-amber-400 text-amber-500' : 'text-[#9CA3AF]'}`} />
              </button>
            </div>

            {/* 1. TALK / ABSTRACT SECTION */}
            <div className="bg-[#FAF9F5] p-3.5 rounded-[16px] border border-[#E5E7EB] space-y-3">
              {/* Title */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                  Title
                </span>
                <h3 className="text-[14px] sm:text-[15px] font-bold text-[#181818] leading-snug mt-0.5">
                  {talkTitle}
                </h3>
              </div>

              {/* Speaker* */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                  Speaker*
                </span>
                <p className="text-[13px] font-bold text-[#181818] mt-0.5">
                  {person.name}
                </p>
              </div>

              {/* Affiliation */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                  Affiliation
                </span>
                <p className="text-[12px] text-[#374151] font-medium mt-0.5">
                  {person.affiliation || person.company}
                </p>
              </div>

              {/* e-mail: */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                  e-mail:
                </span>
                {person.email ? (
                  <a
                    href={`mailto:${person.email}`}
                    className="inline-flex items-center gap-1.5 text-[12px] text-[#181818] font-semibold hover:underline mt-0.5"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#181818]" />
                    <span>{person.email}</span>
                  </a>
                ) : (
                  <span className="text-[11.5px] text-[#9CA3AF] italic">Not publicly listed</span>
                )}
              </div>

              {/* Abstract: */}
              {talkAbstract && (
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Abstract:
                  </span>
                  <div className="mt-1 bg-white p-3 rounded-[12px] border border-[#E5E7EB] text-[12px] text-[#374151] leading-relaxed">
                    <p>{talkAbstract}</p>
                  </div>
                </div>
              )}
            </div>

            {/* 2. BIO-SKETCH OF SPEAKER SECTION */}
            <div className="space-y-3 pt-1">
              <div className="pb-1 border-b border-[#E5E7EB]">
                <h3 className="text-[13px] font-extrabold uppercase tracking-wide text-[#181818]">
                  Bio-Sketch of Speaker
                </h3>
              </div>

              {/* Speaker Header Card: Prof. XXXXXX, Position, Department, Affiliation, e-Mail, Homepage & Recent Photo */}
              <div className="bg-white p-3.5 rounded-[16px] border border-[#E5E7EB] flex items-start gap-3">
                <div className="flex-1 min-w-0 space-y-1.5 text-[12px]">
                  <div>
                    <h4 className="text-[15px] font-bold text-[#181818] leading-tight">
                      {person.name}
                    </h4>
                    <p className="text-[12px] font-semibold text-[#181818] mt-0.5 leading-snug">
                      <span className="text-[#6B7280] font-normal">Position: </span>
                      {person.designation}
                    </p>
                  </div>

                  {person.department && (
                    <p className="text-[11.5px] text-[#374151] leading-snug">
                      <span className="text-[#6B7280]">Department: </span>
                      {person.department}
                    </p>
                  )}

                  <p className="text-[11.5px] text-[#374151] leading-snug">
                    <span className="text-[#6B7280]">Affiliation: </span>
                    {person.affiliation || person.company}
                  </p>

                  {person.email && (
                    <p className="text-[11.5px] text-[#181818] leading-snug">
                      <span className="text-[#6B7280]">e-Mail: </span>
                      <a
                        href={`mailto:${person.email}`}
                        className="font-semibold text-[#181818] hover:underline"
                      >
                        {person.email}
                      </a>
                    </p>
                  )}

                  {person.homepage && (
                    <p className="text-[11.5px] text-[#181818] leading-snug truncate">
                      <span className="text-[#6B7280]">Homepage: </span>
                      <a
                        href={person.homepage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#181818] hover:underline"
                        title={person.homepage}
                      >
                        {person.homepage.replace(/^https?:\/\/(www\.)?/, '')}
                      </a>
                    </p>
                  )}
                </div>

                {/* Recent Photo */}
                <div className="shrink-0 flex flex-col items-center">
                  <div className="w-[74px] h-[92px] rounded-[12px] overflow-hidden bg-[#F1F5F9] border border-[#E5E7EB] shadow-2xs flex items-center justify-center">
                    {person.avatar ? (
                      <img
                        src={person.avatar}
                        alt={person.name}
                        className="w-full h-full object-cover object-top"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="font-bold text-xs text-[#181818]">
                        {person.name
                          .replace(/^(Prof\.|Dr\.)\s+/i, '')
                          .split(' ')
                          .filter(Boolean)
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)}
                      </div>
                    )}
                  </div>
                  <span className="text-[9px] text-[#6B7280] font-semibold mt-1">
                    Recent Photo
                  </span>
                </div>
              </div>

              {/* About Speaker: */}
              {person.bio && (
                <div className="space-y-1">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                    About Speaker:
                  </span>
                  <div className="bg-[#FAF9F5] p-3 rounded-[14px] border border-[#E5E7EB] text-[12px] text-[#374151] leading-relaxed">
                    <p>{person.bio}</p>
                  </div>
                </div>
              )}

              {/* Positions Held: */}
              {person.positionsHeld && person.positionsHeld.length > 0 && (
                <div className="space-y-1">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Positions Held:
                  </span>
                  <ul className="bg-white p-3 rounded-[14px] border border-[#E5E7EB] space-y-1 text-[11.5px] text-[#374151]">
                    {person.positionsHeld.map((pos, idx) => (
                      <li key={idx} className="flex items-start gap-1.5 leading-snug">
                        <span className="text-[#9CA3AF] shrink-0 font-bold">•</span>
                        <span>{pos}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Research Interests: */}
              {((person.researchInterests && person.researchInterests.length > 0) || (person.interests && person.interests.length > 0)) && (
                <div className="space-y-1">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Research Interests:
                  </span>
                  <div className="bg-white p-3 rounded-[14px] border border-[#E5E7EB] flex flex-wrap gap-1.5">
                    {(person.researchInterests || person.interests).map((interest, idx) => (
                      <span
                        key={idx}
                        className="inline-block text-[11px] font-medium text-[#181818] bg-[#F3F4F6] border border-[#E5E7EB] px-2.5 py-0.5 rounded-md"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Awards and Honours: */}
              {person.awardsHonours && person.awardsHonours.length > 0 && (
                <div className="space-y-1">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Awards and Honours:
                  </span>
                  <ul className="bg-white p-3 rounded-[14px] border border-[#E5E7EB] space-y-1 text-[11.5px] text-[#374151]">
                    {person.awardsHonours.map((award, idx) => (
                      <li key={idx} className="flex items-start gap-1.5 leading-snug">
                        <span className="text-[#9CA3AF] shrink-0 font-bold">•</span>
                        <span>{award}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Other Information (if any): */}
              {person.otherInfo && (
                <div className="space-y-1">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Other Information (if any):
                  </span>
                  <div className="bg-white p-3 rounded-[14px] border border-[#E5E7EB] text-[12px] text-[#374151] leading-relaxed">
                    <p>{person.otherInfo}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Action: Close button */}
            <div className="pt-2">
              <button
                onClick={() => setSelectedPersonId(null)}
                className="w-full py-3 bg-[#FAF7F2] hover:bg-[#F2ECE3] border border-[#E5E7EB] text-[#181818] font-bold text-[14px] rounded-2xl shadow-2xs transition-colors cursor-pointer active:scale-[0.99]"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* STANDARD ATTENDEE / ORGANIZER VIEW */
          <>
            {/* Identity & Avatar */}
            <div className="flex items-start gap-3 relative">
              <button
                onClick={() => toggleSavePerson(person.id)}
                className="absolute top-0 right-0 p-1 text-[#9CA3AF] hover:text-amber-500 transition-colors"
                title={isSaved ? "Remove from Saved" : "Save Person"}
              >
                <Star className={`w-5 h-5 ${isSaved ? 'fill-amber-400 text-amber-500' : 'text-[#9CA3AF]'}`} />
              </button>

              <img
                src={person.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=181818&color=ffffff&bold=true`}
                alt={person.name}
                className="w-14 h-14 rounded-full object-cover shadow-2xs border border-[#E5E7EB] flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=181818&color=ffffff&bold=true`;
                }}
              />
              <div className="pt-0.5 pr-8 min-w-0 flex-1">
                <h2 className="text-[15px] sm:text-[16px] font-bold text-[#181818] leading-snug break-words">
                  {person.name}
                </h2>
                <p className="text-[12.5px] text-[#6B6B6B] mt-0.5 leading-snug">
                  {[person.designation, person.company].filter(Boolean).join(' · ') || 'Attendee'}
                </p>
                <div className="mt-1.5">
                  <span className="inline-block text-[11px] font-medium text-[#4B5563] bg-[#F3F4F6] px-2.5 py-0.5 rounded-md">
                    {person.ticketType || (person.role === 'speaker' ? 'Speaker' : 'Delegate')}
                  </span>
                </div>
              </div>
            </div>

            {/* Bio Box */}
            {person.bio && (
              <div className="text-[13px] text-[#4B5563] leading-relaxed bg-[#FAF9F5] p-3.5 rounded-[16px] border border-[#E5E7EB] space-y-2">
                <p>{person.bio}</p>
                {(person as any).bioSketchUrl && (
                  <a
                    href={(person as any).bioSketchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#D92335] hover:underline"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Bio-sketch (PDF)</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            {/* Contact details in black */}
            <div className="bg-white p-3.5 rounded-[16px] border border-[#E5E7EB] space-y-2.5 text-[12.5px]">
              {/* Email */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#4B5563]">
                  <Mail className="w-4 h-4 text-[#4B5563]" />
                  Email
                </span>
                {person.email ? (
                  <a
                    href={`mailto:${person.email}`}
                    className="text-[#181818] font-semibold hover:underline truncate max-w-[220px]"
                    title={person.email}
                  >
                    {person.email}
                  </a>
                ) : (
                  <span className="text-[#9CA3AF] italic font-normal text-[11.5px]">
                    Not publicly listed
                  </span>
                )}
              </div>

              {/* Mobile */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#4B5563]">
                  <Phone className="w-4 h-4 text-[#4B5563]" />
                  Mobile
                </span>
                {person.mobile ? (
                  <a
                    href={`tel:${person.mobile.replace(/\s+/g, '')}`}
                    className="text-[#181818] font-semibold hover:underline font-mono"
                  >
                    {person.mobile}
                  </a>
                ) : (
                  <span className="text-[#9CA3AF] italic font-normal text-[11.5px]">
                    Not publicly listed
                  </span>
                )}
              </div>

              {/* LinkedIn */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#4B5563]">
                  <Linkedin className="w-4 h-4 text-[#4B5563]" />
                  LinkedIn
                </span>
                <span>
                  {person.linkedin && person.linkedin !== 'https://linkedin.com' ? (
                    <a
                      href={person.linkedin.startsWith('http') ? person.linkedin : `https://${person.linkedin}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#181818] font-semibold hover:underline"
                    >
                      {person.name} on LinkedIn
                    </a>
                  ) : (
                    <span className="text-[#9CA3AF] italic font-normal text-[11.5px]">Not shared</span>
                  )}
                </span>
              </div>
            </div>

            {/* Bottom Action: Close button */}
            <div className="pt-1">
              <button
                onClick={() => setSelectedPersonId(null)}
                className="w-full py-3 bg-[#FAF7F2] hover:bg-[#F2ECE3] border border-[#E5E7EB] text-[#181818] font-bold text-[14px] rounded-2xl shadow-2xs transition-colors cursor-pointer active:scale-[0.99]"
              >
                Close
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
