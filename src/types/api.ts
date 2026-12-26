export interface ApiData<T> {
  data: T;
}

export interface ApiMessage {
  message: string;
}

export interface ApiPaginated<T> {
  data: T[];
  meta?: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
  };
  links?: { first?: string; last?: string; prev?: string | null; next?: string | null };
}

export interface AvatarConfig {
  color?: string;
  face?: string;
  skin?: string;
  hair?: string;
  hair_color?: string;
}

export interface ApiUserRef {
  id: string;
  name: string;
  phone?: string;
  email?: string | null;
  avatar?: AvatarConfig;
}

export interface ApiTeam {
  id: string;
  name: string;
  members_count?: number;
  [key: string]: unknown;
}

export interface ApiMembership {
  id: string;
  role: "admin" | "mentor" | "student" | string;
  status: "invited" | "active" | "suspended" | string;
  user?: ApiUserRef;
  team?: ApiTeam | null;
  organization?: { id: string; name: string };
  created_at?: string;
  [key: string]: unknown;
}

export interface RoomBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ApiRoomMember {
  id?: string;
  name?: string;
}

export interface ApiRoom {
  id: string;
  name: string;
  privacy?: "public" | "private" | "members_only" | "guests_allowed" | string;
  guests_allowed?: boolean;
  bounds?: RoomBounds;
  floor?: string | null;
  microphone_allowed?: boolean;
  camera_allowed?: boolean;
  screen_share_allowed?: boolean;
  recording_allowed?: boolean;
  members?: ApiRoomMember[];
  created_at?: string;
  [key: string]: unknown;
}

export interface ApiWorkspace {
  id: string;
  name: string;
  map?: OfficeMapConfig;
  rooms?: ApiRoom[];
  [key: string]: unknown;
}

export interface OfficeMapConfig {
  width: number;
  height: number;
  spawn?: { x: number; y: number };
  obstacles?: { x: number; y: number; w: number; h: number }[];
  theme?: string;
  furniture?: { kind: string; x: number; y: number; [key: string]: unknown }[];
  rooms?: unknown[];
  [key: string]: unknown;
}

export interface ApiConversation {
  id: string;
  kind?: string;
  title?: string;
  members?: ApiMembership[];
  last_message?: ApiChatMessage | null;
  unread_count?: number;
  [key: string]: unknown;
}

export interface ApiChatMessage {
  id: string;
  conversation_id?: string;
  body: string;
  sender?: ApiUserRef | null;
  created_at?: string;
  [key: string]: unknown;
}

export interface ApiNotification {
  id: string | number;
  title?: string;
  body?: string;
  read_at?: string | null;
  created_at?: string;
  [key: string]: unknown;
}

export interface ApiSchedule {
  id: string;
  name: string;
  kind?: string;
  days?: number[];
  starts_on?: string;
  ends_on?: string | null;
  start_time?: string;
  end_time?: string;
  timezone?: string;
  grace_minutes?: number;
  room_id?: string | null;
  [key: string]: unknown;
}

export interface ApiScheduledSession {
  id: string;
  schedule_id?: string;
  date?: string;
  local_date?: string;
  starts_at?: string;
  ends_at?: string;
  timezone?: string;
  state?: string;
  policy?: {
    name?: string;
    start_time?: string;
    end_time?: string;
    grace_minutes?: number;
    break_minutes?: number;
    [key: string]: unknown;
  };
  schedule?: ApiSchedule | null;
  membership?: (Partial<ApiMembership> & { name?: string; role?: string; user?: ApiUserRef }) | null;
  team?: ApiTeam | null;
  room?: ApiRoom | null;
  [key: string]: unknown;
}

