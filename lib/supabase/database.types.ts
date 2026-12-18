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
          channel: "whatsapp" | "instagram";
          external_id: string;
          name: string | null;
          access_token: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          channel: "whatsapp" | "instagram";
          external_id: string;
          name?: string | null;
          access_token?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          channel?: "whatsapp" | "instagram";
          external_id?: string;
          name?: string | null;
          access_token?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      conversations: {
        Row: {
          id: string;
          user_id: string;
          channel: "whatsapp" | "instagram";
          contact_name: string;
          contact_phone: string;
          last_message_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          channel: "whatsapp" | "instagram";
          contact_name: string;
          contact_phone: string;
          last_message_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          channel?: "whatsapp" | "instagram";
          contact_name?: string;
          contact_phone?: string;
          last_message_at?: string;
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
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
