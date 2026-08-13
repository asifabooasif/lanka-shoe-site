// ============================================================
// SUPABASE INIT — shared by every page
// ============================================================
const SUPABASE_URL = 'https://tbrjgoncsimktfcdwtby.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRicmpnb25jc2lta3RmY2R3dGJ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYzNDIyOTMsImV4cCI6MjEwMTkxODI5M30.3mjOGVpxgmjEi84woIq5-nxafvJh992Kx5OkeUN7YGk';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Admin is decided by role in the `users` table (set by you in Supabase),
// never by matching an email string in the frontend.
const ADMIN_FALLBACK_EMAIL = 'admin@lankashoe.com'; // used only to auto-create the users row the first time this account logs in
