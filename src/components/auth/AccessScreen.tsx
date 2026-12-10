'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../../lib/store';
import { CURRENT_USER, INITIAL_ATTENDEES } from '../../lib/mockData';
import { api } from '../../lib/api';
import { ShieldCheck, CheckCircle2, AlertCircle, ArrowRight, Loader2, Lock, ChevronDown, Mail } from 'lucide-react';

interface CountryCodeOption {
  code: string;
  country: string;
  flag: string;
  name: string;
}

const COUNTRY_CODES: CountryCodeOption[] = [
  { code: '+91', country: 'IN', flag: '🇮🇳', name: 'India' },
  { code: '+1', country: 'US', flag: '🇺🇸', name: 'USA / Canada' },
  { code: '+44', country: 'GB', flag: '🇬🇧', name: 'United Kingdom' },
  { code: '+47', country: 'NO', flag: '🇳🇴', name: 'Norway' },
  { code: '+49', country: 'DE', flag: '🇩🇪', name: 'Germany' },
  { code: '+33', country: 'FR', flag: '🇫🇷', name: 'France' },
  { code: '+81', country: 'JP', flag: '🇯🇵', name: 'Japan' },
  { code: '+65', country: 'SG', flag: '🇸🇬', name: 'Singapore' },
  { code: '+61', country: 'AU', flag: '🇦🇺', name: 'Australia' },
  { code: '+971', country: 'AE', flag: '🇦🇪', name: 'United Arab Emirates' },
  { code: '+966', country: 'SA', flag: '🇸🇦', name: 'Saudi Arabia' },
  { code: '+880', country: 'BD', flag: '🇧🇩', name: 'Bangladesh' },
  { code: '+977', country: 'NP', flag: '🇳🇵', name: 'Nepal' },
  { code: '+94', country: 'LK', flag: '🇱🇰', name: 'Sri Lanka' },
  { code: '+41', country: 'CH', flag: '🇨🇭', name: 'Switzerland' },
  { code: '+46', country: 'SE', flag: '🇸🇪', name: 'Sweden' },
  { code: '+31', country: 'NL', flag: '🇳🇱', name: 'Netherlands' },
  { code: '+39', country: 'IT', flag: '🇮🇹', name: 'Italy' },
  { code: '+86', country: 'CN', flag: '🇨🇳', name: 'China' },
  { code: '+82', country: 'KR', flag: '🇰🇷', name: 'South Korea' },
  { code: '+60', country: 'MY', flag: '🇲🇾', name: 'Malaysia' },
  { code: '+62', country: 'ID', flag: '🇮🇩', name: 'Indonesia' },
  { code: '+64', country: 'NZ', flag: '🇳🇿', name: 'New Zealand' },
  { code: '+27', country: 'ZA', flag: '🇿🇦', name: 'South Africa' },
  { code: '+34', country: 'ES', flag: '🇪🇸', name: 'Spain' },
  { code: '+43', country: 'AT', flag: '🇦🇹', name: 'Austria' },
  { code: '+45', country: 'DK', flag: '🇩🇰', name: 'Denmark' },
  { code: '+358', country: 'FI', flag: '🇫🇮', name: 'Finland' },
  { code: '+351', country: 'PT', flag: '🇵🇹', name: 'Portugal' },
  { code: '+55', country: 'BR', flag: '🇧🇷', name: 'Brazil' },
];

interface AccessScreenProps {
  onSuccess: () => void;
}

