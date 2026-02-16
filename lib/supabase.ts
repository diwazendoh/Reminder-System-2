import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://odsdiwmnfnbbbxdloefd.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9kc2Rpd21uZm5iYmJ4ZGxvZWZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzExODU2NjksImV4cCI6MjA4Njc2MTY2OX0.6Sfs-lbGbDi-NWDFbqqVNeLAmFIBCCSiy6GWzNKUaIU';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);