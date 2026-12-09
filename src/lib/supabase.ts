import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://evvtuzaokhdxmthxadpj.supabase.co";
const API_KEY = "sb_publishable_mHv0aMsDMSe-2pwNkB8aiQ_HhbQ8ihE";
const supabase = createClient(SUPABASE_URL, API_KEY);

export default supabase;