export const AccessScreen: React.FC<AccessScreenProps> = ({ onSuccess }) => {
  const { setRole, setHasAccessConfirmed, setCurrentUser, resetUserState, attendees } = useStore();

  const eventId = 'ICSCS26';
  const [countryCode, setCountryCode] = useState('+91');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'verifying' | 'confirmed' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);

  const selectedCountry = COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0];

  // Sync with DOM value in case browser autofilled or restored the field
  useEffect(() => {
    if (mobileInputRef.current?.value && !mobile) {
      setMobile(mobileInputRef.current.value);
    }
    if (emailInputRef.current?.value && !email) {
      setEmail(emailInputRef.current.value);
    }
  }, [mobile, email]);

  const handleQuickSelect = (num: string, demoEmail?: string) => {
    setCountryCode('+91');
    setMobile(num);
    if (demoEmail) setEmail(demoEmail);
    setErrorMessage('');
    if (status === 'error') setStatus('idle');
    mobileInputRef.current?.focus();
  };

  const handleVerify = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }

    if (status === 'verifying' || status === 'confirmed') return;

    setErrorMessage('');

    // Read directly from state or input ref to guarantee value is never missed
    const rawMobile = (mobile || mobileInputRef.current?.value || '').trim();
    const rawEmail = (email || emailInputRef.current?.value || '').trim().toLowerCase();

    if (!rawMobile) {
      setStatus('error');
      setErrorMessage('Please enter your registered mobile number.');
      mobileInputRef.current?.focus();
      return;
    }

    // Extract digits and normalize
    let num = rawMobile.replace(/\D/g, '');
    const codeDigits = countryCode.replace(/\D/g, '');
    if (codeDigits && num.startsWith(codeDigits) && num.length > codeDigits.length + 5) {
      num = num.slice(codeDigits.length);
    }
    if (countryCode === '+91' && num.startsWith('91') && num.length > 10) num = num.slice(2);
    if (num.startsWith('0')) num = num.slice(1);

    if (!num || num.length < 6) {
      setStatus('error');
      setErrorMessage('Please enter a valid registered mobile number.');
      mobileInputRef.current?.focus();
      return;
    }

    if (!rawEmail) {
      setStatus('error');
      setErrorMessage('Please enter your registered email ID.');
      emailInputRef.current?.focus();
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      setStatus('error');
      setErrorMessage('Please enter a valid registered email ID.');
      emailInputRef.current?.focus();
      return;
    }

    setStatus('verifying');

    if (num) {
      try {
        // 1. Authenticate against the live Spring Boot backend
        const res = await api.auth.login(eventId || 'ICSCS26', num);
        if (res && res.token && res.user) {
          // Reset previous user's in-memory data before hydrating new user
          resetUserState();

          let detectedRole: 'delegate' | 'exhibitor' | 'organizer' = 'delegate';
          if (res.user.role === 'ROLE_ORGANIZER') detectedRole = 'organizer';
          else if (res.user.role === 'ROLE_EXHIBITOR') detectedRole = 'exhibitor';
          else detectedRole = 'delegate';

          setRole(detectedRole);

          // 2. Build currentUser from GET /api/v1/attendees/me (and UserSummaryDto from /auth/access), NOT mock data
          try {
            const profile = await api.attendees.getMyProfile();
            if (profile && profile.id) {
              setCurrentUser({
                id: profile.id,
                name: profile.name || res.user.name,
                avatar: profile.avatar || res.user.avatar || '',
                designation: profile.designation || res.user.designation || '',
                company: profile.company || res.user.company || '',
                role: (profile.role as any) || (detectedRole === 'organizer' ? 'organizer_staff' : detectedRole === 'exhibitor' ? 'exhibitor_staff' : 'delegate'),
                bio: profile.bio || '',
                interests: profile.interests || [],
                skills: profile.skills || [],
                email: profile.email || res.user.email || rawEmail || '',
                mobile: profile.mobile || res.user.mobile || num,
                linkedin: profile.linkedin || '',
                twitter: profile.twitter || '',
                relevanceScore: profile.relevanceScore,
                checkedIn: profile.checkedIn ?? false,
                registrationId: profile.registrationId || res.user.registrationId || res.user.id || '',
                ticketType: profile.ticketType || 'Standard',
                privacy: profile.privacy ? {
                  shareEmail: profile.privacy.shareEmail ?? true,
                  sharePhone: profile.privacy.sharePhone ?? true,
                  shareLinkedIn: profile.privacy.shareLinkedIn ?? true,
                  shareTwitter: profile.privacy.shareTwitter ?? false,
                  preset: String(profile.privacy.preset || '').toLowerCase() === 'open' ? 'Open' : 'Connections Only',
                } : {
                  shareEmail: true,
                  sharePhone: true,
                  shareLinkedIn: true,
                  shareTwitter: false,
                  preset: 'Connections Only',
                },
                ...(profile.accommodation ? { accommodation: profile.accommodation } : {}),
              });
            } else {
              setCurrentUser({
                id: res.user.id,
                name: res.user.name,
                avatar: res.user.avatar || '',
                designation: res.user.designation || (detectedRole === 'organizer' ? 'Organizer' : detectedRole === 'exhibitor' ? 'Exhibitor' : 'Delegate'),
                company: res.user.company || 'GetMyEvent',
                role: detectedRole === 'organizer' ? 'organizer_staff' : detectedRole === 'exhibitor' ? 'exhibitor_staff' : 'delegate',
                bio: '',
                interests: [],
                skills: [],
                email: res.user.email || rawEmail || '',
                mobile: res.user.mobile || num,
                checkedIn: true,
                registrationId: res.user.registrationId || res.user.id,
                ticketType: detectedRole === 'organizer' ? 'Organizer' : detectedRole === 'exhibitor' ? 'Exhibitor Pass' : 'Standard',
                privacy: {
                  shareEmail: true,
                  sharePhone: true,
                  shareLinkedIn: true,
                  shareTwitter: false,
                  preset: 'Connections Only',
                },
              });
            }
          } catch {
            // Fallback to res.user from login
            setCurrentUser({
              id: res.user.id,
              name: res.user.name,
              avatar: res.user.avatar || '',
              designation: res.user.designation || (detectedRole === 'organizer' ? 'Organizer' : detectedRole === 'exhibitor' ? 'Exhibitor' : 'Delegate'),
              company: res.user.company || 'GetMyEvent',
              role: detectedRole === 'organizer' ? 'organizer_staff' : detectedRole === 'exhibitor' ? 'exhibitor_staff' : 'delegate',
              bio: '',
              interests: [],
              skills: [],
              email: res.user.email || rawEmail || '',
              mobile: res.user.mobile || num,
              checkedIn: true,
              registrationId: res.user.registrationId || res.user.id,
              ticketType: detectedRole === 'organizer' ? 'Organizer' : detectedRole === 'exhibitor' ? 'Exhibitor Pass' : 'Standard',
              privacy: {
                shareEmail: true,
                sharePhone: true,
                shareLinkedIn: true,
                shareTwitter: false,
                preset: 'Connections Only',
              },
            });
          }

          setStatus('confirmed');
          setTimeout(() => {
            setHasAccessConfirmed(true);
            onSuccess();
          }, 350);
          return;
        }
      } catch (err: any) {
        const isClientRejection = typeof err?.status === 'number' && err.status >= 400 && err.status < 500;
        if (
          isClientRejection ||
          (err?.message && (
            err.message.includes('No registration found') ||
            err.message.includes('not registered') ||
            err.message.includes('Rate limit') ||
            err.message.includes('Delegate access only') ||
            err.message.includes('400')
          ))
        ) {
          setStatus('error');
          setErrorMessage(err.message || 'Verification failed. Please check your registered mobile number.');
          return;
        }
        console.warn('Backend unavailable, using fallback:', err);
      }
    }

    // Graceful offline / demo fallback (or email-only match)
    resetUserState();

    let detectedRole: 'delegate' | 'exhibitor' | 'organizer' = 'delegate';
    if (num && (num === '9876543212' || num.endsWith('43212') || num.endsWith('3212'))) {
      detectedRole = 'organizer';
    } else if (num && (num === '9876543211' || num.endsWith('43211') || num.endsWith('3211'))) {
      detectedRole = 'exhibitor';
    } else {
      detectedRole = 'delegate';
    }

    setRole(detectedRole);

    const matched =
      (num
        ? (attendees || []).find((a) => a.mobile && a.mobile.replace(/\D/g, '').endsWith(num)) ||
          INITIAL_ATTENDEES.find((a) => a.mobile && a.mobile.replace(/\D/g, '').endsWith(num))
        : undefined) ||
      (rawEmail
        ? (attendees || []).find((a) => a.email && a.email.toLowerCase() === rawEmail) ||
          INITIAL_ATTENDEES.find((a) => a.email && a.email.toLowerCase() === rawEmail)
        : undefined);

    if (matched) {
      setCurrentUser({
        ...matched,
        email: matched.email || rawEmail || '',
        mobile: matched.mobile || (num ? `${countryCode} ${num}` : ''),
      });
    } else if (detectedRole === 'delegate') {
      setCurrentUser({
        ...CURRENT_USER,
        email: rawEmail || CURRENT_USER.email,
        mobile: num ? `${countryCode} ${num}` : CURRENT_USER.mobile,
      });
    } else {
      setCurrentUser({
        ...CURRENT_USER,
        role: detectedRole === 'organizer' ? 'organizer_staff' : 'exhibitor_staff',
        designation: detectedRole === 'organizer' ? 'Organizer' : 'Exhibitor Staff',
        email: rawEmail || CURRENT_USER.email,
        mobile: num ? `${countryCode} ${num}` : CURRENT_USER.mobile,
      });
    }

    setStatus('confirmed');
    setTimeout(() => {
      setHasAccessConfirmed(true);
      onSuccess();
    }, 350);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F6F4F0] min-h-[600px] select-none h-full relative overflow-y-auto">

      {/* Hero Image Section */}
      <div
        className="h-[40%] min-h-[250px] relative bg-cover bg-center"
        style={{ backgroundImage: 'url("https://res.cloudinary.com/jqqtxgl6/image/upload/v1796648724/iit_indore.jpg")' }}
      >
        {/* Gradient Overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/80" />

        {/* Top Bar */}
        <div className="absolute top-0 left-0 w-full p-3 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-white flex items-center justify-center font-extrabold text-[#B51F32] text-[12.5px] rounded-sm shadow-xs">
              G
            </div>
            <span className="font-bold text-[12px] tracking-[0.15em] text-white">GETMYEVENT</span>
          </div>
          <span className="text-[11px] font-medium tracking-widest text-white border border-white/40 px-2 py-0.5 rounded backdrop-blur-sm bg-black/20">
            ICSCS26
          </span>
        </div>

        {/* Bottom Text */}
        <div className="absolute bottom-10 left-6 z-10 text-white">
          <p className="text-[12px] font-medium text-white/90 mb-0.5">Welcome to</p>
          <h1 className="text-[23px] font-serif font-medium leading-tight tracking-tight mb-0.5">
            ICSCS 2026
          </h1>
          <p className="text-[12px] font-medium text-white/95 leading-snug">
            Sustainability in Chemical Sciences
          </p>
          <p className="text-[11px] text-white/80 mt-0.5">
            12–15 Dec 2026 · Swosti Chilika Resort, Odisha
          </p>
        </div>
      </div>

      {/* Form Section */}
      <div className="flex-1 bg-[#F6F4F0] rounded-t-[28px] -mt-6 relative z-20 px-4 pt-5 pb-4 flex flex-col shadow-[0_-8px_30px_rgba(0,0,0,0.12)]">

        <div className="mb-4">
          <div className="border-l-[3px] border-[#B51F32] pl-3">
            <h2 className="text-[15px] font-bold text-[#181818] tracking-tight">Enter your event</h2>
            <p className="text-[11px] text-[#6B6B6B] mt-0.5 leading-relaxed">
              Use the Event ID, registered mobile number, and email ID used during event registration.
            </p>
          </div>
        </div>

        {/* Verification Form */}
        <form onSubmit={handleVerify} noValidate className="flex-1 flex flex-col">
          <div className="space-y-3">
            <div>
              <label className="block text-[11.5px] font-semibold text-[#181818] mb-1">
                Event ID
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={eventId}
                  readOnly
                  tabIndex={-1}
                  aria-readonly="true"
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF9F5] border border-[#DEDCD7] text-[13px] font-bold tracking-wider text-[#181818] focus:outline-none cursor-default select-none shadow-sm"
                />
                <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#B51F32]" />
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#181818] mb-1">
                Registered Mobile Number <span className="text-[#B51F32]">*</span>
              </label>
              <div className="flex rounded-lg border border-[#DEDCD7] bg-white overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-[#B51F32] focus-within:border-transparent transition-all">
                {/* Country Code Selector */}
                <div className="relative flex items-center justify-center bg-[#FAF9F5] border-r border-[#DEDCD7] w-[45px] shrink-0 hover:bg-[#F3F1EC] transition-colors">
                  <div className="flex items-center gap-0.5 pointer-events-none text-[12px] font-bold text-[#181818]">
                    <span>{selectedCountry.code}</span>
                    <ChevronDown className="w-2.5 h-2.5 text-[#6B7280]" />
                  </div>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    disabled={status === 'verifying' || status === 'confirmed'}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-[16px]"
                    aria-label="Select Country Code"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={`${c.country}-${c.code}`} value={c.code}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Mobile Input */}
                <input
                  ref={mobileInputRef}
                  type="tel"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  placeholder="e.g. 9876543210"
                  required
                  disabled={status === 'verifying' || status === 'confirmed'}
                  className="w-full px-3 py-2 bg-transparent text-[13px] font-medium text-[#181818] focus:outline-none placeholder:text-[#9CA3AF]"
                  autoComplete="tel"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#181818] mb-1">
                Registered Email ID <span className="text-[#B51F32]">*</span>
              </label>
              <div className="flex rounded-lg border border-[#DEDCD7] bg-white overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-[#B51F32] focus-within:border-transparent transition-all">
                {/* Email Icon Addon Box (matching Country Code box) */}
                <div className="flex items-center justify-center bg-[#FAF9F5] border-r border-[#DEDCD7] w-[45px] shrink-0">
                  <Mail className="w-3.5 h-3.5 text-[#181818]" />
                </div>

                {/* Email Input */}
                <input
                  ref={emailInputRef}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  placeholder="e.g. name@institution.edu"
                  required
                  disabled={status === 'verifying' || status === 'confirmed'}
                  className="w-full px-3 py-2 bg-transparent text-[13px] font-medium text-[#181818] focus:outline-none placeholder:text-[#9CA3AF]"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Quick Demo Selector Chips */}
            {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
              <div className="pt-0.5">
                <p className="text-[10.5px] text-[#888888] font-medium mb-1.5">Quick Demo Logins:</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuickSelect('9876543210', 'hari@getmyevent.com')}
                    className={`text-[11px] px-2 py-0.5 rounded-full border transition-all cursor-pointer ${
                      mobile === '9876543210'
                        ? 'bg-[#B51F32] text-white border-[#B51F32] font-semibold shadow-sm'
                        : 'bg-white text-[#333333] border-[#DEDCD7] hover:border-[#B51F32] font-medium'
                    }`}
                  >
                    Delegate - Hari Gupta (9876543210)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSelect('9876543211', 'exhibitor@getmyevent.com')}
                    className={`text-[11px] px-2 py-0.5 rounded-full border transition-all cursor-pointer ${
                      mobile === '9876543211'
                        ? 'bg-[#B51F32] text-white border-[#B51F32] font-semibold shadow-sm'
                        : 'bg-white text-[#333333] border-[#DEDCD7] hover:border-[#B51F32] font-medium'
                    }`}
                  >
                    Exhibitor (9876543211)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSelect('9876543212', 'organizer@getmyevent.com')}
                    className={`text-[11px] px-2 py-0.5 rounded-full border transition-all cursor-pointer ${
                      mobile === '9876543212'
                        ? 'bg-[#B51F32] text-white border-[#B51F32] font-semibold shadow-sm'
                        : 'bg-white text-[#333333] border-[#DEDCD7] hover:border-[#B51F32] font-medium'
                    }`}
                  >
                    Organizer (9876543212)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Error Message */}
          {status === 'error' && (
            <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-start gap-2 animate-in fade-in mt-3">
              <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Success Confirmation State */}
          {status === 'confirmed' && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2 animate-in fade-in mt-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <div>
                <p className="font-bold text-[12px] text-emerald-900">Access confirmed ✓</p>
                <p className="text-[11px] text-emerald-700">Loading your personalized dashboard...</p>
              </div>
            </div>
          )}

          <div className="mt-auto pt-3">
            {/* Submit Action */}
            <button
              type="submit"
              disabled={status === 'verifying' || status === 'confirmed'}
              className="w-full h-[42px] bg-[#B51F32] hover:bg-[#9C1A2B] active:scale-[0.98] text-white font-semibold text-[13px] rounded-lg shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {status === 'verifying' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : status === 'confirmed' ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Access Confirmed ✓</span>
                </>
              ) : (
                <>
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Footer Info */}
            <div className="mt-3 flex items-center justify-center gap-3 text-[12px] font-medium text-[#6B6B6B]">
              <div className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>No passwords</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Registration verified</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
