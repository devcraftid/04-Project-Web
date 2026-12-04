import { useEffect, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

/**
 * Subscribe to Supabase Realtime postgres_changes for one or more tables.
 * @param {string | string[]} tables - Table name(s) in public schema
 * @param {(payload: any) => void} onEvent - Callback triggered on INSERT/UPDATE/DELETE
 */
export function useRealtimeTable(tables, onEvent) {
  const callbackRef = useRef(onEvent);
  callbackRef.current = onEvent;

  const tableList = Array.isArray(tables) ? tables : [tables];
  const tableKey = tableList.join(',');

  useEffect(() => {
    if (!isSupabaseConfigured || tableList.length === 0) return;

    const channelName = `realtime-${tableKey}-${Math.random().toString(36).slice(2, 8)}`;
    let channel = supabase.channel(channelName);

    tableList.forEach((table) => {
      channel = channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        (payload) => {
          callbackRef.current?.(payload);
        }
      );
    });

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tableKey]);
}
