'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '../../lib/store';
import { INITIAL_ATTENDEES } from '../../lib/mockData';
import { ALL_ORGANIZERS, INVITED_SPEAKERS, CHIEF_GUEST } from '../../lib/eventConfig';
import { Person } from '../../types';
import { X, Mail, Phone, Linkedin, Star, Pencil, Save, FileText, ExternalLink } from 'lucide-react';

export const PersonDetailModal: React.FC = () => {
  const {
    selectedPersonId,
    setSelectedPersonId,
    attendees,
    sessions,
    savedPeopleIds,
    toggleSavePerson,
    updateAttendee,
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

  const isSaved = savedPeopleIds.includes(person.id);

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

  const hasEmail = Boolean(person.email && person.email !== 'Not publicly listed');
  const hasMobile = Boolean(person.mobile && person.mobile !== 'Not publicly listed');
  const linkedinUrl =
    person.linkedin &&
    person.linkedin !== 'https://linkedin.com' &&
    person.linkedin !== 'Not publicly listed' &&
    person.linkedin !== 'Not shared'
      ? person.linkedin.startsWith('http')
        ? person.linkedin
        : `https://${person.linkedin}`
      : '';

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
        ) : (
          /* COMPACT PROFILE VIEW (NAME, DESIGNATION, BIO, EMAIL, MOBILE, LINKEDIN) */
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
                className="w-14 h-14 rounded-full object-cover object-top shadow-2xs border border-[#E5E7EB] flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=181818&color=ffffff&bold=true`;
                }}
              />
              <div className="pt-0.5 pr-8 min-w-0 flex-1">
                <h2 className="text-[15px] sm:text-[16px] font-bold text-[#181818] leading-snug break-words">
                  {person.name}
                </h2>
                <p className="text-[12.5px] text-[#6B6B6B] mt-0.5 leading-snug">
                  {(person.company &&
                  person.designation?.toLowerCase().includes(person.company.toLowerCase())
                    ? person.designation
                    : [person.designation, person.company].filter(Boolean).join(' · ')) ||
                    'Attendee'}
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

            {/* Contact details */}
            <div className="bg-white p-3.5 rounded-[16px] border border-[#E5E7EB] space-y-2.5 text-[12.5px]">
              {/* Email */}
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[#4B5563] shrink-0">
                  <Mail className="w-4 h-4 text-[#4B5563]" />
                  Email
                </span>
                {hasEmail ? (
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
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[#4B5563] shrink-0">
                  <Phone className="w-4 h-4 text-[#4B5563]" />
                  Mobile
                </span>
                {hasMobile ? (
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
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[#4B5563] shrink-0">
                  <Linkedin className="w-4 h-4 text-[#4B5563]" />
                  LinkedIn
                </span>
                <span>
                  {linkedinUrl ? (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#181818] font-semibold hover:underline"
                    >
                      {person.name} on LinkedIn
                    </a>
                  ) : (
                    <span className="text-[#9CA3AF] italic font-normal text-[11.5px]">
                      Not publicly listed
                    </span>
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
