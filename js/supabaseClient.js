// ============================================================
// supabaseClient.js
// إعداد الاتصال بمشروع Supabase
// بعد ما تعملي مشروع على supabase.com، هتلاقي القيم دي في:
// Project Settings → API
// ============================================================

const SUPABASE_URL = 'https://tmeeujfsjslcbddbhgsd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_6mFEehK4a8_kvJNXs0aNQg_W93K9-0u';

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

