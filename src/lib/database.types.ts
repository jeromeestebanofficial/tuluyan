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

type Tenant = OwnedRow & RentTenant;

type Payment = OwnedRow & RentPayment;

type Photo = PublishedRow & {
  house_id: string;
  url: string | null;
  storage_path: string | null;
  alt_text: string;
  sort_order: number;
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
      owners: Table<Owner, "display_name">;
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
