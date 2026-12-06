-- ============================================================================
-- ICSCS 2026 (GetMyEvent) - V1 Initial Normalized Schema (MySQL 8.0)
-- ============================================================================

CREATE TABLE events (
    id                      VARCHAR(64)  NOT NULL,
    legacy_code             VARCHAR(64)  NULL,
    name                    VARCHAR(200) NOT NULL,
    short_name              VARCHAR(100) NOT NULL,
    full_title              VARCHAR(255) NOT NULL,
    tagline                 VARCHAR(255) NULL,
    dates_display           VARCHAR(100) NOT NULL,
    date_range_display      VARCHAR(100) NOT NULL,
    event_times             VARCHAR(100) NULL,
    duration_label          VARCHAR(64)  NULL,
    city                    VARCHAR(120) NOT NULL,
    venue                   VARCHAR(200) NOT NULL,
    location_full           VARCHAR(255) NOT NULL,
    organizer_label         VARCHAR(255) NOT NULL,
    status                  VARCHAR(20)  NOT NULL DEFAULT 'UPCOMING',
    official_website        VARCHAR(255) NULL,
    department_website      VARCHAR(255) NULL,
    registration_url        VARCHAR(255) NULL,
    abstract_submission_url VARCHAR(255) NULL,
    international_partner   VARCHAR(255) NULL,
    funded_by_json          TEXT         NULL,
    registration_fees_json  TEXT         NULL,
    series_history_json     TEXT         NULL,
    created_at              TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at              TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_events_legacy_code UNIQUE (legacy_code)
);

CREATE TABLE event_sponsors (
    id            VARCHAR(64)  NOT NULL,
    event_id      VARCHAR(64)  NOT NULL,
    name          VARCHAR(200) NOT NULL,
    short_name    VARCHAR(100) NOT NULL,
    tier          VARCHAR(100) NOT NULL,
    logo_url      VARCHAR(512) NULL,
    website_url   VARCHAR(512) NULL,
    description   TEXT         NULL,
    display_order INT          NOT NULL DEFAULT 0,
    created_at    TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at    TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_event_sponsors_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE
);
CREATE INDEX idx_event_sponsors_event_order ON event_sponsors (event_id, display_order);

CREATE TABLE venue_locations (
    id            VARCHAR(64)  NOT NULL,
    event_id      VARCHAR(64)  NOT NULL,
    label         VARCHAR(150) NOT NULL,
    description   VARCHAR(255) NOT NULL,
    color_hex     VARCHAR(20)  NOT NULL,
    display_order INT          NOT NULL DEFAULT 0,
    created_at    TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at    TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_venue_locations_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE
);
CREATE INDEX idx_venue_locations_event_order ON venue_locations (event_id, display_order);

CREATE TABLE places_to_visit (
    id              VARCHAR(64)  NOT NULL,
    event_id        VARCHAR(64)  NOT NULL,
    name            VARCHAR(150) NOT NULL,
    subtitle        VARCHAR(255) NULL,
    category        VARCHAR(100) NOT NULL,
    distance_label  VARCHAR(200) NULL,
    map_url         VARCHAR(512) NULL,
    image_url       VARCHAR(512) NULL,
    description     TEXT         NULL,
    highlights_json TEXT         NULL,
    display_order   INT          NOT NULL DEFAULT 0,
    created_at      TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at      TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_places_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE
);
CREATE INDEX idx_places_event_order ON places_to_visit (event_id, display_order);

CREATE TABLE posters (
    id                VARCHAR(64)  NOT NULL,
    event_id          VARCHAR(64)  NOT NULL,
    poster_code       VARCHAR(40)  NOT NULL,
    title             VARCHAR(255) NOT NULL,
    presenting_author VARCHAR(150) NOT NULL,
    co_authors_json   TEXT         NULL,
    institution       VARCHAR(200) NOT NULL,
    category          VARCHAR(100) NOT NULL,
    session_info      VARCHAR(200) NULL,
    abstract_text     TEXT         NULL,
    pdf_url           VARCHAR(512) NULL,
    display_order     INT          NOT NULL DEFAULT 0,
    deleted_at        TIMESTAMP(6) NULL,
    created_at        TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at        TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_posters_event_code UNIQUE (event_id, poster_code),
    CONSTRAINT fk_posters_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE
);
CREATE INDEX idx_posters_event_cat ON posters (event_id, category, deleted_at, display_order);

