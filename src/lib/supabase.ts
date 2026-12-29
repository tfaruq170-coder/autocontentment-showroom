import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** null until the settings in .env.example are provided, so the public site still loads. */
export const supabase = url && key ? createClient(url, key) : null
