import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

/**
 * Hook untuk berlangganan perubahan data secara real-time dari Supabase.
 * @param {string[]} tables Daftar nama tabel di schema public
 * @param {(payload: object) => void} onEvent Callback saat ada INSERT/UPDATE/DELETE
 * @param {boolean} enabled Aktifkan/nonaktifkan subscription
 */
export function useSupabaseRealtime(tables, onEvent, enabled = true) {
  const callbackRef = useRef(onEvent);

  useEffect(() => {
    callbackRef.current = onEvent;
  }, [onEvent]);

  const tablesKey = tables.join(',');

  useEffect(() => {
    if (!enabled || tables.length === 0) return undefined;

    const channelName = `realtime-${tablesKey}-${Math.random().toString(36).slice(2, 7)}`;
    let channel = supabase.channel(channelName);

    tables.forEach((table) => {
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
  }, [tablesKey, enabled]);
}
