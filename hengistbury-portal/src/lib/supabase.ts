import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = "admin" | "investor";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface Letter {
  id: string;
  title: string;
  date: string;
  description: string;
  file_url: string;
  status: "draft" | "published";
  created_at: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  status: "draft" | "published";
  created_at: string;
}
