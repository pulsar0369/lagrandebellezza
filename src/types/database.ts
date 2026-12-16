export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      admin_activity_logs: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          entity_id: string | null;
          entity_type: string;
          id: string;
          summary: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          entity_id?: string | null;
          entity_type: string;
          id?: string;
          summary?: NonNullable<Json>;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          entity_id?: string | null;
          entity_type?: string;
          id?: string;
          summary?: NonNullable<Json>;
        };
        Relationships: [
          {
            foreignKeyName: "admin_activity_logs_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      blog_categories: {
        Row: {
          created_at: string;
          description: string | null;
          display_order: number;
          id: string;
          name: string;
          slug: string;
          translations: NonNullable<Json>;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string | null;
          display_order?: number;
          id?: string;
          name: string;
          slug: string;
          translations?: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          display_order?: number;
          id?: string;
          name?: string;
          slug?: string;
          translations?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [];
      };
      blog_posts: {
        Row: {
          author_name: string | null;
          author_team_member_id: string | null;
          body: string;
          category_id: string | null;
          cover_image_alt: string | null;
          cover_image_path: string | null;
          created_at: string;
          created_by: string | null;
          excerpt: string | null;
          id: string;
          locale: string;
          published_at: string | null;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
          status: Database["public"]["Enums"]["publication_status"];
          title: string;
          translation_group: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          author_name?: string | null;
          author_team_member_id?: string | null;
          body?: string;
          category_id?: string | null;
          cover_image_alt?: string | null;
          cover_image_path?: string | null;
          created_at?: string;
          created_by?: string | null;
          excerpt?: string | null;
          id?: string;
          locale?: string;
          published_at?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["publication_status"];
          title: string;
          translation_group?: string;
          updated_at?: string;
        };
        Update: {
          author_name?: string | null;
          author_team_member_id?: string | null;
          body?: string;
          category_id?: string | null;
          cover_image_alt?: string | null;
          cover_image_path?: string | null;
          created_at?: string;
          created_by?: string | null;
          excerpt?: string | null;
          id?: string;
          locale?: string;
          published_at?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["publication_status"];
          title?: string;
          translation_group?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "blog_posts_author_team_member_id_fkey";
            columns: ["author_team_member_id"];
            isOneToOne: false;
            referencedRelation: "team_members";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "blog_posts_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "blog_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "blog_posts_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      cta_clicks: {
        Row: {
          clicks: number;
          day: string;
          source: string;
          target: string;
        };
        ComputedFields: never;
        Insert: {
          clicks?: number;
          day: string;
          source: string;
          target?: string;
        };
        Update: {
          clicks?: number;
          day?: string;
          source?: string;
          target?: string;
        };
        Relationships: [];
      };
      enquiries: {
        Row: {
          category: Database["public"]["Enums"]["enquiry_category"];
          closed_at: string | null;
          created_at: string;
          email: string;
          id: string;
          internal_notes: string | null;
          marketing_consent: boolean;
          message: string;
          name: string;
          phone: string | null;
          privacy_acknowledged_at: string;
          status: Database["public"]["Enums"]["enquiry_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category?: Database["public"]["Enums"]["enquiry_category"];
          closed_at?: string | null;
          created_at?: string;
          email: string;
          id?: string;
          internal_notes?: string | null;
          marketing_consent?: boolean;
          message: string;
          name: string;
          phone?: string | null;
          privacy_acknowledged_at: string;
          status?: Database["public"]["Enums"]["enquiry_status"];
          updated_at?: string;
        };
        Update: {
          category?: Database["public"]["Enums"]["enquiry_category"];
          closed_at?: string | null;
          created_at?: string;
          email?: string;
          id?: string;
          internal_notes?: string | null;
          marketing_consent?: boolean;
          message?: string;
          name?: string;
          phone?: string | null;
          privacy_acknowledged_at?: string;
          status?: Database["public"]["Enums"]["enquiry_status"];
          updated_at?: string;
        };
        Relationships: [];
      };
      gallery_items: {
        Row: {
          before_image_alt: string | null;
          before_image_path: string | null;
          category_id: string | null;
          consent_confirmed: boolean;
          created_at: string;
          description: string | null;
          display_order: number;
          id: string;
          image_alt: string;
          image_height: number | null;
          image_path: string;
          image_width: number | null;
          is_featured: boolean;
          kind: Database["public"]["Enums"]["gallery_kind"];
          service_id: string | null;
          status: Database["public"]["Enums"]["publication_status"];
          title: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          before_image_alt?: string | null;
          before_image_path?: string | null;
          category_id?: string | null;
          consent_confirmed?: boolean;
          created_at?: string;
          description?: string | null;
          display_order?: number;
          id?: string;
          image_alt?: string;
          image_height?: number | null;
          image_path: string;
          image_width?: number | null;
          is_featured?: boolean;
          kind?: Database["public"]["Enums"]["gallery_kind"];
          service_id?: string | null;
          status?: Database["public"]["Enums"]["publication_status"];
          title?: string | null;
          updated_at?: string;
        };
        Update: {
          before_image_alt?: string | null;
          before_image_path?: string | null;
          category_id?: string | null;
          consent_confirmed?: boolean;
          created_at?: string;
          description?: string | null;
          display_order?: number;
          id?: string;
          image_alt?: string;
          image_height?: number | null;
          image_path?: string;
          image_width?: number | null;
          is_featured?: boolean;
          kind?: Database["public"]["Enums"]["gallery_kind"];
          service_id?: string | null;
          status?: Database["public"]["Enums"]["publication_status"];
          title?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gallery_items_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "service_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gallery_items_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "services";
            referencedColumns: ["id"];
          },
        ];
      };
      instagram_posts: {
        Row: {
          caption: string | null;
          created_at: string;
          display_order: number;
          id: string;
          image_alt: string;
          image_path: string;
          permalink: string | null;
          status: Database["public"]["Enums"]["publication_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          caption?: string | null;
          created_at?: string;
          display_order?: number;
          id?: string;
          image_alt?: string;
          image_path: string;
          permalink?: string | null;
          status?: Database["public"]["Enums"]["publication_status"];
          updated_at?: string;
        };
        Update: {
          caption?: string | null;
          created_at?: string;
          display_order?: number;
          id?: string;
          image_alt?: string;
          image_path?: string;
          permalink?: string | null;
          status?: Database["public"]["Enums"]["publication_status"];
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          email: string;
          full_name: string | null;
          id: string;
          is_active: boolean;
          role: Database["public"]["Enums"]["staff_role"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email: string;
          full_name?: string | null;
          id: string;
          is_active?: boolean;
          role?: Database["public"]["Enums"]["staff_role"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          full_name?: string | null;
          id?: string;
          is_active?: boolean;
          role?: Database["public"]["Enums"]["staff_role"];
          updated_at?: string;
        };
        Relationships: [];
      };
      promotions: {
        Row: {
          body: string | null;
          created_at: string;
          cta_label: string | null;
          cta_url: string | null;
          display_order: number;
          ends_at: string | null;
          id: string;
          image_alt: string | null;
          image_path: string | null;
          starts_at: string | null;
          status: Database["public"]["Enums"]["publication_status"];
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          body?: string | null;
          created_at?: string;
          cta_label?: string | null;
          cta_url?: string | null;
          display_order?: number;
          ends_at?: string | null;
          id?: string;
          image_alt?: string | null;
          image_path?: string | null;
          starts_at?: string | null;
          status?: Database["public"]["Enums"]["publication_status"];
          title: string;
          updated_at?: string;
        };
        Update: {
          body?: string | null;
          created_at?: string;
          cta_label?: string | null;
          cta_url?: string | null;
          display_order?: number;
          ends_at?: string | null;
          id?: string;
          image_alt?: string | null;
          image_path?: string | null;
          starts_at?: string | null;
          status?: Database["public"]["Enums"]["publication_status"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      rate_limits: {
        Row: {
          hits: number;
          key: string;
          window_start: string;
        };
        ComputedFields: never;
        Insert: {
          hits?: number;
          key: string;
          window_start: string;
        };
        Update: {
          hits?: number;
          key?: string;
          window_start?: string;
        };
        Relationships: [];
      };
      service_categories: {
        Row: {
          created_at: string;
          description: string | null;
          display_order: number;
          id: string;
          image_alt: string | null;
          image_path: string | null;
          name: string;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
          status: Database["public"]["Enums"]["publication_status"];
          translations: NonNullable<Json>;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string | null;
          display_order?: number;
          id?: string;
          image_alt?: string | null;
          image_path?: string | null;
          name: string;
          seo_description?: string | null;
          seo_title?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["publication_status"];
          translations?: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          display_order?: number;
          id?: string;
          image_alt?: string | null;
          image_path?: string | null;
          name?: string;
          seo_description?: string | null;
          seo_title?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["publication_status"];
          translations?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [];
      };
      services: {
        Row: {
          category_id: string | null;
          created_at: string;
          description: string | null;
          display_order: number;
          duration_minutes: number | null;
          fresha_url: string | null;
          id: string;
          image_alt: string | null;
          image_path: string | null;
          is_featured: boolean;
          name: string;
          price_from: number | null;
          price_note: string | null;
          seo_description: string | null;
          seo_title: string | null;
          short_description: string | null;
          slug: string;
          status: Database["public"]["Enums"]["publication_status"];
          translations: NonNullable<Json>;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category_id?: string | null;
          created_at?: string;
          description?: string | null;
          display_order?: number;
          duration_minutes?: number | null;
          fresha_url?: string | null;
          id?: string;
          image_alt?: string | null;
          image_path?: string | null;
          is_featured?: boolean;
          name: string;
          price_from?: number | null;
          price_note?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          short_description?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["publication_status"];
          translations?: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          category_id?: string | null;
          created_at?: string;
          description?: string | null;
          display_order?: number;
          duration_minutes?: number | null;
          fresha_url?: string | null;
          id?: string;
          image_alt?: string | null;
          image_path?: string | null;
          is_featured?: boolean;
          name?: string;
          price_from?: number | null;
          price_note?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          short_description?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["publication_status"];
          translations?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "services_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "service_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      site_settings: {
        Row: {
          about_body: string | null;
          about_image_alt: string | null;
          about_image_path: string | null;
          about_intro: string | null;
          about_title: string | null;
          address_line: string | null;
          booking_cta_text: string | null;
          booking_cta_title: string | null;
          city: string | null;
          country_code: string;
          created_at: string;
          email: string | null;
          facebook_url: string | null;
          footer_note: string | null;
          fresha_booking_url: string | null;
          google_maps_url: string | null;
          google_reviews_url: string | null;
          hero_eyebrow: string | null;
          hero_image_alt: string | null;
          hero_image_path: string | null;
          hero_primary_cta: string | null;
          hero_secondary_cta: string | null;
          hero_subtitle: string | null;
          hero_text: string | null;
          hero_title: string | null;
          id: number;
          instagram_url: string | null;
          latitude: number | null;
          legal_address: string | null;
          legal_company_name: string | null;
          legal_rea: string | null;
          legal_vat_number: string | null;
          logo_alt: string | null;
          logo_path: string | null;
          longitude: number | null;
          manifesto_body: string | null;
          manifesto_image_alt: string | null;
          manifesto_image_path: string | null;
          manifesto_title: string | null;
          og_image_path: string | null;
          opening_hours: Json | null;
          philosophy_body: string | null;
          philosophy_image_alt: string | null;
          philosophy_image_path: string | null;
          philosophy_title: string | null;
          phone: string | null;
          postal_code: string | null;
          province: string | null;
          salon_name: string;
          seo_default_description: string | null;
          seo_default_title: string | null;
          tagline: string | null;
          tiktok_url: string | null;
          translations: NonNullable<Json>;
          updated_at: string;
          updated_by: string | null;
          whatsapp: string | null;
        };
        ComputedFields: never;
        Insert: {
          about_body?: string | null;
          about_image_alt?: string | null;
          about_image_path?: string | null;
          about_intro?: string | null;
          about_title?: string | null;
          address_line?: string | null;
          booking_cta_text?: string | null;
          booking_cta_title?: string | null;
          city?: string | null;
          country_code?: string;
          created_at?: string;
          email?: string | null;
          facebook_url?: string | null;
          footer_note?: string | null;
          fresha_booking_url?: string | null;
          google_maps_url?: string | null;
          google_reviews_url?: string | null;
          hero_eyebrow?: string | null;
          hero_image_alt?: string | null;
          hero_image_path?: string | null;
          hero_primary_cta?: string | null;
          hero_secondary_cta?: string | null;
          hero_subtitle?: string | null;
          hero_text?: string | null;
          hero_title?: string | null;
          id?: number;
          instagram_url?: string | null;
          latitude?: number | null;
          legal_address?: string | null;
          legal_company_name?: string | null;
          legal_rea?: string | null;
          legal_vat_number?: string | null;
          logo_alt?: string | null;
          logo_path?: string | null;
          longitude?: number | null;
          manifesto_body?: string | null;
          manifesto_image_alt?: string | null;
          manifesto_image_path?: string | null;
          manifesto_title?: string | null;
          og_image_path?: string | null;
          opening_hours?: Json | null;
          philosophy_body?: string | null;
          philosophy_image_alt?: string | null;
          philosophy_image_path?: string | null;
          philosophy_title?: string | null;
          phone?: string | null;
          postal_code?: string | null;
          province?: string | null;
          salon_name?: string;
          seo_default_description?: string | null;
          seo_default_title?: string | null;
          tagline?: string | null;
          tiktok_url?: string | null;
          translations?: NonNullable<Json>;
          updated_at?: string;
          updated_by?: string | null;
          whatsapp?: string | null;
        };
        Update: {
          about_body?: string | null;
          about_image_alt?: string | null;
          about_image_path?: string | null;
          about_intro?: string | null;
          about_title?: string | null;
          address_line?: string | null;
          booking_cta_text?: string | null;
          booking_cta_title?: string | null;
          city?: string | null;
          country_code?: string;
          created_at?: string;
          email?: string | null;
          facebook_url?: string | null;
          footer_note?: string | null;
          fresha_booking_url?: string | null;
          google_maps_url?: string | null;
          google_reviews_url?: string | null;
          hero_eyebrow?: string | null;
          hero_image_alt?: string | null;
          hero_image_path?: string | null;
          hero_primary_cta?: string | null;
          hero_secondary_cta?: string | null;
          hero_subtitle?: string | null;
          hero_text?: string | null;
          hero_title?: string | null;
          id?: number;
          instagram_url?: string | null;
          latitude?: number | null;
          legal_address?: string | null;
          legal_company_name?: string | null;
          legal_rea?: string | null;
          legal_vat_number?: string | null;
          logo_alt?: string | null;
          logo_path?: string | null;
          longitude?: number | null;
          manifesto_body?: string | null;
          manifesto_image_alt?: string | null;
          manifesto_image_path?: string | null;
          manifesto_title?: string | null;
          og_image_path?: string | null;
          opening_hours?: Json | null;
          philosophy_body?: string | null;
          philosophy_image_alt?: string | null;
          philosophy_image_path?: string | null;
          philosophy_title?: string | null;
          phone?: string | null;
          postal_code?: string | null;
          province?: string | null;
          salon_name?: string;
          seo_default_description?: string | null;
          seo_default_title?: string | null;
          tagline?: string | null;
          tiktok_url?: string | null;
          translations?: NonNullable<Json>;
          updated_at?: string;
          updated_by?: string | null;
          whatsapp?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "site_settings_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      team_members: {
        Row: {
          bio: string | null;
          created_at: string;
          display_order: number;
          full_name: string;
          id: string;
          instagram_url: string | null;
          portrait_alt: string | null;
          portrait_path: string | null;
          role_title: string | null;
          slug: string;
          specialisations: string[];
          status: Database["public"]["Enums"]["publication_status"];
          translations: NonNullable<Json>;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          bio?: string | null;
          created_at?: string;
          display_order?: number;
          full_name: string;
          id?: string;
          instagram_url?: string | null;
          portrait_alt?: string | null;
          portrait_path?: string | null;
          role_title?: string | null;
          slug: string;
          specialisations?: string[];
          status?: Database["public"]["Enums"]["publication_status"];
          translations?: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          bio?: string | null;
          created_at?: string;
          display_order?: number;
          full_name?: string;
          id?: string;
          instagram_url?: string | null;
          portrait_alt?: string | null;
          portrait_path?: string | null;
          role_title?: string | null;
          slug?: string;
          specialisations?: string[];
          status?: Database["public"]["Enums"]["publication_status"];
          translations?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [];
      };
      testimonials: {
        Row: {
          approved_at: string | null;
          approved_by: string | null;
          body: string;
          created_at: string;
          display_name: string;
          display_order: number;
          id: string;
          rating: number | null;
          review_date: string | null;
          source: Database["public"]["Enums"]["testimonial_source"];
          source_url: string | null;
          status: Database["public"]["Enums"]["publication_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          approved_at?: string | null;
          approved_by?: string | null;
          body: string;
          created_at?: string;
          display_name: string;
          display_order?: number;
          id?: string;
          rating?: number | null;
          review_date?: string | null;
          source?: Database["public"]["Enums"]["testimonial_source"];
          source_url?: string | null;
          status?: Database["public"]["Enums"]["publication_status"];
          updated_at?: string;
        };
        Update: {
          approved_at?: string | null;
          approved_by?: string | null;
          body?: string;
          created_at?: string;
          display_name?: string;
          display_order?: number;
          id?: string;
          rating?: number | null;
          review_date?: string | null;
          source?: Database["public"]["Enums"]["testimonial_source"];
          source_url?: string | null;
          status?: Database["public"]["Enums"]["publication_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "testimonials_approved_by_fkey";
            columns: ["approved_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      check_rate_limit: {
        Args: { p_key: string; p_max: number; p_window_seconds: number };
        Returns: boolean;
      };
      current_staff_role: {
        Args: Record<PropertyKey, never>;
        Returns: Database["public"]["Enums"]["staff_role"];
      };
      is_owner: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean };
      purge_old_enquiries: {
        Args: { p_retention_days: number };
        Returns: number;
      };
      record_cta_click: {
        Args: { p_source: string; p_target: string };
        Returns: undefined;
      };
      submit_enquiry: {
        Args: {
          p_category: Database["public"]["Enums"]["enquiry_category"];
          p_email: string;
          p_marketing_consent: boolean;
          p_message: string;
          p_name: string;
          p_phone: string;
          p_rate_key: string;
        };
        Returns: string;
      };
    };
    Enums: {
      enquiry_category:
        | "general"
        | "colour"
        | "cut"
        | "treatment"
        | "bridal"
        | "other";
      enquiry_status: "new" | "in_progress" | "contacted" | "closed";
      gallery_kind: "single" | "before_after";
      publication_status: "draft" | "published" | "archived";
      staff_role: "owner" | "editor";
      testimonial_source:
        | "google"
        | "fresha"
        | "instagram"
        | "in_salon"
        | "other";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      enquiry_category: [
        "general",
        "colour",
        "cut",
        "treatment",
        "bridal",
        "other",
      ],
      enquiry_status: ["new", "in_progress", "contacted", "closed"],
      gallery_kind: ["single", "before_after"],
      publication_status: ["draft", "published", "archived"],
      staff_role: ["owner", "editor"],
      testimonial_source: [
        "google",
        "fresha",
        "instagram",
        "in_salon",
        "other",
      ],
    },
  },
} as const;

