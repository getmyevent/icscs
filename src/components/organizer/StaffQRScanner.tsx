'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Scan,
  Flashlight,
  FlashlightOff,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Wifi,
  WifiOff,
  Building,
  RotateCcw,
  User,
  BadgeCheck,
  Clock,
  MapPin,
  Camera,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { api } from '../../lib/api';
import { Person } from '../../types';
import { EVENT_CONFIG } from '../../lib/eventConfig';

export type ScanStatusType = 'idle' | 'valid' | 'already_checked_in' | 'invalid';

interface ScanResultData {
  status: ScanStatusType;
  title: string;
  message: string;
  person?: Person;
  timestamp?: string;
  gate?: string;
}

const ENTRANCES = [
  'Main Gate - Simrol Khandwa Road',
  'Auditorium Foyer - North Entrance',
  'Auditorium Foyer - South Entrance',
  'Registration & Help Desk',
  'Lecture Hall Complex',
];

export const StaffQRScanner: React.FC = () => {
  const {
    attendees,
    setAttendees,
    isOnline,
    showToast,
    event,
    toggleCheckIn,
  } = useStore();

  const [selectedEntrance, setSelectedEntrance] = useState<string>(ENTRANCES[0]);
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [manualIdInput, setManualIdInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResultData | null>(null);
  const [recentScans, setRecentScans] = useState<{
    id: string;
    name: string;
    regId: string;
    status: ScanStatusType;
    time: string;
    gate: string;
  }[]>([]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Stop camera on unmount
  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const toggleFlashlight = async () => {
    try {
      if (mediaStreamRef.current) {
        const track = mediaStreamRef.current.getVideoTracks()[0];
        const capabilities = (track as any)?.getCapabilities?.();
        if (capabilities?.torch) {
          await (track as any).applyConstraints({
            advanced: [{ torch: !flashlightOn }],
          });
          setFlashlightOn(!flashlightOn);
          return;
        }
      }
      setFlashlightOn((prev) => !prev);
    } catch {
      setFlashlightOn((prev) => !prev);
    }
  };

  // Core Pass Validation Function
  const validatePass = useCallback(
    async (rawCode: string) => {
      if (isProcessing) return;
      setIsProcessing(true);

      const nowStr = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      try {
        let registrationId = '';
        let extractedEventId = '';

        // 1. Try parsing JSON payload from My QR Pass
        if (rawCode.startsWith('{') && rawCode.endsWith('}')) {
          try {
            const parsed = JSON.parse(rawCode);
            registrationId = parsed.registrationId || '';
            extractedEventId = parsed.eventId || '';
          } catch {
            // not valid json
          }
        } else if (rawCode.includes('://reg/')) {
          // URI format eventsphere://reg/#REG-1234
          registrationId = rawCode.split('://reg/')[1] || '';
        } else {
          // Raw string lookup
          registrationId = rawCode.trim();
        }

        // Validate event match if present
        if (extractedEventId && extractedEventId !== EVENT_CONFIG.eventId && extractedEventId !== 'MPSS26') {
          setScanResult({
            status: 'invalid',
            title: 'INVALID QR CODE',
            message: `This pass was issued for a different event (${extractedEventId}), not ${EVENT_CONFIG.shortName}.`,
          });
          setIsProcessing(false);
          return;
        }

        const normalizedQuery = registrationId.toLowerCase().replace(/^[#\s]+/, '');

        // Find match in delegate database
        const targetPerson = attendees.find((a) => {
          const aReg = (a.registrationId || '').toLowerCase().replace(/^[#\s]+/, '');
          const aId = (a.id || '').toLowerCase();
          const aMobile = (a.mobile || '').replace(/\D/g, '');
          const aName = (a.name || '').toLowerCase();
          return (
            aReg === normalizedQuery ||
            aId === normalizedQuery ||
            (normalizedQuery.length >= 6 && aMobile.includes(normalizedQuery)) ||
            (normalizedQuery.length >= 4 && aName === normalizedQuery)
          );
        });

        if (!targetPerson) {
          setScanResult({
            status: 'invalid',
            title: 'INVALID QR CODE',
            message: `No registered delegate found matching code "${registrationId}". Pass cannot be verified.`,
          });
          setIsProcessing(false);
          return;
        }

        // Check if ALREADY CHECKED IN
        if (targetPerson.checkedIn) {
          setScanResult({
            status: 'already_checked_in',
            title: 'ALREADY CHECKED IN',
            message: `This pass has already been scanned and admitted into the conference.`,
            person: targetPerson,
            timestamp: targetPerson.checkInTime || 'Earlier today',
            gate: selectedEntrance,
          });

          setRecentScans((prev) => [
            {
              id: `${Date.now()}`,
              name: targetPerson.name,
              regId: targetPerson.registrationId,
              status: 'already_checked_in',
              time: nowStr,
              gate: selectedEntrance,
            },
            ...prev.slice(0, 9),
          ]);

          setIsProcessing(false);
          return;
        }

        // Check-in policy: ENTRY APPROVED
        toggleCheckIn(targetPerson.id);

        setScanResult({
          status: 'valid',
          title: 'ENTRY APPROVED',
          message: 'Delegate pass successfully verified and admittance recorded.',
          person: {
            ...targetPerson,
            checkedIn: true,
            checkInTime: nowStr,
          },
          timestamp: nowStr,
          gate: selectedEntrance,
        });

        setRecentScans((prev) => [
          {
            id: `${Date.now()}`,
            name: targetPerson.name,
            regId: targetPerson.registrationId,
            status: 'valid',
            time: nowStr,
            gate: selectedEntrance,
          },
          ...prev.slice(0, 9),
        ]);
      } catch (err: any) {
        setScanResult({
          status: 'invalid',
          title: 'VALIDATION ERROR',
          message: err?.message || 'Network error verifying credential.',
        });
      } finally {
        setIsProcessing(false);
      }
    },
    [attendees, isProcessing, selectedEntrance, toggleCheckIn]
  );

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualIdInput.trim()) return;
    validatePass(manualIdInput.trim());
    setManualIdInput('');
  };

  const handleSimulateRandomScan = (type: 'valid' | 'duplicate' | 'invalid') => {
    if (type === 'invalid') {
      validatePass('INVALID-TOKEN-999-XYZ');
      return;
    }

    if (type === 'duplicate') {
      const checkedInPerson = attendees.find((a) => a.checkedIn);
      if (checkedInPerson) {
        validatePass(checkedInPerson.registrationId || checkedInPerson.id);
      } else {
        // mark first person checked in then validate
        const first = attendees[0];
        if (first) {
          validatePass(first.registrationId || first.id);
          setTimeout(() => {
            validatePass(first.registrationId || first.id);
          }, 300);
        }
      }
      return;
    }

    // Valid pass: find unchecked-in attendee
    const unChecked = attendees.find((a) => !a.checkedIn);
    if (unChecked) {
      validatePass(unChecked.registrationId || unChecked.id);
    } else if (attendees[0]) {
      // Toggle off and validate
      setAttendees((prev) =>
        prev.map((a, i) => (i === 0 ? { ...a, checkedIn: false } : a))
      );
      setTimeout(() => {
        validatePass(attendees[0].registrationId || attendees[0].id);
      }, 100);
    }
  };

  return (
    <div className="flex-1 bg-[#F8F7F4] flex flex-col h-full overflow-hidden select-none">
      {/* Top Header */}
      <div className="bg-[#151D31] text-white px-4 py-3 shrink-0 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#D92335] flex items-center justify-center font-bold text-white shadow-xs">
              <Scan className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[15px] font-bold text-white tracking-tight leading-tight">
                  Staff Entry Scanner
                </h1>
                <span className="text-[10px] font-bold bg-white/15 px-2 py-0.5 rounded text-slate-200">
                  {EVENT_CONFIG.shortName}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Authorized entry & credential verification
              </p>
            </div>
          </div>

          {/* Connectivity Status Pill */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
              isOnline
                ? 'bg-[#059669]/20 text-[#34D399] border border-[#059669]/40'
                : 'bg-[#DC2626]/20 text-[#F87171] border border-[#DC2626]/40'
            }`}
          >
            {isOnline ? (
              <>
                <Wifi className="w-3.5 h-3.5" />
                <span>ONLINE</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                <span>OFFLINE SYNC</span>
              </>
            )}
          </div>
        </div>

        {/* Entrance Gate Selector */}
        <div className="mt-3 flex items-center gap-2 bg-[#0F1829] p-2 rounded-xl border border-slate-700/60">
          <MapPin className="w-4 h-4 text-[#38BDF8] flex-shrink-0" />
          <span className="text-[11.5px] font-semibold text-slate-300">Gate:</span>
          <select
            value={selectedEntrance}
            onChange={(e) => setSelectedEntrance(e.target.value)}
            className="flex-1 bg-transparent text-white text-[12px] font-bold outline-none cursor-pointer"
          >
            {ENTRANCES.map((ent) => (
              <option key={ent} value={ent} className="bg-[#151D31] text-white">
                {ent}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Scanner Section */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 no-scrollbar">

        {/* Camera Viewfinder Box */}
        <div className="bg-[#151D31] rounded-[20px] p-4 text-white relative shadow-md overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-[#38BDF8]" />
              CAMERA SCANNER
            </span>
            <button
              onClick={toggleFlashlight}
              className={`p-2 rounded-lg border transition-colors flex items-center gap-1 text-[11px] font-semibold ${
                flashlightOn
                  ? 'bg-amber-400 text-slate-900 border-amber-300'
                  : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
              }`}
              title="Toggle Flashlight"
            >
              {flashlightOn ? (
                <>
                  <Flashlight className="w-3.5 h-3.5" />
                  <span>LIGHT ON</span>
                </>
              ) : (
                <>
                  <FlashlightOff className="w-3.5 h-3.5" />
                  <span>FLASHLIGHT</span>
                </>
              )}
            </button>
          </div>

          {/* Viewfinder Reticle */}
          <div className="relative w-full aspect-[4/3] max-h-[220px] bg-black/60 rounded-xl overflow-hidden flex items-center justify-center border border-slate-700">
            {/* Viewfinder corners */}
            <div className="relative w-40 h-40 flex items-center justify-center">
              <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-[#D92335] rounded-tl" />
              <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-[#D92335] rounded-tr" />
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-[#D92335] rounded-bl" />
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-[#D92335] rounded-br" />

              {/* Scanning laser line */}
              <div className="w-full h-0.5 bg-[#D92335] shadow-[0_0_12px_#D92335] animate-pulse" />

              <Scan className="w-8 h-8 text-white/30 absolute" />
            </div>

            <p className="absolute bottom-2 text-[10px] text-slate-400 font-medium">
              Point camera at delegate QR pass
            </p>
          </div>

          {/* Quick Simulation Buttons for Verification / Testing */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button
              onClick={() => handleSimulateRandomScan('valid')}
              disabled={isProcessing}
              className="py-2 px-1 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-[11px] font-bold text-center active:scale-95 transition-all shadow-xs"
            >
              Simulate Valid
            </button>
            <button
              onClick={() => handleSimulateRandomScan('duplicate')}
              disabled={isProcessing}
              className="py-2 px-1 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-[11px] font-bold text-center active:scale-95 transition-all shadow-xs"
            >
              Simulate Duplicate
            </button>
            <button
              onClick={() => handleSimulateRandomScan('invalid')}
              disabled={isProcessing}
              className="py-2 px-1 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11px] font-bold text-center active:scale-95 transition-all shadow-xs"
            >
              Simulate Invalid
            </button>
          </div>
        </div>

        {/* Manual Lookup Option */}
        <div className="bg-white rounded-[16px] p-3.5 border border-[#E5E7EB] shadow-xs">
          <h3 className="text-[13px] font-bold text-[#111827] mb-1.5">
            Manual Registration ID Lookup
          </h3>
          <p className="text-[11px] text-[#6B7280] mb-2.5">
            If delegate cannot present QR code, look up by Registration ID, Phone or Name.
          </p>

          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={manualIdInput}
                onChange={(e) => setManualIdInput(e.target.value)}
                placeholder="e.g. #SCIV26-D001 or mobile number"
                className="w-full h-10 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl pl-9 pr-3 text-[12.5px] outline-none focus:ring-2 focus:ring-[#D92335]/30 focus:border-[#D92335] font-medium"
              />
            </div>
            <button
              type="submit"
              disabled={!manualIdInput.trim() || isProcessing}
              className="px-4 h-10 bg-[#151D31] hover:bg-[#1A2540] disabled:bg-gray-300 text-white font-bold text-[12px] rounded-xl transition-all shadow-xs flex-shrink-0"
            >
              Verify
            </button>
          </form>
        </div>

        {/* Scan Results Card Modal / Inline Banner */}
        {scanResult && (
          <div
            className={`rounded-[18px] p-4 border shadow-md animate-in fade-in zoom-in-95 duration-200 ${
              scanResult.status === 'valid'
                ? 'bg-[#F0FDF4] border-[#86EFAC]'
                : scanResult.status === 'already_checked_in'
                ? 'bg-[#FFFBEB] border-[#FCD34D]'
                : 'bg-[#FEF2F2] border-[#FCA5A5]'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                {scanResult.status === 'valid' ? (
                  <CheckCircle2 className="w-7 h-7 text-[#16A34A] flex-shrink-0" />
                ) : scanResult.status === 'already_checked_in' ? (
                  <AlertTriangle className="w-7 h-7 text-[#D97706] flex-shrink-0" />
                ) : (
                  <XCircle className="w-7 h-7 text-[#DC2626] flex-shrink-0" />
                )}

                <div>
                  <h2
                    className={`text-[16px] font-black tracking-tight ${
                      scanResult.status === 'valid'
                        ? 'text-[#15803D]'
                        : scanResult.status === 'already_checked_in'
                        ? 'text-[#B45309]'
                        : 'text-[#B91C1C]'
                    }`}
                  >
                    {scanResult.title}
                  </h2>
                  <p
                    className={`text-[11.5px] mt-0.5 leading-snug ${
                      scanResult.status === 'valid'
                        ? 'text-[#166534]'
                        : scanResult.status === 'already_checked_in'
                        ? 'text-[#92400E]'
                        : 'text-[#991B1B]'
                    }`}
                  >
                    {scanResult.message}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setScanResult(null)}
                className="text-gray-400 hover:text-gray-600 p-1"
                aria-label="Dismiss result"
              >
                ✕
              </button>
            </div>

            {/* Delegate Details if person matched */}
            {scanResult.person && (
              <div className="mt-3 pt-3 border-t border-black/10 flex items-center justify-between">
                <div>
                  <h4 className="text-[14px] font-bold text-[#111827]">
                    {scanResult.person.name}
                  </h4>
                  <p className="text-[11.5px] text-[#4B5563]">
                    {scanResult.person.designation} · {scanResult.person.company}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold bg-white px-2 py-0.5 rounded border border-black/10 font-mono">
                      {scanResult.person.registrationId}
                    </span>
                    <span className="text-[10px] font-bold text-[#D92335] bg-red-50 border border-red-100 px-2 py-0.5 rounded">
                      {scanResult.person.ticketType}
                    </span>
                  </div>
                </div>

                {scanResult.timestamp && (
                  <div className="text-right">
                    <span className="text-[10.5px] text-[#6B7280] block">Check-in recorded:</span>
                    <span className="text-[12px] font-bold text-[#111827]">
                      {scanResult.timestamp}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Recent Scans Log */}
        <div className="bg-white rounded-[16px] p-3.5 border border-[#E5E7EB] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[13px] font-bold text-[#111827]">
              Recent Scans at this Gate
            </h3>
            <span className="text-[11px] font-semibold text-[#6B7280]">
              Total Checked-in: {event.totalCheckedIn}
            </span>
          </div>

          {recentScans.length === 0 ? (
            <p className="text-[11.5px] text-[#9CA3AF] text-center py-4">
              No scans recorded during this session yet.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentScans.map((s) => (
                <div key={s.id} className="py-2 flex items-center justify-between text-[12px]">
                  <div className="min-w-0 pr-2">
                    <span className="font-bold text-[#111827] truncate block">
                      {s.name}
                    </span>
                    <span className="text-[10.5px] text-[#6B7280] font-mono">
                      {s.regId} · {s.time}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                      s.status === 'valid'
                        ? 'bg-[#DCFCE7] text-[#166534]'
                        : s.status === 'already_checked_in'
                        ? 'bg-[#FEF3C7] text-[#92400E]'
                        : 'bg-[#FEE2E2] text-[#991B1B]'
                    }`}
                  >
                    {s.status === 'valid'
                      ? 'APPROVED'
                      : s.status === 'already_checked_in'
                      ? 'DUPLICATE'
                      : 'INVALID'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
