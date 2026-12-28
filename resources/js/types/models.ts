export type Locale = 'id' | 'en';

export type UserRole = 'explorer' | 'team_leader' | 'admin';

export type MissionCategory = 'technology' | 'language' | 'leadership';

export type MissionDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type VerificationMode = 'instant' | 'admin_review';

export type ParticipationStatus =
    | 'in_progress'
    | 'under_review'
    | 'approved'
    | 'revision_requested';

export type StampBadgeType = 'standard' | 'verified_gold';

export type PhraseCategory =
    | 'ice_breaker'
    | 'collaboration'
    | 'polite_feedback'
    | 'daily';

export interface UserSummary {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    school_name: string;
    city: string;
    country_code: string;
    explorer_code: string;
    avatar_url: string | null;
    passport_is_public: boolean;
    is_searchable: boolean;
    locale: Locale;
    interests: MissionCategory[];
    team_id: number | null;
    total_points: number;
    onboarding_completed: boolean;
}

export interface MissionStep {
    id: number;
    step_order: number;
    text_id: string;
    text_en: string;
}

export interface Mission {
    id: number;
    slug: string;
    code: string;
    category: MissionCategory;
    difficulty: MissionDifficulty;
    estimated_minutes: number;
    points: number;
    verification_mode: VerificationMode;
    stamp_code: string;
    title_id: string;
    title_en: string;
    summary_id: string;
    summary_en: string;
    objective_id: string;
    objective_en: string;
    evidence_prompt_id: string;
    evidence_prompt_en: string;
    is_featured: boolean;
    status: 'draft' | 'published' | 'archived';
    steps?: MissionStep[];
    participation_status?: ParticipationStatus | null;
}

export interface HeroMission {
    slug: string;
    code: string;
    category: MissionCategory;
    difficulty: MissionDifficulty;
    verification_mode: VerificationMode;
    points: number;
    stamp_code: string;
    title_id: string;
    title_en: string;
}

export interface SubmissionRecord {
    id: number;
    reflection_text: string;
    evidence_url: string | null;
    attachment_path: string | null;
    attachment_mime: string | null;
    status: 'submitted' | 'approved' | 'revision_requested';
    reviewer_feedback: string | null;
    reviewed_at: string | null;
    created_at: string;
}

export interface Participation {
    id: number;
    mission_id: number;
    completed_step_ids: number[];
    status: ParticipationStatus;
    started_at: string;
    completed_at: string | null;
    latest_submission?: SubmissionRecord | null;
    submissions?: SubmissionRecord[];
}

export interface PassportStamp {
    id: number;
    mission_id: number;
    mission_slug: string;
    mission_title_id: string;
    mission_title_en: string;
    category: MissionCategory;
    stamp_code: string;
    verification_badge: StampBadgeType;
    points_awarded: number;
    awarded_at: string;
}

export interface PhraseCard {
    id: number;
    category: PhraseCategory;
    phrase_id: string;
    phrase_en: string;
    pronunciation_hint: string;
    context_id: string;
    context_en: string;
    culture_tip_id: string;
    culture_tip_en: string;
    is_mastered?: boolean;
    likes_count?: number;
    is_liked?: boolean;
    user_id?: number | null;
    is_own?: boolean;
    source?: 'curated' | 'community';
    author_name?: string | null;
    author_school?: string | null;
    author_country_code?: string | null;
    author_avatar_url?: string | null;
}

export interface TeamMemberSummary {
    id: number;
    name: string;
    school_name: string;
    country_code: string;
    role: UserRole;
    total_points: number;
    stamps_count: number;
}

export interface TeamSchoolDistribution {
    school_name: string;
    country_code: string;
    members_count: number;
    stamps_count: number;
    total_points: number;
}

export interface TeamCountryDistribution {
    country_code: string;
    members_count: number;
    schools_count: number;
}

export interface TeamAppreciationHighlight {
    id: number;
    name: string;
    school_name: string;
    country_code: string;
    co_signs: number;
}

export interface TeamJoinRequestUser {
    id: number;
    name: string;
    school_name: string;
    country_code: string;
    total_points: number;
    stamps_count: number;
}

export interface TeamJoinRequestEntry {
    id: number;
    message: string | null;
    created_at: string | null;
    user: TeamJoinRequestUser;
}

export interface MyTeamJoinRequest {
    id: number;
    message: string | null;
    created_at: string | null;
}

export interface Team {
    id: number;
    name: string;
    slug: string;
    leader_id: number;
    leader_name?: string | null;
    logo_url: string | null;
    description_id: string;
    description_en: string;
    total_points: number;
    points_last_7d: number;
    members_count: number;
    schools: string[];
    country_codes: string[];
    category_breakdown: Record<MissionCategory, number>;
    school_distribution: TeamSchoolDistribution[];
    country_distribution: TeamCountryDistribution[];
    share_url?: string;
    invite_code?: string | null;
    invite_url?: string | null;
    activity_feed?: TeamActivityEntry[];
    members?: TeamMemberSummary[];
    appreciations?: TeamAppreciation[];
    appreciated_recipient_ids?: number[];
    appreciation_total?: number;
    top_appreciated_member?: TeamAppreciationHighlight | null;
    my_join_request?: MyTeamJoinRequest | null;
    join_requests?: TeamJoinRequestEntry[];
}

export interface TeamAppreciation {
    id: number;
    sender_id: number;
    sender_name: string | null;
    recipient_id: number;
    recipient_name: string | null;
    message: string;
    created_at: string | null;
}

export interface TeamActivityEntry {
    id: string;
    type: string;
    actor_name: string | null;
    target_name: string | null;
    meta: Record<string, unknown>;
    created_at: string | null;
}

export type FriendshipState = 'none' | 'pending_in' | 'pending_out' | 'friends';

export interface FriendPerson {
    id: number;
    name: string;
    school_name: string | null;
    city: string | null;
    country_code: string | null;
    explorer_code: string;
    avatar_url: string | null;
    team_name: string | null;
    team_slug: string | null;
    total_points: number;
    passport_is_public?: boolean;
    is_searchable?: boolean;
    relationship?: FriendshipState;
    friendship_id?: number | null;
}

export interface AppNotification {
    id: string;
    type: string;
    data: Record<string, unknown>;
    read_at: string | null;
    created_at: string | null;
}

export interface NewStampFlash {
    mission_title_id: string;
    mission_title_en: string;
    category: MissionCategory;
    stamp_code: string;
    verification_badge: StampBadgeType;
    points_awarded: number;
}

export interface DemoAccountOption {
    key: 'explorer_id' | 'explorer_intl' | 'admin';
    label: string;
    role: UserRole;
    school_name: string;
    country_code: string;
}

export interface SharedProps {
    auth: {
        user: UserSummary | null;
    };
    locale: Locale;
    notifications?: {
        unread_count: number;
    };
    flash: {
        success?: string | null;
        error?: string | null;
        new_stamp?: NewStampFlash | null;
    };
    demo_accounts: DemoAccountOption[];
    [key: string]: unknown;
}
