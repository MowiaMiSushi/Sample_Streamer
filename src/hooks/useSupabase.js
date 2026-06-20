import { customSupabaseClient } from '@/lib/customSupabaseClient';

export function useSupabase() {
  return customSupabaseClient;
}
