import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://xtzsxodmufzjztdhszuj.supabase.co';
const supabaseAnonKey = 'sb_publishable_DBzcG3EMsmniJ9YeelXP0A_7ShV_kMX';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);