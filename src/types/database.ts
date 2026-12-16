// Hand-written types mirroring supabase/migrations/*.sql.
// Regenerate/replace with `supabase gen types typescript` once a real
// Supabase project is linked; the shapes below match the migrations exactly
// so app code can start using proper types right away.

export type EventType =
  | "kindergeburtstag"
  | "erwachsenengeburtstag"
  | "taufe"
  | "hochzeit"
  | "party"
  | "sonstiges";

export type RsvpStatus = "eingeladen" | "zugesagt" | "abgesagt" | "offen";
export type TaskStatus = "offen" | "in_bearbeitung" | "erledigt";
export type MusicStatus = "wunsch" | "angenommen" | "nicht_gewuenscht" | "gespielt";
export type FoodCategory = "menu" | "snacks" | "kuchen" | "getraenke";
export type RecommendationCategory =
  | "ablauf"
  | "spiele"
  | "deko"
  | "essen"
  | "einkauf"
  | "budget"
  | "sonstiges";
export type EventStatus = "planning" | "active" | "completed" | "archived";

export interface UserRow {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventRow {
  id: string;
  owner_id: string;
  title: string;
  event_type: EventType;
  custom_type_label: string | null;
  description: string | null;
  date: string | null;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  slug: string;
  guest_count_estimate: number | null;
  budget_total: number | null;
  status: EventStatus;
  created_at: string;
  updated_at: string;
}

export interface EventModuleRow {
  id: string;
  event_id: string;
  module_type: string;
  enabled: boolean;
  created_at: string;
}

export interface EventQuestionRow {
  id: string;
  event_id: string;
  question: string;
  question_type: "text" | "number" | "select" | "multiselect" | "boolean" | "date";
  options: string[] | null;
  required: boolean;
  source: "template" | "ai";
  order: number;
  created_at: string;
}

export interface EventAnswerRow {
  id: string;
  event_id: string;
  question_id: string | null;
  question_key: string | null;
  answer: unknown;
  created_at: string;
  updated_at: string;
}

export interface GuestRow {
  id: string;
  event_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  category: string | null;
  plus_one_allowed: boolean;
  invitation_sent: boolean;
  rsvp_status: RsvpStatus;
  created_at: string;
  updated_at: string;
}

export interface GuestTokenRow {
  id: string;
  guest_id: string;
  token_hash: string;
  expires_at: string | null;
  created_at: string;
}

export interface RsvpResponseRow {
  id: string;
  guest_id: string;
  event_id: string;
  attending: boolean | null;
  plus_one_name: string | null;
  food_preference: string | null;
  allergies: string | null;
  message: string | null;
  meal_choice: string | null;
  pickup_info: string | null;
  emergency_contact: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskRow {
  id: string;
  event_id: string;
  title: string;
  description: string | null;
  deadline: string | null;
  assignee_guest_id: string | null;
  assignee_name: string | null;
  status: TaskStatus;
  source: "manual" | "ai";
  created_at: string;
  updated_at: string;
}

export interface BudgetItemRow {
  id: string;
  event_id: string;
  category: string;
  label: string;
  planned_amount: number;
  actual_amount: number;
  created_at: string;
  updated_at: string;
}

export interface FoodItemRow {
  id: string;
  event_id: string;
  category: FoodCategory;
  name: string;
  notes: string | null;
  quantity: string | null;
  created_at: string;
}

export interface ShoppingItemRow {
  id: string;
  event_id: string;
  category: string;
  name: string;
  quantity: string | null;
  checked: boolean;
  source: "manual" | "ai";
  created_at: string;
}

export interface MusicSuggestionRow {
  id: string;
  event_id: string;
  guest_id: string | null;
  requested_by_name: string | null;
  song_title: string;
  artist: string | null;
  message: string | null;
  status: MusicStatus;
  created_at: string;
  updated_at: string;
}

export interface EventPostRow {
  id: string;
  event_id: string;
  author_id: string | null;
  message: string;
  emoji: string | null;
  created_at: string;
}

export interface PhotoRow {
  id: string;
  event_id: string;
  uploaded_by_guest_id: string | null;
  uploaded_by_user_id: string | null;
  storage_path: string;
  caption: string | null;
  created_at: string;
}

export interface AiRecommendationRow {
  id: string;
  event_id: string;
  category: RecommendationCategory;
  title: string;
  body: string;
  is_suggestion: boolean;
  created_at: string;
}

export interface EventSettingsRow {
  event_id: string;
  timezone: string;
  guest_can_upload_photos: boolean;
  guest_can_suggest_songs: boolean;
  guest_can_see_task_list: boolean;
  guest_can_see_wishlist: boolean;
  wishlist_surprise_mode: boolean;
  gift_note: string | null;
  dresscode: string | null;
  accommodation_note: string | null;
  arrival_note: string | null;
  unplugged_ceremony: boolean;
  show_schedule: boolean;
  ask_meal_choice: boolean;
  ask_kids_pickup: boolean;
  guest_can_add_contributions: boolean;
  /** Extra areas in the host's menu; null = all the occasion offers */
  enabled_areas: string[] | null;
  updated_at: string;
}

export interface EventScheduleRow {
  id: string;
  event_id: string;
  time_label: string;
  title: string;
  description: string | null;
  sort_order: number;
  created_at: string;
}

export type ContributionKind = "rede" | "spiel" | "musik" | "video" | "ueberraschung" | "sonstiges";

export interface ProgramContributionRow {
  id: string;
  event_id: string;
  guest_id: string | null;
  kind: ContributionKind;
  description: string;
  duration_minutes: number | null;
  created_at: string;
}

export type VendorStatus = "gemerkt" | "angefragt" | "angebot" | "gebucht" | "abgesagt";

export interface VendorShortlistRow {
  id: string;
  event_id: string;
  category: string;
  place_id: string | null;
  name: string;
  address: string | null;
  phone: string | null;
  website: string | null;
  maps_url: string | null;
  rating: number | null;
  rating_count: number | null;
  status: VendorStatus;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface WishlistItemRow {
  id: string;
  event_id: string;
  title: string;
  description: string | null;
  url: string | null;
  price_cents: number | null;
  is_group_gift: boolean;
  target_cents: number | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface WishlistReservationRow {
  id: string;
  item_id: string;
  event_id: string;
  guest_id: string;
  amount_cents: number | null;
  created_at: string;
}

// Minimal Database generic - enough structure for supabase-js's generics
// without hand-writing every Insert/Update/Relationships variant. Every
// table needs `Relationships: []` (satisfies GenericTable) even though we
// never use the FK-embedding query syntax that field describes.
//
// @supabase/supabase-js is pinned to 2.45.4 (not just "^2.45.4") because
// newer 2.x releases changed SupabaseClient's generic defaulting chain in a
// way that collapses every table's Row/Insert/Update to `never` for
// hand-written Database types like this one - regenerating types via the
// Supabase CLI against a real project may lift this pin.
// Mapped types turn the row interfaces into plain object types; newer
// supabase-js versions only accept table types with an implicit index
// signature, which interfaces do not have.
type Plain<T> = { [K in keyof T]: T[K] };
type Table<Row, Insert, Update> = { Row: Plain<Row>; Insert: Plain<Insert>; Update: Plain<Update>; Relationships: [] };

export type Database = {
  __InternalSupabase: { PostgrestVersion: "12" };
  public: {
    Tables: {
      users: Table<UserRow, Partial<UserRow> & { id: string; email: string }, Partial<UserRow>>;
      events: Table<EventRow, Partial<EventRow> & { owner_id: string; title: string; event_type: EventType; slug: string }, Partial<EventRow>>;
      event_modules: Table<EventModuleRow, Partial<EventModuleRow> & { event_id: string; module_type: string }, Partial<EventModuleRow>>;
      event_questions: Table<EventQuestionRow, Partial<EventQuestionRow> & { event_id: string; question: string }, Partial<EventQuestionRow>>;
      event_answers: Table<EventAnswerRow, Partial<EventAnswerRow> & { event_id: string; answer: unknown }, Partial<EventAnswerRow>>;
      guests: Table<GuestRow, Partial<GuestRow> & { event_id: string; name: string }, Partial<GuestRow>>;
      guest_tokens: Table<GuestTokenRow, Partial<GuestTokenRow> & { guest_id: string; token_hash: string }, Partial<GuestTokenRow>>;
      rsvp_responses: Table<RsvpResponseRow, Partial<RsvpResponseRow> & { guest_id: string; event_id: string }, Partial<RsvpResponseRow>>;
      tasks: Table<TaskRow, Partial<TaskRow> & { event_id: string; title: string }, Partial<TaskRow>>;
      budget_items: Table<BudgetItemRow, Partial<BudgetItemRow> & { event_id: string; category: string; label: string }, Partial<BudgetItemRow>>;
      food_items: Table<FoodItemRow, Partial<FoodItemRow> & { event_id: string; category: FoodCategory; name: string }, Partial<FoodItemRow>>;
      shopping_items: Table<ShoppingItemRow, Partial<ShoppingItemRow> & { event_id: string; category: string; name: string }, Partial<ShoppingItemRow>>;
      music_suggestions: Table<MusicSuggestionRow, Partial<MusicSuggestionRow> & { event_id: string; song_title: string }, Partial<MusicSuggestionRow>>;
      event_posts: Table<EventPostRow, Partial<EventPostRow> & { event_id: string; message: string }, Partial<EventPostRow>>;
      photos: Table<PhotoRow, Partial<PhotoRow> & { event_id: string; storage_path: string }, Partial<PhotoRow>>;
      ai_recommendations: Table<AiRecommendationRow, Partial<AiRecommendationRow> & { event_id: string; category: RecommendationCategory; title: string; body: string }, Partial<AiRecommendationRow>>;
      event_settings: Table<EventSettingsRow, Partial<EventSettingsRow> & { event_id: string }, Partial<EventSettingsRow>>;
      event_schedule: Table<EventScheduleRow, Partial<EventScheduleRow> & { event_id: string; time_label: string; title: string }, Partial<EventScheduleRow>>;
      program_contributions: Table<ProgramContributionRow, Partial<ProgramContributionRow> & { event_id: string; kind: ContributionKind; description: string }, Partial<ProgramContributionRow>>;
      vendor_shortlist: Table<VendorShortlistRow, Partial<VendorShortlistRow> & { event_id: string; category: string; name: string }, Partial<VendorShortlistRow>>;
      wishlist_items: Table<WishlistItemRow, Partial<WishlistItemRow> & { event_id: string; title: string }, Partial<WishlistItemRow>>;
      wishlist_reservations: Table<WishlistReservationRow, Partial<WishlistReservationRow> & { item_id: string; event_id: string; guest_id: string }, Partial<WishlistReservationRow>>;
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
