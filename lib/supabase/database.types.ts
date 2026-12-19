export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      channel_accounts: {
        Row: {
          id: string;
          user_id: string;
          channel: "whatsapp" | "instagram" | "messenger" | "mercado_libre";
          external_id: string;
          name: string | null;
          access_token: string | null;
          refresh_token: string | null;
          token_expires_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          channel: "whatsapp" | "instagram" | "messenger" | "mercado_libre";
          external_id: string;
          name?: string | null;
          access_token?: string | null;
          refresh_token?: string | null;
          token_expires_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          channel?: "whatsapp" | "instagram" | "messenger" | "mercado_libre";
          external_id?: string;
          name?: string | null;
          access_token?: string | null;
          refresh_token?: string | null;
          token_expires_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      conversations: {
        Row: {
          id: string;
          user_id: string;
          channel: "whatsapp" | "instagram" | "messenger" | "mercado_libre";
          contact_name: string;
          contact_phone: string;
          last_message_at: string;
          auto_reply_enabled: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          channel: "whatsapp" | "instagram" | "messenger" | "mercado_libre";
          contact_name: string;
          contact_phone: string;
          last_message_at?: string;
          auto_reply_enabled?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          channel?: "whatsapp" | "instagram" | "messenger" | "mercado_libre";
          contact_name?: string;
          contact_phone?: string;
          last_message_at?: string;
          auto_reply_enabled?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender: "client" | "entrepreneur";
          text: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender: "client" | "entrepreneur";
          text: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          sender?: "client" | "entrepreneur";
          text?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      business_profiles: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          products: string | null;
          business_hours: string | null;
          contact_phone: string | null;
          address: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          products?: string | null;
          business_hours?: string | null;
          contact_phone?: string | null;
          address?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string | null;
          products?: string | null;
          business_hours?: string | null;
          contact_phone?: string | null;
          address?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          color: string | null;
          size: string | null;
          model: string | null;
          price: number | null;
          description: string | null;
          expiration_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          color?: string | null;
          size?: string | null;
          model?: string | null;
          price?: number | null;
          description?: string | null;
          expiration_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          color?: string | null;
          size?: string | null;
          model?: string | null;
          price?: number | null;
          description?: string | null;
          expiration_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
