// src/config/supabaseClient.js
import { createClient } from '@supabase/supabase-js'

console.log('🔄 Cargando configuración Supabase...');
console.log('VITE_SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('VITE_SUPABASE_ANON_KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY ? '***' + import.meta.env.VITE_SUPABASE_ANON_KEY.slice(-4) : 'No disponible');

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ ERROR: Variables de entorno de Supabase no configuradas');
  console.error('Asegúrate de que tu archivo .env tenga:');
  console.error('VITE_SUPABASE_URL=tu_url_de_supabase');
  console.error('VITE_SUPABASE_ANON_KEY=tu_anon_key_de_supabase');
}

// Crear cliente Supabase para frontend
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Test connection
supabase.from('school_levels').select('count', { count: 'exact', head: true })
  .then(({ count, error }) => {
    if (error) {
      console.error('❌ Error conectando a Supabase:', error);
    } else {
      console.log('✅ Conexión a Supabase exitosa');
      console.log('📊 Total de registros en school_levels:', count);
    }
  })
  .catch(err => {
    console.error('❌ Error en test de conexión:', err);
  });

export default supabase;