// ═══════════════════════════════════════════════════════════════
// SUPABASE CONFIGURATION - SAFE FOR PUBLIC REPOSITORIES
// ═══════════════════════════════════════════════════════════════
// ✅ This file contains ONLY public keys that are safe to expose.
// ✅ The SUPABASE_ANON_KEY is designed to be client-facing.
// ✅ Database access is protected by Row Level Security (RLS).
// ⚠️ NEVER put your SUPABASE_SERVICE_ROLE_KEY in frontend code!
// ═══════════════════════════════════════════════════════════════
// 📖 For full credentials, see: _security/credentials.txt (local only)
// ═══════════════════════════════════════════════════════════════

// Supabase configuration details
const SUPABASE_URL = "https://lvpamzdexogemggsodqb.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx2cGFtemRleG9nZW1nZ3NvZHFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQxODY3MTcsImV4cCI6MjA5OTc2MjcxN30.cKc2kZpE2cQHYz99bwIOrdv4p70-ADaYKx3l6Lgt9K4";

// ═══════════════════════════════════════════════════════════════
// WHY THIS IS SAFE:
// - This is the ANON (anonymous) key, not the service role key
// - It's designed to be used in client-side JavaScript
// - Access is controlled by Row Level Security (RLS) policies
// - Cannot bypass security rules or perform admin operations
// ═══════════════════════════════════════════════════════════════

// Initialize Supabase client - Simple and reliable approach
(function initSupabaseClient() {
  // Wait for Supabase library to load
  function tryInit() {
    if (typeof window.supabase !== 'undefined' && window.supabase.createClient) {
      try {
        // Create client and override window.supabase
        const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        window.supabase = client;
        console.log("✅ Supabase client initialized successfully");
        
        // Dispatch event so other scripts know it's ready
        window.dispatchEvent(new Event('supabase-ready'));
        return true;
      } catch (e) {
        console.error("❌ Error creating Supabase client:", e);
        return false;
      }
    }
    return false;
  }

  // Try immediately
  if (!tryInit()) {
    // Try again after a short delay
    setTimeout(() => {
      if (!tryInit()) {
        console.error("❌ Supabase library failed to load");
      }
    }, 200);
  }
})();

