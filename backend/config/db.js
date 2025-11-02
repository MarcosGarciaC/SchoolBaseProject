import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

// Variables desde .env
const SUPABASE_URL = process.env.SUPABASE_URL;
//const SUPABASE_KEY = process.env.SUPABASE_KEY;
const SUPABASE_KEY_SERVICE_ROLE= process.env.SUPABASE_KEY_SERVICE_ROLE;
// Cliente Supabase
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY_SERVICE_ROLE);

export default supabase;
