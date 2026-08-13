// ============================================================
// SUPABASE INIT — shared by every page
// ============================================================
const SUPABASE_URL = 'https://rkxbbcxrjviitopgewrx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_4PbKhqh7DSdBWAKEBv-eg_1u_vB..';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Admin is decided by role in the `users` table (set by you in Supabase),
// never by matching an email string in the frontend.
const ADMIN_FALLBACK_EMAIL = 'admin@lankashoe.com';