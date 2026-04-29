declare module '@env' {
  export const SUPABASE_URL: string | undefined;
  /** Legacy JWT anon key (`eyJ…`) — works with createClient */
  export const SUPABASE_ANON_KEY: string | undefined;
  /** New publishable key (`sb_publishable_…`) — same role as anon; use one or the other */
  export const SUPABASE_PUBLISHABLE_KEY: string | undefined;
}
