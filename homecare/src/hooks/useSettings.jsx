import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { fetchBusinessSettings } from '../services/api';
import { isSupabaseConfigured } from '../lib/supabase';
import { useRealtimeTable } from './useRealtimeTable';

const DEFAULT_SETTINGS = {
  business_name: 'HomeCare',
  logo_url: '',
  owner_photo: '/images/owner-photo.jpg',
  description:
    'Pijat relaksasi untuk melancarkan peredaran darah dan membuat badan lebih bugar dan segar, tidur pun lebih lelap.',
  whatsapp_number: '6287760574835',
  address: 'Tangerang Selatan — PPHV+5MF Pondok Betung, South Tangerang City, Banten',
  service_area: 'Jakarta Selatan, Jakarta barat, Tangerang, tangerang selatan',
  opening_hours: {
    open: '09:00',
    close: '21:00',
    break_enabled: true,
    break_start: '12:00',
    break_end: '13:00',
    buffer_minutes: 15,
  },
  operating_days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'],
  social_media: { instagram: '', facebook: '', tiktok: '' },
};

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      const data = await fetchBusinessSettings();
      if (data) {
        setSettings({ ...DEFAULT_SETTINGS, ...data });
      }
    } catch (err) {
      console.error('Gagal memuat pengaturan bisnis:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  useRealtimeTable('business_settings', () => {
    refreshSettings();
  });

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings harus digunakan di dalam SettingsProvider');
  }
  return ctx;
}
