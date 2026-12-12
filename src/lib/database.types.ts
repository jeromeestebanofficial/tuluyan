import type {
  BookingEvent,
  BookingStatus,
  CalendarRow,
} from "../../lib/booking";
import type { RentPayment, RentTenant } from "../../lib/rent";

// PostgreSQL uuid, date, and timestamptz values are returned as strings.
type CreatedRow = {
  id: string;
  created_at: string;
};

type OwnedRow = CreatedRow & {
  owner_id: string;
};

type PublishedRow = OwnedRow & {
  is_published: boolean;
};

type Owner = CreatedRow & {
  user_id: string;
  display_name: string;
};

type OwnerPlan = {
  owner_id: string;
  plan: "free" | "monthly";
  paid_until: string | null;
  received_on: string | null;
  received_via: "gcash" | "cash" | null;
};

type Profile = {
  user_id: string;
  role: "admin";
};

type House = PublishedRow & {
  slug: string;
  name: string;
  city: string;
  region_code: string | null;
  province_code: string | null;
  city_code: string | null;
  barangay_code: string | null;
  area_lat: number | null;
  area_lng: number | null;
  inclusions: string[];
  barangay: string;
  landmark: string;
  school: string;
  gender_policy: "women_only" | "men_only" | "any_gender";
  description: string;
  amenities: string[];
  house_rules: string[];
  vacancy_confirmed_on: string | null;
  messenger_handle: string | null;
  public_phone: string | null;
  admin_visited_at: string | null;
  admin_hidden: boolean;
};

type Room = PublishedRow & {
  house_id: string;
  label: string;
  is_open: boolean;
  vacancy_confirmed_at: string | null;
};

type Bed = PublishedRow & {
  room_id: string;
  label: string;
  monthly_rent_centavos: number;
  is_available: boolean;
};

type Tenant = OwnedRow & RentTenant & { booking_id?: string | null };
export type Booking = CreatedRow & {
  requester_id: string;
  owner_id: string | null;
  house_id: string | null;
  room_id: string | null;
  requested_bed_id: string | null;
  house_name: string;
  room_name: string;
  bed_name: string | null;
  applicant_name: string;
  phone: string;
  applicant_message: string;
  occupants: number;
  duration_months: number;
  move_in: string;
  ends_on: string;
  status: BookingStatus;
  expired: boolean;
  flagged: boolean;
  expires_at: string;
};
export type BookingContact = {
  house_id: string;
  owner_id: string;
  phone: string | null;
  directions: string;
};
export type BookingMessage = CreatedRow & {
  booking_id: string;
  sender_id: string | null;
  from_owner: boolean;
  body: string;
};
export type BookingNotification = CreatedRow & {
  user_id: string;
  booking_id: string;
  kind: BookingEvent;
  read_at: string | null;
};

type Payment = OwnedRow & RentPayment;

type Photo = PublishedRow & {
  house_id: string;
  url: string | null;
  storage_path: string | null;
  alt_text: string;
  sort_order: number;
  is_panorama: boolean;
  room_label: string;
  content_hash: string | null;
};

type InquiryEvent = {
  id: string;
  owner_id: string;
  house_id: string;
  event_type:
    | "inquiry_received"
    | "inquiry_answered"
    | "contact_messenger"
    | "contact_call"
    | "contact_sms"
    | "listing_view";
  occurred_at: string;
};

type ForeignKey<
  Name extends string,
  Columns extends string[],
  Relation extends string,
  ReferencedColumns extends string[],
> = {
  foreignKeyName: Name;
  columns: Columns;
  isOneToOne: false;
  referencedRelation: Relation;
  referencedColumns: ReferencedColumns;
};

type ParentKey<
  Name extends string,
  ParentColumn extends string,
  ParentTable extends string,
> = ForeignKey<
  Name,
  [ParentColumn, "owner_id"],
  ParentTable,
  ["id", "owner_id"]
>;

type Table<Row, Required extends keyof Row, Relationships = []> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required>>;
  Update: Partial<Row>;
  Relationships: Relationships;
};

