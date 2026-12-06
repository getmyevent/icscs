-- ============================================================================
-- ICSCS 2026 (GetMyEvent) - V3 Demo Accounts, Sample Delegates & 1 Test Exhibitor
-- ============================================================================

-- 1. Single Test Exhibitor for Exhibitor Portal Continuity
INSERT INTO exhibitors (id, event_id, company, slug, booth, category, logo_url, description, website, contact_email, team_size, visits_count, status)
VALUES (
    'exh-icscs-1',
    'ICSCS26',
    'GreenChem Instruments',
    'greenchem-instruments',
    'Hall 1 · Booth A-01',
    'Analytical & Sustainable Chemistry',
    '/images/exhibitors/greenchem.png',
    'Showcasing continuous-flow photoreactors, green catalysis instrumentation, and eco-friendly spectroscopy solutions at ICSCS 2026.',
    'https://iitichemcon.iiti.ac.in/',
    'exhibitor@icscs26.org',
    4,
    0,
    'ACTIVE'
);

-- 2. Sample Products for the Test Exhibitor
INSERT INTO products (id, exhibitor_id, name, tagline, category, booth, image_url, views_count, enquiries_count, interested_visitors_count, overview, features_json, benefits_json, use_cases_json, website_url)
VALUES (
    'prod-icscs-1',
    'exh-icscs-1',
    'SolarFlow Photoreactor Pro',
    'Continuous-Flow Visible-Light Catalysis System',
    'Developer Tools',
    'Hall 1 · Booth A-01',
    '/images/exhibitors/greenchem.png',
    12,
    0,
    0,
    'Benchtop microfluidic photoreactor engineered for reproducible visible-light organic synthesis and scalable green catalysis.',
    '["365nm to 525nm tunable LED array","Integrated thermal control (-10 to 80 C)","Plug-and-play flow coil cartridges"]',
    '["Up to 70% solvent reduction","Reproducible scale-up from mg to multi-gram","Safe containment for reactive intermediates"]',
    '["Photoredox Catalysis","Continuous Flow Synthesis","Academic Research Labs"]',
    'https://iitichemcon.iiti.ac.in/'
),
(
    'prod-icscs-2',
    'exh-icscs-1',
    'EcoSpec FTIR Monitor',
    'In-Situ Green Reaction Monitoring Analyzer',
    'Data & Analytics',
    'Hall 1 · Booth A-01',
    '/images/exhibitors/greenchem.png',
    8,
    1,
    1,
    'Real-time ATR-FTIR probe for tracking reaction kinetics, catalytic turnover, and solvent-free synthesis pathways without offline sampling.',
    '["Real-time spectral kinetic profiling","Solvent-resistant diamond ATR probe","Automated conversion dashboard"]',
    '["Zero offline sample waste","Immediate mechanistic insights","Compact lab-bench footprint"]',
    '["Biocatalysis Kinetics","Mechanochemistry Monitoring","Process Sustainability Audits"]',
    'https://iitichemcon.iiti.ac.in/'
);

-- 3. Primary Demo Logins (matching AccessScreen.tsx Quick Demo Chips)
-- Delegate Demo Login: 9876543210
INSERT INTO attendees (id, event_id, name, designation, company, person_role, auth_role, registration_id, ticket_type, email, mobile_raw, mobile_normalized, avatar_url, bio, interests_json, skills_json, linkedin, twitter, checked_in, check_in_time, is_recommended, relevance_score)
VALUES (
    'att-hari-gupta',
    'ICSCS26',
    'Hari Gupta',
    'Co-founder',
    'GetMyEvent',
    'DELEGATE',
    'ROLE_DELEGATE',
    '#ICSCS26-D001',
    'Delegate',
    'hari@getmyevent.com',
    '+91 98765 43210',
    '9876543210',
    '/images/avatars/hari-gupta.png',
    'Co-founder, GetMyEvent. Building digital companion experiences for ICSCS 2026.',
    '["Sustainable Chemistry","Event Technology","Green Catalysis"]',
    '["Product Leadership","Engineering","Architecture"]',
    'linkedin.com/in/harigupta',
    'https://x.com/harigupta',
    TRUE,
    CURRENT_TIMESTAMP(6),
    FALSE,
    92
);
INSERT INTO privacy_consents (attendee_id, preset, share_email, share_phone, share_linkedin, share_twitter)
VALUES ('att-hari-gupta', 'CONNECTIONS_ONLY', TRUE, TRUE, TRUE, FALSE);
INSERT INTO accommodations (attendee_id, allotment_status, hotel_name, room_number, check_in_date, check_out_date, notes)
VALUES ('att-hari-gupta', 'PENDING', 'Swosti Chilika Resort', NULL, '12 Dec 2026', '15 Dec 2026', 'Allotment confirmation pending with hospitality desk.');

