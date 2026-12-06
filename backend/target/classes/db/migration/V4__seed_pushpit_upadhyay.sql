-- ============================================================================
-- ICSCS 2026 (GetMyEvent) - V4 Seed Profile: Pushpit Upadhyay
-- Idempotent so live Organizer Walk-in creations on mobile 8463865310 do not conflict.
-- ============================================================================

INSERT INTO attendees (
    id,
    event_id,
    name,
    designation,
    company,
    person_role,
    auth_role,
    registration_id,
    ticket_type,
    email,
    mobile_raw,
    mobile_normalized,
    bio,
    interests_json,
    skills_json,
    checked_in,
    check_in_time,
    is_recommended,
    relevance_score
)
SELECT
    'att-pushpit-upadhyay',
    'ICSCS26',
    'Pushpit Upadhyay',
    'Co-founder',
    'GetMyEvent',
    'DELEGATE',
    'ROLE_DELEGATE',
    '#ICSCS26-D006',
    'Delegate',
    'pushpitupadhyay@getmyevent.in',
    '+91 84638 65310',
    '8463865310',
    'Co-founder, GetMyEvent.',
    '["Sustainable Chemistry","Event Technology"]',
    '["Product Leadership","Operations","Strategy"]',
    TRUE,
    CURRENT_TIMESTAMP(6),
    FALSE,
    92
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1
    FROM attendees a
    WHERE a.event_id = 'ICSCS26'
      AND a.mobile_normalized = '8463865310'
);

INSERT INTO privacy_consents (attendee_id, preset, share_email, share_phone, share_linkedin, share_twitter)
SELECT
    a.id,
    'CONNECTIONS_ONLY',
    TRUE,
    TRUE,
    TRUE,
    FALSE
FROM attendees a
WHERE a.event_id = 'ICSCS26'
  AND a.mobile_normalized = '8463865310'
  AND NOT EXISTS (
      SELECT 1 FROM privacy_consents pc WHERE pc.attendee_id = a.id
  );

INSERT INTO accommodations (attendee_id, allotment_status, hotel_name, room_number, check_in_date, check_out_date, notes)
SELECT
    a.id,
    'PENDING',
    'Swosti Chilika Resort',
    NULL,
    '12 Dec 2026',
    '15 Dec 2026',
    'Allotment confirmation pending with hospitality desk.'
FROM attendees a
WHERE a.event_id = 'ICSCS26'
  AND a.mobile_normalized = '8463865310'
  AND NOT EXISTS (
      SELECT 1 FROM accommodations acc WHERE acc.attendee_id = a.id
  );