export type Database = {
  public: {
    Tables: {
      bookings: Table<Booking, never>;
      booking_beds: Table<
        { booking_id: string; bed_id: string; stay: string },
        never
      >;
      booking_house_contacts: Table<BookingContact, "house_id" | "owner_id">;
      booking_messages: Table<BookingMessage, never>;
      booking_notifications: Table<BookingNotification, never>;
      owners: Table<Owner, "display_name">;
      listing_reports: Table<
        CreatedRow & { house_id: string; reason: string },
        "house_id" | "reason"
      >;
      owner_plans: Table<OwnerPlan, "owner_id" | "plan">;
      profiles: Table<Profile, "user_id" | "role">;
      houses: Table<
        House,
        | "owner_id"
        | "slug"
        | "name"
        | "barangay"
        | "landmark"
        | "school"
        | "gender_policy"
        | "description",
        [ForeignKey<"houses_owner_id_fkey", ["owner_id"], "owners", ["id"]>]
      >;
      rooms: Table<
        Room,
        "owner_id" | "house_id" | "label",
        [ParentKey<"rooms_house_id_owner_id_fkey", "house_id", "houses">]
      >;
      beds: Table<
        Bed,
        "owner_id" | "room_id" | "label" | "monthly_rent_centavos",
        [ParentKey<"beds_room_id_owner_id_fkey", "room_id", "rooms">]
      >;
      tenants: Table<
        Tenant,
        "owner_id" | "bed_id" | "display_name",
        [ParentKey<"tenants_bed_id_owner_id_fkey", "bed_id", "beds">]
      >;
      payments: Table<
        Payment,
        "owner_id" | "tenant_id" | "rent_month" | "amount_centavos",
        [ParentKey<"payments_tenant_id_owner_id_fkey", "tenant_id", "tenants">]
      >;
      photos: Table<
        Photo,
        "owner_id" | "house_id" | "alt_text",
        [ParentKey<"photos_house_id_owner_id_fkey", "house_id", "houses">]
      >;
      inquiry_events: Table<
        InquiryEvent,
        "owner_id" | "house_id" | "event_type",
        [
          ParentKey<
            "inquiry_events_house_id_owner_id_fkey",
            "house_id",
            "houses"
          >,
        ]
      >;
    };
    Views: Record<never, never>;
    Functions: {
      request_booking: {
        Args: {
          room: string;
          bed: string | null;
          start_on: string;
          months: number;
          people: number;
          applicant: string;
          contact_phone: string;
          note: string;
        };
        Returns: string;
      };
      change_booking: {
        Args: { booking: string; operation: string; body?: string };
        Returns: string;
      };
      expire_my_bookings: { Args: Record<never, never>; Returns: undefined };
      public_reserved_beds: {
        Args: { listing_ids: string[] };
        Returns: { bed_id: string }[];
      };
      listing_booking_calendar: {
        Args: {
          listing_id: string;
          calendar_start: string;
          calendar_end: string;
        };
        Returns: CalendarRow[];
      };
      publish_quick_listing: {
        Args: {
          listing_id: string;
          rent_centavos: number;
          bed_count: number;
          available_count: number;
          room_name: string;
          gallery: {
            path: string;
            alt: string;
            panorama: boolean;
            room_label: string;
            hash: string;
          }[];
        };
        Returns: string;
      };
      report_listing: {
        Args: { listing_id: string; report_reason: string };
        Returns: boolean;
      };

      confirm_room_vacancy: {
        Args: { room_id: string; available: boolean | null };
        Returns: undefined;
      };
      mark_rent_paid: {
        Args: {
          rental_tenant_id: string;
          for_month: string;
          paid_on: string;
          paid_via: string;
          note: string;
        };
        Returns: undefined;
      };
      adjust_room_vacancy: {
        Args: { room_id: string; available: boolean };
        Returns: undefined;
      };
      record_listing_view: {
        Args: { listing_id: string };
        Returns: undefined;
      };
      record_contact_tap: {
        Args: { listing_id: string; channel: string };
        Returns: undefined;
      };
      moderate_house: {
        Args: { house_id: string; publish: boolean };
        Returns: undefined;
      };
      admin_inquiry_stats: {
        Args: Record<never, never>;
        Returns: { event_type: InquiryEvent["event_type"]; total: number }[];
      };
      record_house_visit: {
        Args: { house_id: string };
        Returns: undefined;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
