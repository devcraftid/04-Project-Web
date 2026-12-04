/* Our Journey - one Supabase client, authenticated database helpers, realtime-ready */
(function () {
  const cfg = window.OUR_JOURNEY_CONFIG || {};
  const validConfig = typeof cfg.SUPABASE_URL === "string" &&
    cfg.SUPABASE_URL.startsWith("https://") &&
    typeof cfg.SUPABASE_ANON_KEY === "string" &&
    cfg.SUPABASE_ANON_KEY.length > 20 &&
    !cfg.SUPABASE_ANON_KEY.includes("YOUR_") &&
    cfg.DEMO_MODE !== true;

  if (!validConfig || !window.supabase) {
    window.ojSupabaseClient = null;
    window.ojSupabaseReady = Promise.resolve(null);
    return;
  }

  const client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  window.ojSupabaseClient = client;

  async function getSession() {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    window.ojSession = data.session || null;
    return data.session || null;
  }

  async function getProfile() {
    const session = await getSession();
    if (!session) return null;
    const { data, error } = await client.from("profiles")
      .select("id,display_name,role,avatar_url,couple_id,created_at,updated_at")
      .eq("id", session.user.id).maybeSingle();
    if (error) throw error;
    window.ojCurrentProfile = data || null;
    window.ojCoupleId = data?.couple_id || null;
    return data || null;
  }

  async function requireProfile() {
    const session = await getSession();
    if (!session) { location.replace("index.html"); return null; }
    const profile = await getProfile();
    if (!profile || !profile.display_name || !profile.role || !profile.couple_id) {
      if (!location.pathname.endsWith("onboarding.html")) location.replace("onboarding.html");
      return null;
    }
    return { session, profile };
  }

  function assertCouple() {
    const id = window.ojCoupleId || window.ojCurrentProfile?.couple_id;
    if (!id) throw new Error("Profil belum terhubung ke ruang pasangan. Lengkapi Data Diri terlebih dahulu.");
    return id;
  }

  const DATA_TABLES = new Set([
    "savings_goals", "transactions", "wishlists", "wedding_tasks", "events",
    "quests", "quiz_sessions", "memories", "time_capsules", "places",
    "house_ideas", "private_notes", "activity_log", "notifications", "profiles"
  ]);
  function assertTable(table) {
    if (!DATA_TABLES.has(table)) throw new Error("Akses tabel tidak diizinkan dari aplikasi.");
  }

  const api = {
    client,
    getSession,
    getProfile,
    requireProfile,
    async signIn(email, password) {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      window.ojSession = data.session;
      return data;
    },
    async signOut() {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      window.ojSession = null;
      window.ojCurrentProfile = null;
      window.ojCoupleId = null;
      location.replace("index.html");
    },
    async setupProfile({ display_name, role, invite_token = null, create_couple = false }) {
      const { data, error } = await client.rpc("setup_our_journey_profile", {
        p_display_name: display_name.trim(),
        p_role: role,
        p_invite_token: invite_token || null,
        p_create_couple: !!create_couple
      });
      if (error) throw error;
      window.ojCoupleId = data;
      await getProfile();
      return data;
    },
    async list(table, { orderBy = "created_at", ascending = false, limit = 200 } = {}) {
      assertTable(table);
      const coupleId = assertCouple();
      let query = client.from(table).select("*");
      if (table === "private_notes") query = query.eq("user_id", (await getSession()).user.id);
      else if (table === "profiles") query = query.eq("couple_id", coupleId);
      else query = query.eq("couple_id", coupleId);
      if (orderBy) query = query.order(orderBy, { ascending, nullsFirst: false });
      if (limit) query = query.limit(limit);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
    async insert(table, values) {
      assertTable(table);
      const session = await getSession();
      if (!session) throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
      const profile = window.ojCurrentProfile || await getProfile();
      if (!profile?.couple_id) throw new Error("Profil belum terhubung ke ruang pasangan.");
      const payload = { ...values, couple_id: profile.couple_id };
      if (table === "transactions") payload.recorded_by = session.user.id;
      else if (table === "activity_log") payload.actor_id = session.user.id;
      else if (table === "private_notes") payload.user_id = session.user.id;
      else if (!["notifications"].includes(table)) payload.created_by = session.user.id;
      const { data, error } = await client.from(table).insert(payload).select("*").single();
      if (error) throw error;
      if (table !== "activity_log" && table !== "notifications") {
        await client.from("activity_log").insert({
          couple_id: profile.couple_id,
          actor_id: session.user.id,
          action: "create",
          entity_type: table,
          entity_id: data.id,
          summary: `Menambahkan data pada ${table}`
        });
      }
      return data;
    },
    async update(table, id, values) {
      assertTable(table);
      const forbidden = ["id", "couple_id", "created_by", "recorded_by", "actor_id", "user_id", "recipient_user_id"];
      if (Object.keys(values || {}).some(key => forbidden.includes(key))) {
        throw new Error("Kolom identitas dan kepemilikan tidak boleh diubah dari formulir.");
      }
      const { data, error } = await client.from(table).update(values).eq("id", id).select("*").single();
      if (error) throw error;
      return data;
    },
    async remove(table, id) {
      assertTable(table);
      const { error } = await client.from(table).delete().eq("id", id);
      if (error) throw error;
      return true;
    },
    async createInvite() {
      const { data, error } = await client.rpc("create_our_journey_invite");
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      if (!row?.invite_token) throw new Error("Supabase tidak mengembalikan kode undangan.");
      return row;
    },
    async getSecurityEvents(limit = 50) {
      const { data, error } = await client.from("security_events")
        .select("id,occurred_at,actor_id,couple_id,event_type,table_name,row_id")
        .order("occurred_at", { ascending: false }).limit(Math.min(Math.max(Number(limit) || 50, 1), 100));
      if (error) throw error;
      return data || [];
    },
    subscribe(table, callback) {
      assertTable(table);
      return client.channel(`oj-${table}-${Math.random().toString(36).slice(2)}`)
        .on("postgres_changes", { event: "*", schema: "public", table }, callback)
        .subscribe();
    },
    unsubscribe(channel) {
      if (channel) client.removeChannel(channel);
    }
  };
  window.ojDb = api;
  window.ojSupabaseReady = getSession().then(() => api).catch(error => {
    console.error("Supabase initialization failed:", error.message);
    return api;
  });
})();