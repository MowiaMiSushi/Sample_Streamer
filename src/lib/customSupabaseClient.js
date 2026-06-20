import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://tkebivjygbfxfwwsasum.supabase.co';
const supabaseAnonKey = 'sb_publishable_QJLjzm3v4_RWJFEK-kJyag_gkvKHKQH';

// auth wyłączone — sesja w localStorage (AuthContext)
const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

export default customSupabaseClient;

export {
  customSupabaseClient,
  customSupabaseClient as supabase,
};
