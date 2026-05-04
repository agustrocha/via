import { createBrowserClient } from '@supabase/ssr'
import type { Database } from './database.types'

export function createSupabaseBrowserClient() {
  return createBrowserClient<Database, 'public'>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}

// Singleton para uso en Client Components
let client: ReturnType<typeof createSupabaseBrowserClient> | null = null

export function getSupabaseClient() {
  if (!client) client = createSupabaseBrowserClient()
  return client
}