-- Exhibitor Demo Login: 9876543211
INSERT INTO attendees (id, event_id, exhibitor_id, name, designation, company, person_role, auth_role, registration_id, ticket_type, email, mobile_raw, mobile_normalized, bio, interests_json, skills_json, booth_number, checked_in, is_recommended, relevance_score)
VALUES (
    'att-exhibitor-demo',
    'ICSCS26',
    'exh-icscs-1',
    'Ananya Verma',
    'Application Specialist',
    'GreenChem Instruments',
    'EXHIBITOR_STAFF',
    'ROLE_EXHIBITOR',
    '#ICSCS26-E001',
    'Exhibitor Pass',
    'ananya@greenchem.example.com',
    '+91 98765 43211',
    '9876543211',
    'Demonstrating continuous-flow photoreactors and green analytical instrumentation at ICSCS 2026.',
    '["Flow Chemistry","Photocatalysis","Instrumentation"]',
    '["Analytical Chemistry","Process Scale-up"]',
    'Hall 1 · Booth A-01',
    TRUE,
    FALSE,
    88
);
INSERT INTO privacy_consents (attendee_id, preset, share_email, share_phone, share_linkedin, share_twitter)
VALUES ('att-exhibitor-demo', 'OPEN', TRUE, TRUE, TRUE, FALSE);

-- Organizer Demo Login: 9876543212
INSERT INTO attendees (id, event_id, name, designation, company, person_role, auth_role, registration_id, ticket_type, email, mobile_raw, mobile_normalized, bio, interests_json, skills_json, checked_in, check_in_time, is_recommended, relevance_score)
VALUES (
    'att-organizer-demo',
    'ICSCS26',
    'ICSCS Secretariat Admin',
    'Conference Coordinator',
    'IIT Indore & IISER Kolkata',
    'ORGANIZER_STAFF',
    'ROLE_ORGANIZER',
    '#ICSCS26-ORG1',
    'Organizer',
    'secretariat@icscs26.iiti.ac.in',
    '+91 98765 43212',
    '9876543212',
    'Official ICSCS 2026 Organizer Console Administrator.',
    '["Conference Operations","Academic Coordination"]',
    '["Operations","Registration Management"]',
    TRUE,
    CURRENT_TIMESTAMP(6),
    FALSE,
    99
);
INSERT INTO privacy_consents (attendee_id, preset, share_email, share_phone, share_linkedin, share_twitter)
VALUES ('att-organizer-demo', 'CONNECTIONS_ONLY', TRUE, FALSE, TRUE, FALSE);