export interface ApiRecording {
  id: string;
  workspace_id?: string;
  room_id?: string;
  /** Flat room name (the real API field — not a nested room object). */
  room_name?: string;
  started_by?: { membership_id?: string; name?: string } | null;
  /** recording | ready | failed */
  status?: string;
  started_at?: string;
  ended_at?: string | null;
  size_bytes?: number | null;
  duration_seconds?: number | null;
  /** pending | uploading | uploaded | retrying | failed; null while recording */
  upload_status?: string | null;
  upload_attempts?: number;
  /** Bytes confirmed by Drive (NOT a percentage). */
  upload_progress?: number | null;
  next_attempt_at?: string | null;
  last_error?: string | null;
  drive_file_id?: string | null;
  drive_url?: string | null;
  uploaded_at?: string | null;
  [key: string]: unknown;
}

export interface ApiAccessLink {
  id: string;
  type?: string;
  label?: string | null;
  /** Present only in the CREATE response meta — never in list responses. */
  token?: string;
  url?: string;
  role?: string | null;
  phone?: string | null;
  user?: { id: string; name?: string } | null;
  room?: ApiRoom | null;
  permissions?: {
    microphone?: boolean;
    camera?: boolean;
    screen_share?: boolean;
    chat?: boolean;
  };
  requires_approval?: boolean;
  max_uses?: number | null;
  uses_count?: number;
  status?: string;
  expires_at?: string | null;
  revoked_at?: string | null;
  created_at?: string;
  [key: string]: unknown;
}

export interface ApiGuest {
  id: string;
  name?: string;
  status?: string;
  [key: string]: unknown;
}

export interface ApiAttendanceSession {
  id?: string;
  attendance_session_id?: string;
  scheduled_session_id?: string;
  membership?: (Partial<ApiMembership> & { name?: string; phone?: string }) | null;
  schedule_name?: string;
  date?: string;
  local_date?: string;
  starts_at?: string;
  ends_at?: string;
  timezone?: string;
  status?: string;
  counted_late_seconds?: number;
  raw_late_seconds?: number;
  connected_seconds?: number;
  disconnected_seconds?: number;
  break_seconds?: number;
  idle_seconds?: number;
  audio_seconds?: number;
  video_seconds?: number;
  early_leave_seconds?: number;
  disconnect_count?: number;
  first_join_at?: string | null;
  last_leave_at?: string | null;
  finalized?: boolean;
  corrected?: boolean;
  [key: string]: unknown;
}

export interface ApiCorrectionRequest {
  id: string;
  status?: string;
  reason?: string;
  attendance_session?: ApiAttendanceSession | null;
  membership?: ApiMembership | null;
  [key: string]: unknown;
}

export interface ApiAuditLog {
  id: string | number;
  action?: string;
  actor?: ApiUserRef | null;
  target_type?: string;
  target_id?: string;
  created_at?: string;
  [key: string]: unknown;
}

export interface ApiPlan {
  key: string;
  name?: string;
  badge?: string;
  blurb?: string;
  highlights?: string[];
  cta?: { label?: string; to?: string };
  /** Prices in the smallest currency unit (cents). */
  price_per_seat?: { month?: number; year?: number };
  limits?: {
    seats?: number | null;
    workspaces?: number | null;
    rooms?: number | null;
    storage_gb?: number | null;
    guest_minutes?: number | null;
  };
  features?: string[];
  free?: boolean;
  trial?: boolean;
  [key: string]: unknown;
}

export interface ApiPlansMeta {
  currency?: string;
  yearly_months?: number;
  trial_days?: number;
}

export interface ApiInvoice {
  id: string;
  number?: string;
  kind?: string;
  status?: string;
  plan?: string;
  from_plan?: string | null;
  interval?: string | null;
  seats?: number;
  subtotal?: number;
  credit?: number;
  /** Amount in the smallest currency unit (cents). */
  amount?: number;
  currency?: string;
  period_start?: string | null;
  period_end?: string | null;
  due_at?: string | null;
  paid_at?: string | null;
  payable?: boolean;
  last_error?: string | null;
  created_at?: string;
  total?: number;
  issued_at?: string;
  [key: string]: unknown;
}

export interface ApiPresenceEntry {
  membership_id?: string;
  connection_id?: string;
  state?: string;
  [key: string]: unknown;
}