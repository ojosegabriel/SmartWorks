import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.generated.types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Mantemos a mensagem clara para o dev quando as variáveis de ambiente não estiverem configuradas.
  throw new Error(
    "Faltam NEXT_PUBLIC_SUPABASE_URL e/ou NEXT_PUBLIC_SUPABASE_ANON_KEY em .env.local"
  );
}

export const supabase = createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);