-- 4. Realistic ICSCS 2026 Sample Delegates (mix of checked-in & unchecked-in for scanner/directory)
INSERT INTO attendees (id, event_id, name, designation, company, person_role, auth_role, registration_id, ticket_type, email, mobile_raw, mobile_normalized, bio, interests_json, skills_json, checked_in, check_in_time, is_recommended, relevance_score)
VALUES
('att-icscs-001', 'ICSCS26', 'Dr. Aditi Sharma', 'Doctoral Research Scholar', 'IIT Indore', 'DELEGATE', 'ROLE_DELEGATE', '#ICSCS26-D002', 'Student Pass', 'aditi.sharma@iiti.ac.in', '+91 98100 10001', '9810010001', 'Researching earth-abundant electrocatalysts for green hydrogen production.', '["Clean Energy","Electrocatalysis","Green Hydrogen"]', '["Electrochemistry","Materials Characterization"]', FALSE, NULL, FALSE, 91),
('att-icscs-002', 'ICSCS26', 'Rohan Mehta', 'Senior Research Fellow', 'IISER Kolkata', 'DELEGATE', 'ROLE_DELEGATE', '#ICSCS26-D003', 'Student Pass', 'rohan.mehta@iiserkol.ac.in', '+91 98100 10002', '9810010002', 'Working on bio-based nanocellulose composites for water remediation.', '["Renewable Materials","Environmental Chemistry"]', '["Polymer Synthesis","Spectroscopy"]', TRUE, CURRENT_TIMESTAMP(6), FALSE, 89),
('att-icscs-003', 'ICSCS26', 'Dr. Priya Sundaram', 'Assistant Professor', 'IIT Bombay', 'DELEGATE', 'ROLE_DELEGATE', '#ICSCS26-D004', 'Academic Delegate', 'priya.s@chem.iitb.ac.in', '+91 98100 10003', '9810010003', 'Focusing on closed-loop polymer recycling and organocatalysis.', '["Circular Economy","Green Chemistry"]', '["Organocatalysis","Polymer Recycling"]', FALSE, NULL, FALSE, 90),
('att-icscs-004', 'ICSCS26', 'Arjun Banerjee', 'Principal Scientist', 'CSIR-IICT Hyderabad', 'VIP', 'ROLE_DELEGATE', '#ICSCS26-V001', 'VIP', 'arjun.b@iict.res.in', '+91 98100 10004', '9810010004', 'Leading enzyme-mediated carbon capture and CO2 valorization projects.', '["Biocatalysis","Carbon Capture"]', '["Enzyme Engineering","Process Chemistry"]', TRUE, CURRENT_TIMESTAMP(6), FALSE, 93),
('att-icscs-005', 'ICSCS26', 'Meera Krishnan', 'Research Scientist', 'IIT Madras', 'DELEGATE', 'ROLE_DELEGATE', '#ICSCS26-D005', 'Academic Delegate', 'meera.k@iitm.ac.in', '+91 98100 10005', '9810010005', 'Exploring agro-waste lignin valorization into biodegradable polymers.', '["Bioresources","Circular Economy"]', '["Biopolymers","Thermal Analysis"]', FALSE, NULL, FALSE, 87);

INSERT INTO privacy_consents (attendee_id, preset, share_email, share_phone, share_linkedin, share_twitter) VALUES
('att-icscs-001', 'CONNECTIONS_ONLY', TRUE, FALSE, TRUE, FALSE),
('att-icscs-002', 'OPEN', TRUE, TRUE, TRUE, FALSE),
('att-icscs-003', 'CONNECTIONS_ONLY', TRUE, FALSE, TRUE, FALSE),
('att-icscs-004', 'OPEN', TRUE, FALSE, TRUE, FALSE),
('att-icscs-005', 'CONNECTIONS_ONLY', FALSE, FALSE, TRUE, FALSE);

INSERT INTO accommodations (attendee_id, allotment_status, hotel_name, room_number, check_in_date, check_out_date, notes) VALUES
('att-icscs-001', 'ALLOTTED', 'Swosti Chilika Resort', 'Cottage B-14', '12 Dec 2026', '15 Dec 2026', 'Shared scholar cottage near Conference Hall 1.'),
('att-icscs-004', 'CONFIRMED', 'Swosti Chilika Resort', 'Lagoon Suite 204', '12 Dec 2026', '15 Dec 2026', 'Airport transfer coordinated.');

-- 5. Sample Lead & Product Interaction for Test Exhibitor
INSERT INTO leads (id, exhibitor_id, attendee_id, source, status, interests_json, notes, booth_id, products_viewed_json)
VALUES (
    'lead-icscs-1',
    'exh-icscs-1',
    'att-icscs-002',
    'Booth Scan (Hall 1 · Booth A-01)',
    'Interested',
    '["Flow Chemistry","EcoSpec FTIR Monitor"]',
    'Discussed in-situ ATR-FTIR reaction monitoring for biomass catalysis.',
    'Hall 1 · Booth A-01',
    '["EcoSpec FTIR Monitor"]'
);

INSERT INTO product_interactions (id, product_id, attendee_id, interaction_type)
VALUES ('pi-icscs-1', 'prod-icscs-2', 'att-icscs-002', 'ENQUIRY');