CREATE TABLE exhibitors (
    id            VARCHAR(64)  NOT NULL,
    event_id      VARCHAR(64)  NOT NULL,
    company       VARCHAR(200) NOT NULL,
    slug          VARCHAR(200) NOT NULL,
    booth         VARCHAR(100) NULL,
    category      VARCHAR(150) NULL,
    logo_url      VARCHAR(512) NULL,
    description   TEXT         NULL,
    website       VARCHAR(255) NULL,
    contact_email VARCHAR(180) NULL,
    team_size     INT          NOT NULL DEFAULT 1,
    visits_count  INT          NOT NULL DEFAULT 0,
    status        VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
    brochure_url  MEDIUMTEXT   NULL,
    brochure_name VARCHAR(255) NULL,
    version       BIGINT       NOT NULL DEFAULT 0,
    deleted_at    TIMESTAMP(6) NULL,
    created_at    TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at    TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_exhibitors_event_slug UNIQUE (event_id, slug),
    CONSTRAINT fk_exhibitors_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE RESTRICT
);
CREATE INDEX idx_exhibitors_event_active ON exhibitors (event_id, deleted_at, booth);

CREATE TABLE attendees (
    id                 VARCHAR(64)  NOT NULL,
    event_id           VARCHAR(64)  NOT NULL,
    exhibitor_id       VARCHAR(64)  NULL,
    name               VARCHAR(180) NOT NULL,
    designation        VARCHAR(200) NULL,
    company            VARCHAR(220) NULL,
    person_role        VARCHAR(32)  NOT NULL DEFAULT 'DELEGATE',
    auth_role          VARCHAR(32)  NOT NULL DEFAULT 'ROLE_DELEGATE',
    committee_category VARCHAR(80)  NULL,
    registration_id    VARCHAR(64)  NOT NULL,
    ticket_type        VARCHAR(80)  NOT NULL DEFAULT 'Delegate',
    email              VARCHAR(180) NULL,
    mobile_raw         VARCHAR(40)  NULL,
    mobile_normalized  VARCHAR(24)  NULL,
    password_hash      VARCHAR(100) NULL,
    avatar_url         MEDIUMTEXT   NULL,
    bio                TEXT         NULL,
    interests_json     TEXT         NULL,
    skills_json        TEXT         NULL,
    linkedin           VARCHAR(255) NULL,
    twitter            VARCHAR(255) NULL,
    relevance_score    INT          NULL,
    booth_number       VARCHAR(100) NULL,
    checked_in         BOOLEAN      NOT NULL DEFAULT FALSE,
    check_in_time      TIMESTAMP(6) NULL,
    check_in_gate      VARCHAR(150) NULL,
    is_recommended     BOOLEAN      NOT NULL DEFAULT FALSE,
    version            BIGINT       NOT NULL DEFAULT 0,
    deleted_at         TIMESTAMP(6) NULL,
    created_at         TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at         TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_attendees_event_mobile UNIQUE (event_id, mobile_normalized),
    CONSTRAINT uk_attendees_event_reg_id UNIQUE (event_id, registration_id),
    CONSTRAINT fk_attendees_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE RESTRICT,
    CONSTRAINT fk_attendees_exhibitor FOREIGN KEY (exhibitor_id) REFERENCES exhibitors (id) ON DELETE SET NULL
);
CREATE INDEX idx_attendees_event_role_checkin ON attendees (event_id, person_role, checked_in, deleted_at);
CREATE INDEX idx_attendees_event_name ON attendees (event_id, name);
CREATE INDEX idx_attendees_committee ON attendees (event_id, committee_category, deleted_at);

CREATE TABLE privacy_consents (
    attendee_id    VARCHAR(64)  NOT NULL,
    preset         VARCHAR(32)  NOT NULL DEFAULT 'CONNECTIONS_ONLY',
    share_email    BOOLEAN      NOT NULL DEFAULT TRUE,
    share_phone    BOOLEAN      NOT NULL DEFAULT TRUE,
    share_linkedin BOOLEAN      NOT NULL DEFAULT TRUE,
    share_twitter  BOOLEAN      NOT NULL DEFAULT FALSE,
    updated_at     TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (attendee_id),
    CONSTRAINT fk_privacy_attendee FOREIGN KEY (attendee_id) REFERENCES attendees (id) ON DELETE CASCADE
);

CREATE TABLE speaker_profiles (
    attendee_id             VARCHAR(64)  NOT NULL,
    talk_title              VARCHAR(255) NULL,
    abstract_text           TEXT         NULL,
    department              VARCHAR(255) NULL,
    affiliation             VARCHAR(255) NULL,
    homepage                VARCHAR(512) NULL,
    positions_held_json     TEXT         NULL,
    research_interests_json TEXT         NULL,
    awards_honours_json     TEXT         NULL,
    other_info              TEXT         NULL,
    display_order           INT          NOT NULL DEFAULT 0,
    updated_at              TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (attendee_id),
    CONSTRAINT fk_speaker_attendee FOREIGN KEY (attendee_id) REFERENCES attendees (id) ON DELETE CASCADE
);

