import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export type Conversation = Database["public"]["Tables"]["conversations"]["Row"];
export type Message = Database["public"]["Tables"]["messages"]["Row"];
export type ChannelAccount =
  Database["public"]["Tables"]["channel_accounts"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];

export { createClient };
