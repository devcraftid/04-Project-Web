import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellRing, Volume2, VolumeX, X, ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatDateTime, formatRupiah } from '../../utils/formatters';

function playMerchantVoiceNotification(order, testText = null) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const playTone = (freq, startTime, duration, vol = 0.25) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(vol, startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      // Nada ding-ding-ding naik ala soundbox merchant
      const now = ctx.currentTime;
      playTone(1046.5, now, 0.16, 0.22); // C6
      playTone(1318.51, now + 0.12, 0.18, 0.24); // E6
      playTone(1567.98, now + 0.24, 0.22, 0.26); // G6
      playTone(2093.0, now + 0.36, 0.4, 0.28); // C7
    }

    // Pengumuman suara Bahasa Indonesia (ala GoPay Merchant Soundbox)
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const message =
        testText ||
        `Pesanan baru masuk! Atas nama ${order?.customer_name || 'pelanggan'}, total ${Math.round(
          Number(order?.total_amount || 0)
        )} rupiah.`;
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = 'id-ID';
      utterance.rate = 1.02;
      utterance.pitch = 1.05;

      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang?.toLowerCase().startsWith('id'));
      if (idVoice) utterance.voice = idVoice;

      setTimeout(() => {
        window.speechSynthesis.speak(utterance);
      }, 450);
    }
  } catch {
    // Abaikan jika browser memblokir autoplay audio sebelum interaksi
  }
}

export default function OrderNotificationBell() {
  const navigate = useNavigate();
  const [pendingOrders, setPendingOrders] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [toastOrder, setToastOrder] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return localStorage.getItem('waroeng_rcm_sound') !== 'off';
    } catch {
      return true;
    }
  });

  const loadPending = useCallback(async () => {
    try {
      const { data, count, error } = await supabase
        .from('orders')
        .select('id, order_number, customer_name, order_type, total_amount, created_at', {
          count: 'exact',
        })
        .eq('order_status', 'pending')
        .order('created_at', { ascending: false })
        .limit(5);

      if (!error) {
        setPendingOrders(data || []);
        setPendingCount(count ?? (data?.length || 0));
      }
    } catch {
      // Abaikan error sementara
    }
  }, []);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  useEffect(() => {
    const channel = supabase
      .channel('global-admin-order-notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          const newOrder = payload.new;
          if (soundEnabled) {
            playMerchantVoiceNotification(newOrder);
          }
          setToastOrder(newOrder);
          loadPending();
          setTimeout(() => {
            setToastOrder((current) =>
              current?.id === newOrder.id ? null : current
            );
          }, 10000);
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders' },
        () => {
          loadPending();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [soundEnabled, loadPending]);

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('waroeng_rcm_sound', next ? 'on' : 'off');
      } catch {
        // Abaikan
      }
      if (next) {
        playMerchantVoiceNotification(
          null,
          'Suara notifikasi Waroeng RCM Kang Abuy aktif.'
        );
      }
      return next;
    });
  };

  return (
    <>
      <div className="relative flex items-center gap-2">
        {/* Tombol Toggle Suara */}
        <button
          type="button"
          onClick={toggleSound}
          title={soundEnabled ? 'Suara Notifikasi Aktif (Klik untuk bisukan)' : 'Suara Notifikasi Bisu'}
          className={`p-2 rounded-xl border transition-colors ${
            soundEnabled
              ? 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100'
              : 'border-stone-200 bg-white text-stone-400 hover:bg-stone-50'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Tombol Lonceng Notifikasi */}
        <button
          type="button"
          onClick={() => setDropdownOpen((prev) => !prev)}
          className="relative p-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 transition-colors"
          aria-label="Notifikasi Pesanan"
        >
          <Bell className={`w-4 h-4 ${pendingCount > 0 ? 'text-orange-600' : ''}`} />
          {pendingCount > 0 && (
            <span
              key={pendingCount}
              className="animate-badge-bump absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-red-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow-xs"
            >
              {pendingCount}
            </span>
          )}
        </button>

        {/* Dropdown Daftar Pesanan Menunggu */}
        {dropdownOpen && (
          <div className="absolute right-0 top-12 z-50 w-80 bg-white rounded-2xl border border-stone-200 shadow-xl p-4 space-y-3 animate-pop">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <span className="text-xs font-extrabold uppercase text-stone-700">
                Menunggu Konfirmasi ({pendingCount})
              </span>
              <button
                type="button"
                onClick={() => setDropdownOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {pendingOrders.length === 0 ? (
              <p className="text-xs text-stone-500 text-center py-4">
                Tidak ada pesanan baru yang menunggu konfirmasi.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {pendingOrders.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      navigate('/admin/pesanan');
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-orange-50/70 hover:bg-orange-100/80 border border-orange-100 transition-colors"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-extrabold text-stone-900">{o.order_number}</span>
                      <span className="font-bold text-orange-700">
                        {formatRupiah(o.total_amount)}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      {o.customer_name} • {o.order_type === 'dine_in' ? 'Dine-in' : 'Takeaway'}
                    </p>
                    <p className="text-[10px] text-stone-400">
                      {formatDateTime(o.created_at)}
                    </p>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setDropdownOpen(false);
                navigate('/admin/pesanan');
              }}
              className="w-full py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold flex items-center justify-center gap-1"
            >
              Buka Kelola Pesanan
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Floating Toast Notifikasi Real-time di Pojok Kanan Atas */}
      {toastOrder && (
        <div className="fixed top-20 right-4 z-50 w-80 sm:w-96 bg-white border-2 border-orange-500 rounded-2xl shadow-2xl p-4 space-y-3 animate-pop no-print">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0 animate-pulse">
                <BellRing className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase text-orange-700">
                  Pesanan Baru Masuk!
                </p>
                <p className="text-sm font-extrabold text-stone-900">
                  {toastOrder.order_number}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToastOrder(null)}
              className="p-1 rounded-lg text-stone-400 hover:bg-stone-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="text-xs text-stone-700 bg-orange-50/70 rounded-xl p-2.5 flex justify-between items-center">
            <div>
              <p className="font-bold">{toastOrder.customer_name}</p>
              <p className="text-stone-500">
                {toastOrder.order_type === 'dine_in' ? 'Dine-in' : 'Takeaway'}
              </p>
            </div>
            <span className="font-extrabold text-sm text-orange-700">
              {formatRupiah(toastOrder.total_amount)}
            </span>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setToastOrder(null)}
              className="px-3 py-2 rounded-xl border border-stone-200 text-xs font-bold text-stone-600 hover:bg-stone-50"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                setToastOrder(null);
                navigate('/admin/pesanan');
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold"
            >
              Lihat &amp; Proses Pesanan
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