CREATE TABLE accommodations (
    attendee_id      VARCHAR(64)  NOT NULL,
    allotment_status VARCHAR(32)  NOT NULL DEFAULT 'PENDING',
    hotel_name       VARCHAR(200) NOT NULL DEFAULT 'Swosti Chilika Resort',
    room_number      VARCHAR(64)  NULL,
    check_in_date    VARCHAR(64)  NOT NULL DEFAULT '12 Dec 2026',
    check_out_date   VARCHAR(64)  NOT NULL DEFAULT '15 Dec 2026',
    notes            TEXT         NULL,
    updated_at       TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (attendee_id),
    CONSTRAINT fk_accomm_attendee FOREIGN KEY (attendee_id) REFERENCES attendees (id) ON DELETE CASCADE
);

CREATE TABLE refresh_tokens (
    id          VARCHAR(64)  NOT NULL,
    attendee_id VARCHAR(64)  NOT NULL,
    token_hash  VARCHAR(128) NOT NULL,
    expires_at  TIMESTAMP(6) NOT NULL,
    revoked     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_refresh_token_hash UNIQUE (token_hash),
    CONSTRAINT fk_refresh_attendee FOREIGN KEY (attendee_id) REFERENCES attendees (id) ON DELETE CASCADE
);
CREATE INDEX idx_refresh_attendee ON refresh_tokens (attendee_id, revoked);

CREATE TABLE sessions (
    id                  VARCHAR(64)  NOT NULL,
    event_id            VARCHAR(64)  NOT NULL,
    title               VARCHAR(255) NOT NULL,
    track               VARCHAR(150) NULL,
    day_number          INT          NOT NULL,
    time_range          VARCHAR(100) NOT NULL,
    room                VARCHAR(200) NOT NULL,
    primary_speaker_id  VARCHAR(64)  NULL,
    speaker_name        VARCHAR(255) NULL,
    speaker_designation VARCHAR(255) NULL,
    speaker_company     VARCHAR(255) NULL,
    description         TEXT         NULL,
    takeaways_json      TEXT         NULL,
    status              VARCHAR(24)  NOT NULL DEFAULT 'upcoming',
    attendance_count    INT          NOT NULL DEFAULT 0,
    display_order       INT          NOT NULL DEFAULT 0,
    version             BIGINT       NOT NULL DEFAULT 0,
    deleted_at          TIMESTAMP(6) NULL,
    created_at          TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at          TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_sessions_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE RESTRICT,
    CONSTRAINT fk_sessions_primary_speaker FOREIGN KEY (primary_speaker_id) REFERENCES attendees (id) ON DELETE SET NULL
);
CREATE INDEX idx_sessions_event_day_order ON sessions (event_id, day_number, deleted_at, display_order);

CREATE TABLE session_speakers (
    session_id  VARCHAR(64) NOT NULL,
    attendee_id VARCHAR(64) NOT NULL,
    sort_order  INT         NOT NULL DEFAULT 0,
    PRIMARY KEY (session_id, attendee_id),
    CONSTRAINT fk_ss_session FOREIGN KEY (session_id) REFERENCES sessions (id) ON DELETE CASCADE,
    CONSTRAINT fk_ss_attendee FOREIGN KEY (attendee_id) REFERENCES attendees (id) ON DELETE CASCADE
);

CREATE TABLE session_bookmarks (
    attendee_id VARCHAR(64)  NOT NULL,
    session_id  VARCHAR(64)  NOT NULL,
    created_at  TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (attendee_id, session_id),
    CONSTRAINT fk_sb_attendee FOREIGN KEY (attendee_id) REFERENCES attendees (id) ON DELETE CASCADE,
    CONSTRAINT fk_sb_session FOREIGN KEY (session_id) REFERENCES sessions (id) ON DELETE CASCADE
);

