import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

// Variables desde .env
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

// Cliente Supabase
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export default supabase;