CREATE TABLE session_questions (
    id                   VARCHAR(64)  NOT NULL,
    session_id           VARCHAR(64)  NOT NULL,
    author_id            VARCHAR(64)  NOT NULL,
    author_name_snapshot VARCHAR(180) NOT NULL,
    is_anonymous         BOOLEAN      NOT NULL DEFAULT FALSE,
    question_text        TEXT         NOT NULL,
    status               VARCHAR(24)  NOT NULL DEFAULT 'Submitted',
    upvotes_count        INT          NOT NULL DEFAULT 0,
    version              BIGINT       NOT NULL DEFAULT 0,
    created_at           TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at           TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_sq_session FOREIGN KEY (session_id) REFERENCES sessions (id) ON DELETE CASCADE,
    CONSTRAINT fk_sq_author FOREIGN KEY (author_id) REFERENCES attendees (id) ON DELETE CASCADE
);
CREATE INDEX idx_questions_session_upvotes ON session_questions (session_id, status, upvotes_count DESC);

CREATE TABLE question_upvotes (
    question_id VARCHAR(64)  NOT NULL,
    attendee_id VARCHAR(64)  NOT NULL,
    created_at  TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (question_id, attendee_id),
    CONSTRAINT fk_qu_question FOREIGN KEY (question_id) REFERENCES session_questions (id) ON DELETE CASCADE,
    CONSTRAINT fk_qu_attendee FOREIGN KEY (attendee_id) REFERENCES attendees (id) ON DELETE CASCADE
);

CREATE TABLE polls (
    id          VARCHAR(64)  NOT NULL,
    event_id    VARCHAR(64)  NOT NULL,
    session_id  VARCHAR(64)  NULL,
    question    TEXT         NOT NULL,
    status      VARCHAR(20)  NOT NULL DEFAULT 'open',
    total_votes INT          NOT NULL DEFAULT 0,
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    version     BIGINT       NOT NULL DEFAULT 0,
    created_at  TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_polls_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
    CONSTRAINT fk_polls_session FOREIGN KEY (session_id) REFERENCES sessions (id) ON DELETE SET NULL
);
CREATE INDEX idx_polls_event_active ON polls (event_id, is_active);

CREATE TABLE poll_options (
    id            VARCHAR(64)  NOT NULL,
    poll_id       VARCHAR(64)  NOT NULL,
    option_text   VARCHAR(255) NOT NULL,
    votes_count   INT          NOT NULL DEFAULT 0,
    display_order INT          NOT NULL DEFAULT 0,
    version       BIGINT       NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    CONSTRAINT fk_po_poll FOREIGN KEY (poll_id) REFERENCES polls (id) ON DELETE CASCADE
);
CREATE INDEX idx_poll_options_poll_order ON poll_options (poll_id, display_order);

CREATE TABLE poll_votes (
    id          VARCHAR(64)  NOT NULL,
    poll_id     VARCHAR(64)  NOT NULL,
    option_id   VARCHAR(64)  NOT NULL,
    attendee_id VARCHAR(64)  NOT NULL,
    created_at  TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_poll_votes_unique UNIQUE (poll_id, attendee_id),
    CONSTRAINT fk_pv_poll FOREIGN KEY (poll_id) REFERENCES polls (id) ON DELETE CASCADE,
    CONSTRAINT fk_pv_option FOREIGN KEY (option_id) REFERENCES poll_options (id) ON DELETE CASCADE,
    CONSTRAINT fk_pv_attendee FOREIGN KEY (attendee_id) REFERENCES attendees (id) ON DELETE CASCADE
);

CREATE TABLE connections (
    id           VARCHAR(64)  NOT NULL,
    event_id     VARCHAR(64)  NOT NULL,
    requester_id VARCHAR(64)  NOT NULL,
    recipient_id VARCHAR(64)  NOT NULL,
    status       VARCHAR(24)  NOT NULL DEFAULT 'PENDING',
    source       VARCHAR(24)  NOT NULL DEFAULT 'DIRECT',
    note         VARCHAR(255) NULL,
    connected_at TIMESTAMP(6) NULL,
    created_at   TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at   TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_connections_pair UNIQUE (requester_id, recipient_id),
    CONSTRAINT fk_conn_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
    CONSTRAINT fk_conn_requester FOREIGN KEY (requester_id) REFERENCES attendees (id) ON DELETE CASCADE,
    CONSTRAINT fk_conn_recipient FOREIGN KEY (recipient_id) REFERENCES attendees (id) ON DELETE CASCADE
);
CREATE INDEX idx_connections_recipient ON connections (recipient_id, status);

CREATE TABLE saved_people (
    saver_id           VARCHAR(64)  NOT NULL,
    target_attendee_id VARCHAR(64)  NOT NULL,
    created_at         TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (saver_id, target_attendee_id),
    CONSTRAINT fk_sp_saver FOREIGN KEY (saver_id) REFERENCES attendees (id) ON DELETE CASCADE,
    CONSTRAINT fk_sp_target FOREIGN KEY (target_attendee_id) REFERENCES attendees (id) ON DELETE CASCADE
);

CREATE TABLE saved_exhibitors (
    attendee_id  VARCHAR(64)  NOT NULL,
    exhibitor_id VARCHAR(64)  NOT NULL,
    created_at   TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (attendee_id, exhibitor_id),
    CONSTRAINT fk_se_attendee FOREIGN KEY (attendee_id) REFERENCES attendees (id) ON DELETE CASCADE,
    CONSTRAINT fk_se_exhibitor FOREIGN KEY (exhibitor_id) REFERENCES exhibitors (id) ON DELETE CASCADE
);

CREATE TABLE products (
    id                        VARCHAR(64)  NOT NULL,
    exhibitor_id              VARCHAR(64)  NOT NULL,
    name                      VARCHAR(200) NOT NULL,
    tagline                   VARCHAR(255) NULL,
    category                  VARCHAR(120) NOT NULL,
    booth                     VARCHAR(100) NULL,
    image_url                 VARCHAR(512) NULL,
    views_count               INT          NOT NULL DEFAULT 0,
    enquiries_count           INT          NOT NULL DEFAULT 0,
    interested_visitors_count INT          NOT NULL DEFAULT 0,
    overview                  TEXT         NULL,
    features_json             TEXT         NULL,
    benefits_json             TEXT         NULL,
    use_cases_json            TEXT         NULL,
    brochure_url              VARCHAR(512) NULL,
    video_url                 VARCHAR(512) NULL,
    website_url               VARCHAR(512) NULL,
    version                   BIGINT       NOT NULL DEFAULT 0,
    deleted_at                TIMESTAMP(6) NULL,
    created_at                TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at                TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_products_exhibitor FOREIGN KEY (exhibitor_id) REFERENCES exhibitors (id) ON DELETE RESTRICT
);
CREATE INDEX idx_products_exhibitor ON products (exhibitor_id, deleted_at);

CREATE TABLE product_interactions (
    id               VARCHAR(64)  NOT NULL,
    product_id       VARCHAR(64)  NOT NULL,
    attendee_id      VARCHAR(64)  NOT NULL,
    interaction_type VARCHAR(24)  NOT NULL,
    created_at       TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_pi_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
    CONSTRAINT fk_pi_attendee FOREIGN KEY (attendee_id) REFERENCES attendees (id) ON DELETE CASCADE
);
CREATE INDEX idx_pi_product_type ON product_interactions (product_id, interaction_type, created_at DESC);

CREATE TABLE leads (
    id                   VARCHAR(64)  NOT NULL,
    exhibitor_id         VARCHAR(64)  NOT NULL,
    attendee_id          VARCHAR(64)  NOT NULL,
    source               VARCHAR(200) NULL,
    status               VARCHAR(32)  NOT NULL DEFAULT 'Interested',
    interests_json       TEXT         NULL,
    notes                TEXT         NULL,
    booth_id             VARCHAR(100) NULL,
    products_viewed_json TEXT         NULL,
    captured_at          TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    version              BIGINT       NOT NULL DEFAULT 0,
    created_at           TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at           TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_leads_exhibitor_attendee UNIQUE (exhibitor_id, attendee_id),
    CONSTRAINT fk_leads_exhibitor FOREIGN KEY (exhibitor_id) REFERENCES exhibitors (id) ON DELETE RESTRICT,
    CONSTRAINT fk_leads_attendee FOREIGN KEY (attendee_id) REFERENCES attendees (id) ON DELETE RESTRICT
);
CREATE INDEX idx_leads_exhibitor_status ON leads (exhibitor_id, status, captured_at DESC);

CREATE TABLE check_in_scan_logs (
    id                     VARCHAR(64)  NOT NULL,
    event_id               VARCHAR(64)  NOT NULL,
    attendee_id            VARCHAR(64)  NULL,
    raw_code               VARCHAR(512) NOT NULL,
    gate_name              VARCHAR(150) NOT NULL,
    scan_status            VARCHAR(32)  NOT NULL,
    scanned_by_attendee_id VARCHAR(64)  NULL,
    scanned_at             TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_scan_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
    CONSTRAINT fk_scan_attendee FOREIGN KEY (attendee_id) REFERENCES attendees (id) ON DELETE SET NULL,
    CONSTRAINT fk_scan_by FOREIGN KEY (scanned_by_attendee_id) REFERENCES attendees (id) ON DELETE SET NULL
);
CREATE INDEX idx_scans_event_gate_time ON check_in_scan_logs (event_id, gate_name, scanned_at DESC);
