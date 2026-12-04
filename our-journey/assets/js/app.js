/* Our Journey - data is read from Supabase only; no demo/sample records are loaded */
(function () {
  "use strict";
  const $ = (s, root = document) => root.querySelector(s);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));
  const fmt = n => new Intl.NumberFormat("id-ID", { style:"currency", currency:"IDR", maximumFractionDigits:0 }).format(Number(n || 0));
  const dateFmt = value => {
    if (!value) return "—";
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? esc(value) : d.toLocaleString("id-ID", { dateStyle:"medium", timeStyle: value.includes?.("T") ? "short" : undefined });
  };
  const titles = {
    overview:["Beranda","Ringkasan data asli dari ruang pasangan."],
    finance:["Keuangan","Catat pemasukan, pengeluaran, dan target tabungan."],
    dreams:["Daftar Impian","Simpan impian dan target yang benar-benar kamu input."],
    wedding:["Persiapan Pernikahan","Kelola tugas dan tenggat waktu."],
    calendar:["Kalender Bersama","Simpan agenda dan jadwal penting."],
    quest:["Quest Bersama","Catat tantangan dan progres kalian."],
    lab:["Couple Lab","Simpan sesi pertanyaan untuk dibahas bersama."],
    story:["Cerita Kita","Catat perjalanan dan momen penting."],
    archive:["Arsip Kenangan","Semua kenangan yang kamu masukkan."],
    capsule:["Time Capsule","Tulis pesan untuk dibuka pada waktu tertentu."],
    simulator:["Simulasi Masa Depan","Hitung target berdasarkan angka yang kamu masukkan."],
    showcase:["Showcase","Simpan milestone sebagai kenangan bersama."],
    places:["Tempat Kita","Simpan tempat yang pernah atau ingin dikunjungi."],
    house:["Ide Rumah","Kumpulkan ide ruangan dan estimasi biaya."],
    wrapped:["Ringkasan Perjalanan","Statistik dihitung dari data yang tersimpan."],
    activity:["Aktivitas","Riwayat aktivitas dari database."],
    profile:["Data Diri","Perbarui profil dan lihat kode ruang pasangan."],
    private:["Catatan Pribadi","Catatan hanya untuk akun kamu."],
    notifications:["Notifikasi","Pemberitahuan yang tersimpan di database."],
    settings:["Pengaturan","Pengaturan dasar ruang kamu."],
    security:["Keamanan","Kelola sesi dan keamanan akun."]
  };
  const config = {
    finance:{table:"transactions", order:"transaction_date", fields:[
      ["title","Nama transaksi","text",true],["amount","Jumlah (Rupiah)","number",true],["type","Jenis","select",true,["income|Pemasukan","expense|Pengeluaran"]],["transaction_date","Tanggal","date",true]
    ]},
    dreams:{table:"wishlists",order:"created_at",fields:[
      ["title","Nama impian","text",true],["description","Deskripsi","textarea"],["category","Kategori","text"],["estimated_cost","Estimasi biaya (Rupiah)","number"],["priority","Prioritas","select",true,["low|Rendah","medium|Sedang","high|Tinggi"]],["status","Status","select",true,["dream|Impian","planned|Direncanakan","achieved|Terwujud"]]
    ]},
    wedding:{table:"wedding_tasks",order:"created_at",fields:[
      ["title","Nama tugas","text",true],["category","Kategori","text"],["due_date","Tenggat","date"],["status","Status","select",true,["todo|Belum mulai","in_progress|Sedang dikerjakan","done|Selesai"]],["notes","Catatan","textarea"]
    ]},
    calendar:{table:"events",order:"starts_at",fields:[
      ["title","Nama acara","text",true],["description","Deskripsi","textarea"],["starts_at","Tanggal dan waktu","datetime-local",true],["category","Kategori","text"]
    ]},
    quest:{table:"quests",order:"created_at",fields:[
      ["title","Nama quest","text",true],["description","Deskripsi","textarea"],["points","Poin","number"],["status","Status","select",true,["active|Aktif","completed|Selesai"]]
    ]},
    lab:{table:"quiz_sessions",order:"created_at",fields:[
      ["title","Nama sesi","text",true],["questions","Pertanyaan (format JSON)","textarea",false, null, "[]"]
    ]},
    story:{table:"memories",order:"memory_date",fields:[
      ["title","Judul kenangan","text",true],["note","Cerita","textarea"],["memory_date","Tanggal kenangan","date"],["category","Kategori","text"],["visibility","Visibilitas","select",true,["shared|Bersama","private|Pribadi"]]
    ]},
    archive:{table:"memories",order:"memory_date",fields:[
      ["title","Judul kenangan","text",true],["note","Cerita","textarea"],["memory_date","Tanggal kenangan","date"],["category","Kategori","text"],["visibility","Visibilitas","select",true,["shared|Bersama","private|Pribadi"]]
    ]},
    capsule:{table:"time_capsules",order:"opens_at",fields:[
      ["title","Judul surat","text",true],["message","Isi pesan","textarea",true],["opens_at","Waktu dibuka","datetime-local",true],["visibility","Visibilitas","select",true,["recipient|Penerima","shared|Bersama"]]
    ]},
    places:{table:"places",order:"created_at",fields:[
      ["title","Nama tempat","text",true],["location_text","Lokasi","text"],["note","Catatan","textarea"],["visited","Sudah dikunjungi?","select",true,["false|Belum","true|Sudah"]]
    ]},
    house:{table:"house_ideas",order:"created_at",fields:[
      ["room","Ruangan","text",true],["title","Ide","text",true],["reference_url","Link referensi","url"],["estimated_cost","Estimasi biaya (Rupiah)","number"],["note","Catatan","textarea"]
    ]},
    private:{table:"private_notes",order:"updated_at",fields:[
      ["title","Judul catatan","text",true],["body","Isi catatan","textarea",true]
    ]},
    notifications:{table:"notifications",order:"created_at",fields:[
      ["title","Judul notifikasi","text",true],["body","Isi notifikasi","textarea"]
    ]}
  };
  const nav = [
    ["WORKSPACE",[["overview","Beranda","overview.html"],["finance","Keuangan","finance.html"],["dreams","Daftar Impian","dreams.html"],["wedding","Pernikahan","wedding.html"],["calendar","Kalender","calendar.html"]]],
    ["EXPERIENCES",[["quest","Quest","quest.html"],["lab","Couple Lab","lab.html"],["story","Cerita Kita","story.html"],["archive","Arsip Kenangan","archive.html"],["capsule","Time Capsule","capsule.html"]]],
    ["PLACES & INSIGHTS",[["simulator","Simulasi","simulator.html"],["showcase","Showcase","showcase.html"],["places","Tempat Kita","places.html"],["house","Ide Rumah","house.html"],["wrapped","Ringkasan","wrapped.html"],["activity","Aktivitas","activity.html"]]],
    ["AKUN",[["profile","Data Diri","profile.html"],["private","Catatan Pribadi","private.html"],["notifications","Notifikasi","notifications.html"],["settings","Pengaturan","settings.html"],["security","Keamanan","security.html"]]]
  ];
  const page = document.body.dataset.page || "overview";
  let currentProfile = null, currentSession = null, activeChannel = null, currentRows = [];
  function toast(message) {
    const el = document.createElement("div");
    el.className = "fixed z-[100] bottom-5 left-1/2 -translate-x-1/2 bg-[#26392c] text-white rounded-xl px-4 py-3 shadow-lg text-sm max-w-[90vw]";
    el.textContent = message; document.body.appendChild(el); setTimeout(() => el.remove(), 3500);
  }
  function navLink(item) {
    const [key,label,url] = item;
    return `<a href="${url}" class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm ${page===key?"bg-[#eaf0e7] text-[#2e4a37] font-semibold":"text-stone-600 hover:bg-stone-50"}">${esc(label)}</a>`;
  }
  function shell() {
    const [title, subtitle] = titles[page] || titles.overview;
    $("#app").innerHTML = `
      <div class="min-h-screen bg-[#f7f8f5] text-[#263329] lg:flex">
        <aside class="hidden lg:flex w-64 shrink-0 fixed inset-y-0 left-0 bg-white border-r border-stone-200 p-4 flex-col">
          <a href="overview.html" class="px-3 py-4 font-bold text-xl">our journey<span class="text-rose-400">.</span><span class="block text-[10px] tracking-[.2em] text-stone-400 mt-1">PRIVATE SPACE</span></a>
          <div class="rounded-2xl bg-[#f4f6f1] p-3 my-3"><p id="side-name" class="font-semibold text-sm">Memuat profil…</p><p id="side-role" class="text-xs text-stone-500 mt-1">—</p></div>
          <nav class="overflow-y-auto flex-1 space-y-5">${nav.map(g=>`<div><p class="px-3 mb-2 text-[10px] tracking-[.16em] font-bold text-stone-400">${g[0]}</p><div class="space-y-1">${g[1].map(navLink).join("")}</div></div>`).join("")}</nav>
          <button id="logout" class="oj-btn oj-btn-secondary w-full mt-4">Keluar</button>
        </aside>
        <main class="min-w-0 flex-1 lg:ml-64 pb-24 lg:pb-8">
          <header class="sticky top-0 z-30 bg-[#f7f8f5]/90 backdrop-blur border-b border-stone-200/70 px-4 sm:px-7 py-4 flex items-center justify-between gap-4">
            <div><p class="text-[10px] tracking-[.2em] font-bold text-stone-400">OUR JOURNEY</p><h1 class="text-xl sm:text-2xl font-semibold mt-1">${esc(title)}</h1></div>
            <div class="flex items-center gap-2 sm:gap-3"><span id="sync-state" class="text-xs text-stone-500 hidden xl:inline">Realtime</span><button id="share-whatsapp" class="oj-btn oj-btn-whatsapp !py-2 !px-3" type="button" aria-label="Bagikan melalui WhatsApp"><span aria-hidden="true">↗</span><span class="hidden sm:inline">Bagikan</span></button><button id="copy-page-link" class="oj-btn oj-btn-secondary !py-2 !px-3" type="button" aria-label="Salin tautan halaman"><span aria-hidden="true">⧉</span><span class="hidden md:inline">Salin tautan</span></button><button id="mobile-logout" class="lg:hidden text-sm font-semibold text-stone-600">Keluar</button><div id="top-avatar" class="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#e4ebe1] text-[#456b55] flex items-center justify-center font-bold">?</div></div>
          </header>
          <div class="p-4 sm:p-7 max-w-7xl mx-auto"><p class="text-sm text-stone-500 mb-6">${esc(subtitle)}</p><div id="page-content"><div class="oj-card p-8 text-center text-stone-500">Memuat data dari Supabase…</div></div></div>
        </main>
        <nav class="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-stone-200 flex justify-around p-2">${[["overview","Beranda","overview.html"],["finance","Keuangan","finance.html"],["dreams","Impian","dreams.html"],["calendar","Kalender","calendar.html"],["profile","Data Diri","profile.html"]].map(navLink).join("")}</nav>
      </div>`;
    $("#logout")?.addEventListener("click", () => window.ojDb.signOut());
    $("#mobile-logout")?.addEventListener("click", () => window.ojDb.signOut());
    $("#share-whatsapp")?.addEventListener("click", shareCurrentPage);
    $("#copy-page-link")?.addEventListener("click", copyCurrentPageLink);
  }

  function safeShareText() {
    const [title] = titles[page] || titles.overview;
    const url = new URL("index.html", window.location.href).href;
    return `Aku lagi pakai Our Journey, ruang digital untuk merencanakan impian, agenda, dan perjalanan bersama.\n\nKita bisa pakai ruang ini bersama: ${url}\n\nMasuk dengan akun masing-masing. Data pribadi tetap berada di dalam akun dan tidak ikut dibagikan lewat pesan ini.`;
  }
  function shareCurrentPage() {
    if (window.location.protocol === "file:") {
      toast("Website masih dibuka dari file lokal. Upload/hosting website terlebih dahulu agar tautan bisa dibuka pasangan.");
      return;
    }
    const target = `https://wa.me/?text=${encodeURIComponent(safeShareText())}`;
    window.open(target, "_blank", "noopener,noreferrer");
  }
  async function copyCurrentPageLink() {
    if (window.location.protocol === "file:") {
      toast("Tautan lokal tidak bisa dibuka pasangan. Website perlu di-hosting terlebih dahulu.");
      return;
    }
    try { await navigator.clipboard.writeText(new URL("index.html", window.location.href).href); toast("Tautan masuk Our Journey berhasil disalin."); }
    catch { toast("Browser tidak mengizinkan salin otomatis. Salin URL dari bilah alamat."); }
  }

  function card(title, body, action = "") {
    return `<section class="oj-card bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-6 mb-5"><div class="flex justify-between items-center gap-3 mb-4"><h2 class="font-semibold text-lg">${esc(title)}</h2>${action}</div>${body}</section>`;
  }
  function fieldHtml(field, value = "") {
    const [name,label,type,required,options,defaultValue] = field;
    const v = value ?? defaultValue ?? "";
    if (type === "textarea") return `<label class="block text-sm font-medium">${esc(label)}<textarea name="${esc(name)}" ${required?"required":""} rows="3" class="oj-input mt-1 w-full">${esc(typeof v==="object"?JSON.stringify(v):v)}</textarea></label>`;
    if (type === "select") return `<label class="block text-sm font-medium">${esc(label)}<select name="${esc(name)}" ${required?"required":""} class="oj-input mt-1 w-full">${(options||[]).map(opt=>{const [val,text]=opt.split("|");return `<option value="${esc(val)}" ${String(v)===val?"selected":""}>${esc(text)}</option>`}).join("")}</select></label>`;
    return `<label class="block text-sm font-medium">${esc(label)}<input name="${esc(name)}" type="${type}" ${required?"required":""} ${type==="number"?'min="0" step="any"':""} class="oj-input mt-1 w-full" value="${esc(type==="datetime-local"&&v?String(v).slice(0,16):v)}"></label>`;
  }
  function displayValue(field, row) {
    const [name,label,type,required,options] = field;
    const value = row[name];
    if (value === null || value === undefined || value === "") return "—";
    if (name==="amount" || name==="estimated_cost" || name==="target_amount") return fmt(value);
    if (name==="type" || name==="status" || name==="priority" || name==="visibility" || name==="visited") {
      const found=(options||[]).find(o=>o.split("|")[0]===String(value));
      return found ? found.split("|")[1] : String(value);
    }
    if (type==="date" || type==="datetime-local" || name==="starts_at" || name==="opens_at" || name==="created_at" || name==="memory_date" || name==="transaction_date" || name==="due_date") return dateFmt(value);
    if (type==="textarea" || name==="note" || name==="body" || name==="description" || name==="message") return String(value).length>110?String(value).slice(0,110)+"…":String(value);
    return String(value);
  }
  function dataTable(def, rows) {
    if (!rows.length) return `<div class="text-center py-12 px-4"><div class="text-3xl mb-3">♡</div><p class="font-semibold">Belum ada data</p><p class="text-sm text-stone-500 mt-1">Data akan muncul setelah kamu menambahkannya. Tidak ada data sampel.</p></div>`;
    const fields = def.fields.filter(f=>f[0]!=="questions" && f[0]!=="message" && f[0]!=="body" && f[0]!=="note" && f[0]!=="description").slice(0,4);
    return `<div class="overflow-x-auto"><table class="w-full text-sm text-left"><thead><tr class="text-xs text-stone-500 border-b">${fields.map(f=>`<th class="px-3 py-3 font-semibold">${esc(f[1])}</th>`).join("")}<th class="px-3 py-3">Aksi</th></tr></thead><tbody>${rows.map(row=>`<tr class="border-b border-stone-100 last:border-0 hover:bg-stone-50/70">${fields.map(f=>`<td class="px-3 py-3 align-top max-w-[240px] break-words">${esc(displayValue(f,row))}</td>`).join("")}<td class="px-3 py-3 whitespace-nowrap"><button class="text-[#456b55] font-semibold mr-3" data-edit="${esc(row.id)}">Ubah</button><button class="text-rose-600 font-semibold" data-delete="${esc(row.id)}">Hapus</button></td></tr>`).join("")}</tbody></table></div>`;
  }
  function addForm(def, row = null) {
    const body = def.fields.map(f=>fieldHtml(f,row?.[f[0]])).join("");
    const backdrop = document.createElement("div");
    backdrop.className="fixed inset-0 z-[90] bg-black/40 p-4 flex items-center justify-center";
    backdrop.innerHTML=`<div class="bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl p-5 sm:p-7 shadow-xl"><div class="flex items-start justify-between gap-3 mb-5"><div><p class="text-[10px] tracking-[.2em] text-stone-400 font-bold">DATA MANUAL</p><h2 class="text-xl font-semibold mt-1">${row?"Ubah data":"Tambah data"}</h2></div><button type="button" data-close class="text-2xl text-stone-400">×</button></div><form class="space-y-4">${body}<div class="flex justify-end gap-2 pt-3"><button type="button" data-close class="oj-btn oj-btn-secondary">Batal</button><button class="oj-btn oj-btn-primary" type="submit">${row?"Simpan perubahan":"Simpan ke database"}</button></div></form></div>`;
    document.body.appendChild(backdrop);
    backdrop.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>backdrop.remove()));
    backdrop.addEventListener("click",e=>{if(e.target===backdrop)backdrop.remove()});
    backdrop.querySelector("form").addEventListener("submit",async e=>{
      e.preventDefault();
      const button=e.submitter; button.disabled=true; button.textContent="Menyimpan…";
      try {
        const fd=new FormData(e.currentTarget), values={};
        for(const field of def.fields){
          const key=field[0]; let value=fd.get(key);
          if(value===null) continue;
          if(field[2]==="number") value=value===""?0:Number(value);
          if(field[2]==="select" && key==="visited") value=value==="true";
          if(key==="questions") { try { value=JSON.parse(value||"[]"); } catch { throw new Error("Kolom Pertanyaan harus berupa JSON yang valid, contoh: []"); } }
          if(field[2]==="datetime-local" && value) value=new Date(value).toISOString();
          values[key]=value;
        }
        if(row) await window.ojDb.update(def.table,row.id,values);
        else await window.ojDb.insert(def.table,values);
        backdrop.remove(); toast("Data berhasil disimpan ke Supabase."); await loadPage();
      } catch(err) { toast("Gagal menyimpan: "+err.message); button.disabled=false; button.textContent=row?"Simpan perubahan":"Simpan ke database"; }
    });
  }
  async function loadTablePage(key) {
    const def=config[key]; if(!def) return;
    const root=$("#page-content");
    try {
      currentRows=await window.ojDb.list(def.table,{orderBy:def.order,ascending:false});
      root.innerHTML=card("Data tersimpan",`<div class="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between mb-4"><p class="text-sm text-stone-500">${currentRows.length} data dari database. Perubahan akan tersinkron ke akun pasangan secara realtime.</p><button id="add-row" class="oj-btn oj-btn-primary">+ Tambah data</button></div><div id="table-area">${dataTable(def,currentRows)}</div>`);
      $("#add-row").addEventListener("click",()=>addForm(def));
      root.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>{const row=currentRows.find(r=>String(r.id)===b.dataset.edit);if(row)addForm(def,row)}));
      root.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",async()=>{if(!confirm("Yakin ingin menghapus data ini?"))return;try{await window.ojDb.remove(def.table,b.dataset.delete);toast("Data dihapus.");await loadPage()}catch(e){toast("Gagal menghapus: "+e.message)}}));
    } catch(e) { root.innerHTML=card("Data belum dapat dimuat",`<p class="text-sm text-rose-600">${esc(e.message)}</p><p class="text-sm text-stone-500 mt-3">Pastikan schema SQL sudah dijalankan, akun sudah mengisi Data Diri, dan RLS Supabase sesuai.</p>`); }
  }
  async function overviewPage() {
    const root=$("#page-content");
    try {
      const [transactions,wishes,tasks,events,memories]=await Promise.all([
        window.ojDb.list("transactions"),window.ojDb.list("wishlists"),window.ojDb.list("wedding_tasks"),window.ojDb.list("events"),window.ojDb.list("memories")
      ]);
      const income=transactions.filter(t=>t.type==="income").reduce((s,t)=>s+Number(t.amount||0),0);
      const expense=transactions.filter(t=>t.type==="expense").reduce((s,t)=>s+Number(t.amount||0),0);
      const cards=[
        ["Total pemasukan",fmt(income)],["Total pengeluaran",fmt(expense)],["Jumlah impian",wishes.length],["Kenangan tersimpan",memories.length]
      ];
      root.innerHTML=`<section class="oj-hero mb-6 overflow-hidden relative"><div class="relative z-10 max-w-2xl"><p class="oj-kicker !text-white/70">YOUR SHARED SPACE</p><h2 class="text-3xl sm:text-4xl font-semibold tracking-tight mt-3">Satu ruang untuk <span class="oj-hero-accent">semua rencana kalian.</span></h2><p class="text-sm sm:text-base text-white/75 mt-3 max-w-xl leading-relaxed">Simpan impian, atur agenda, kelola persiapan, dan dokumentasikan perjalanan kalian. Semua angka di bawah berasal dari data yang benar-benar tersimpan.</p><div class="flex flex-wrap gap-2 mt-6"><a class="oj-btn oj-btn-light" href="dreams.html">+ Tambah impian</a><a class="oj-btn oj-btn-glass" href="calendar.html">Atur agenda</a><button class="oj-btn oj-btn-glass" id="hero-share" type="button">Bagikan Our Journey ↗</button></div></div><div class="oj-hero-orb" aria-hidden="true">♡</div></section>
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">${cards.map(([label,value])=>`<div class="oj-card oj-stat-card p-5"><p class="text-sm text-stone-500">${esc(label)}</p><p class="text-2xl sm:text-3xl font-semibold tracking-tight mt-2">${esc(value)}</p><p class="text-xs text-stone-400 mt-3">Sinkron dari ruang kalian</p></div>`).join("")}</div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5"><a href="finance.html" class="oj-quick-link"><span class="oj-quick-icon">↗</span><span><b>Keuangan bersama</b><small>Catat pemasukan & pengeluaran</small></span><span class="ml-auto">→</span></a><a href="wedding.html" class="oj-quick-link"><span class="oj-quick-icon">✦</span><span><b>Rencana pernikahan</b><small>Kelola tugas dan tenggat</small></span><span class="ml-auto">→</span></a><a href="story.html" class="oj-quick-link"><span class="oj-quick-icon">♡</span><span><b>Cerita kalian</b><small>Abadikan momen penting</small></span><span class="ml-auto">→</span></a></div>
        ${card("Agenda mendatang",events.length?`<div class="space-y-3">${events.slice(0,5).map(e=>`<div class="flex justify-between gap-3 border-b border-stone-100 pb-3"><div><p class="font-semibold">${esc(e.title)}</p><p class="text-xs text-stone-500 mt-1">${esc(e.category||"Agenda")}</p></div><p class="text-sm text-stone-500">${dateFmt(e.starts_at)}</p></div>`).join("")}</div>`:`<p class="text-sm text-stone-500">Belum ada agenda yang kamu input.</p>`)}
        ${card("Status persiapan",`<p class="text-sm text-stone-600">${tasks.filter(t=>t.status==="done").length} dari ${tasks.length} tugas selesai.</p><p class="text-sm text-stone-600 mt-2">${wishes.length} impian tersimpan dan ${memories.length} kenangan tersimpan.</p>`)}`;
      $("#hero-share")?.addEventListener("click", shareCurrentPage);
    } catch(e) { root.innerHTML=card("Belum bisa memuat ringkasan",`<p class="text-sm text-rose-600">${esc(e.message)}</p>`); }
  }
  async function profilePage() {
    const root=$("#page-content");
    const profile=await window.ojDb.getProfile();
    currentProfile=profile;
    let coupleMembers=[];
    try { coupleMembers=await window.ojDb.list("profiles"); } catch {}
    root.innerHTML=`<div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <section class="oj-card bg-white rounded-2xl border border-stone-200 p-5 lg:col-span-2"><h2 class="font-semibold text-lg mb-4">Data diri</h2>
      <form id="profile-form" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label class="block text-sm font-medium">Nama lengkap<input name="display_name" required maxlength="80" class="oj-input mt-1 w-full" value="${esc(profile?.display_name||"")}"></label>
        <label class="block text-sm font-medium">Peran<input readonly class="oj-input mt-1 w-full bg-stone-50" value="${profile?.role==="cewek"?"Cewek":"Cowok"}"><span class="block text-xs text-stone-400 mt-1">Peran ditetapkan saat pengaturan awal.</span></label>
        <label class="block text-sm font-medium">URL foto profil (opsional)<input name="avatar_url" type="url" class="oj-input mt-1 w-full" value="${esc(profile?.avatar_url||"")}" placeholder="https://..."></label>
        <div class="sm:col-span-2"><button class="oj-btn oj-btn-primary" type="submit">Simpan Data Diri</button></div>
      </form></section>
      <section class="oj-card bg-white rounded-2xl border border-stone-200 p-5"><h2 class="font-semibold text-lg">Ruang pasangan</h2><p class="text-sm text-stone-500 mt-2">Kode undangan bersifat rahasia, sekali pakai, dan berlaku 24 jam. Jangan bagikan ke orang lain.</p><button id="create-invite" class="oj-btn oj-btn-primary mt-4 w-full" type="button">Buat kode undangan</button><div id="invite-result" class="hidden rounded-xl bg-stone-50 p-3 mt-3 break-all text-sm"></div><button id="copy-invite" class="oj-btn oj-btn-secondary mt-3 w-full hidden" type="button">Salin kode undangan</button><button id="share-invite" class="oj-btn oj-btn-whatsapp mt-3 w-full hidden" type="button">Kirim kode lewat WhatsApp</button><div class="mt-5"><p class="font-semibold text-sm mb-2">Anggota ruang</p>${coupleMembers.map(p=>`<p class="text-sm text-stone-600 py-1">${esc(p.display_name)} · ${p.role==="cowok"?"Cowok":"Cewek"}</p>`).join("")||`<p class="text-sm text-stone-500">Belum ada anggota lain.</p>`}</div></section></div>`;
    $("#profile-form").addEventListener("submit",async e=>{
      e.preventDefault();const b=e.submitter;b.disabled=true;b.textContent="Menyimpan…";
      const fd=new FormData(e.currentTarget);
      try{
        const {error}=await window.ojDb.client.from("profiles").update({display_name:fd.get("display_name").trim(),avatar_url:fd.get("avatar_url")||null,updated_at:new Date().toISOString()}).eq("id",currentSession.user.id);
        if(error)throw error;
        currentProfile=await window.ojDb.getProfile();updateIdentity();toast("Data diri berhasil diperbarui.");
      }catch(err){toast("Gagal menyimpan profil: "+err.message)}finally{b.disabled=false;b.textContent="Simpan Data Diri"}
    });
    let inviteToken = "";
    $("#create-invite").addEventListener("click", async e => {
      const btn=e.currentTarget; btn.disabled=true; btn.textContent="Membuat kode…";
      try {
        const invite=await window.ojDb.createInvite(); inviteToken=invite.invite_token;
        const expires=new Date(invite.expires_at).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"});
        $("#invite-result").textContent=`${inviteToken} · Kedaluwarsa ${expires}`;
        $("#invite-result").classList.remove("hidden"); $("#copy-invite").classList.remove("hidden"); $("#share-invite").classList.remove("hidden");
        toast("Kode undangan dibuat. Kirim hanya kepada pasangan.");
      } catch(err) { toast("Gagal membuat undangan: "+err.message); }
      finally {btn.disabled=false;btn.textContent="Buat kode undangan baru";}
    });
    $("#copy-invite").addEventListener("click",async()=>{if(!inviteToken)return;try{await navigator.clipboard.writeText(inviteToken);toast("Kode undangan disalin.")}catch{toast("Salin kode yang tampil di layar.")}});
    $("#share-invite").addEventListener("click",()=>{if(!inviteToken)return;const message=`Kode undangan Our Journey (berlaku 24 jam, sekali pakai):\n${inviteToken}\n\nBuka website Our Journey, login, lalu pilih Gabung ruang pasangan. Jangan teruskan kode ini ke orang lain.`;window.open(`https://wa.me/?text=${encodeURIComponent(message)}`,"_blank","noopener,noreferrer")});
  }
  async function renderSpecial() {
    const root=$("#page-content");
    if(page==="profile") return profilePage();
    if(page==="activity") {
      try{const rows=await window.ojDb.list("activity_log");root.innerHTML=card("Aktivitas terbaru",rows.length?rows.map(r=>`<div class="py-3 border-b border-stone-100"><p class="font-semibold text-sm">${esc(r.summary||r.action)}</p><p class="text-xs text-stone-500 mt-1">${dateFmt(r.created_at)}</p></div>`).join(""):`<p class="text-sm text-stone-500">Belum ada aktivitas.</p>`)}catch(e){root.innerHTML=card("Aktivitas",esc(e.message))}return;
    }
    if(page==="wrapped") {
      try{const [m,w,q,t]=await Promise.all([window.ojDb.list("memories"),window.ojDb.list("wishlists"),window.ojDb.list("quests"),window.ojDb.list("wedding_tasks")]);root.innerHTML=`<div class="grid grid-cols-2 lg:grid-cols-4 gap-4">${[["Kenangan",m.length],["Impian",w.length],["Quest selesai",q.filter(x=>x.status==="completed").length],["Tugas selesai",t.filter(x=>x.status==="done").length]].map(([k,v])=>`<div class="oj-card bg-white rounded-2xl border p-5"><p class="text-sm text-stone-500">${k}</p><p class="text-3xl font-semibold mt-2">${v}</p></div>`).join("")}</div><p class="text-sm text-stone-500 mt-5">Angka ini dihitung dari data yang benar-benar tersimpan.</p>`}catch(e){root.innerHTML=card("Ringkasan",esc(e.message))}return;
    }
    if(page==="simulator") {
      root.innerHTML=card("Simulasi target tabungan",`<div class="grid grid-cols-1 sm:grid-cols-3 gap-4"><label class="text-sm">Tabungan saat ini<input id="sim-current" type="number" min="0" placeholder="Contoh: 2000000" class="oj-input mt-1 w-full"></label><label class="text-sm">Target tabungan<input id="sim-goal" type="number" min="1" placeholder="Masukkan target" class="oj-input mt-1 w-full"></label><label class="text-sm">Setoran per bulan<input id="sim-monthly" type="number" min="1" placeholder="Masukkan setoran" class="oj-input mt-1 w-full"></label></div><div class="rounded-xl bg-[#f3f6f0] p-5 mt-5"><p class="text-sm text-stone-500">Perkiraan waktu mencapai target</p><p id="sim-result" class="text-2xl font-semibold mt-2">—</p></div>`);
      const update=()=>{const c=Number($("#sim-current").value),g=Number($("#sim-goal").value),m=Number($("#sim-monthly").value);$("#sim-result").textContent=($("#sim-current").value!==""&&$("#sim-goal").value!==""&&$("#sim-monthly").value!==""&&m>0)?`${Math.max(0,Math.ceil((g-c)/m))} bulan`:"Isi ketiga kolom untuk menghitung";};
      ["sim-current","sim-goal","sim-monthly"].forEach(id=>$("#"+id).addEventListener("input",update));update();return;
    }
    if(page==="showcase") {
      try {
        const memories = (await window.ojDb.list("memories", { orderBy:"memory_date", ascending:false })).filter(m => m.visibility === "shared");
        root.innerHTML = `${card("Showcase Studio",`<div class="rounded-2xl bg-[#f2f5ef] p-5 sm:p-6 mb-4"><p class="oj-kicker">MOMENTS WORTH KEEPING</p><h2 class="text-xl font-semibold mt-2">Ubah kenangan jadi cerita yang bisa dibagikan.</h2><p class="text-sm text-stone-500 mt-2">Pilih kenangan dengan visibilitas Bersama untuk menyiapkan pesan WhatsApp. Kenangan pribadi tidak ditampilkan di sini.</p><button id="add-milestone" class="oj-btn oj-btn-primary mt-4">+ Tambah milestone</button></div><p class="text-sm text-stone-500">${memories.length} kenangan bersama tersedia</p>`)}
          ${card("Kenangan yang bisa dibagikan", memories.length ? `<div class="space-y-3">${memories.map(m=>`<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 last:border-0 pb-3"><div class="min-w-0"><p class="font-semibold">${esc(m.title)}</p><p class="text-xs text-stone-500 mt-1">${dateFmt(m.memory_date)}${m.category ? ` · ${esc(m.category)}` : ""}</p><p class="text-sm text-stone-600 mt-2">${esc((m.note||"").slice(0,180))}</p></div><button class="oj-btn oj-btn-whatsapp shrink-0" data-share-memory="${esc(m.id)}" type="button">Bagikan ke WhatsApp ↗</button></div>`).join("")}</div>` : `<p class="text-sm text-stone-500">Belum ada kenangan dengan visibilitas Bersama. Tambahkan kenangan di Cerita Kita lalu pilih visibilitas Bersama.</p>`)}`;
        $("#add-milestone").addEventListener("click",()=>addForm(config.story));
        root.querySelectorAll("[data-share-memory]").forEach(btn => btn.addEventListener("click",()=>{
          const m = memories.find(item => String(item.id) === btn.dataset.shareMemory); if (!m) return;
          const link = new URL("index.html", window.location.href).href;
          const message = `♡ Kenangan dari Our Journey\n\n${m.title}${m.memory_date ? ` · ${dateFmt(m.memory_date)}` : ""}\n\n${m.note || "Satu momen kecil yang ingin kami simpan."}\n\nCatatan ini dibagikan langsung oleh pemilik akun.\nBuka Our Journey: ${link}`;
          window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
        }));
      } catch(e) { root.innerHTML=card("Showcase Studio",`<p class="text-sm text-rose-600">${esc(e.message)}</p>`); }
      return;
    }
    if(page==="settings") {
      root.innerHTML=card("Pengaturan akun",`<p class="text-sm text-stone-600">Akun masuk menggunakan Supabase Authentication. Data profil dapat diubah di halaman Data Diri.</p><a href="profile.html" class="oj-btn oj-btn-primary inline-flex mt-4">Buka Data Diri</a>`);return;
    }
    if(page==="security") {
      const email=esc(currentSession?.user?.email||"Akun terautentikasi");
      const expires=currentSession?.expires_at?new Date(currentSession.expires_at*1000).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"}):"Dikelola Supabase Auth";
      root.innerHTML=`${card("Status keamanan",`<div class="grid sm:grid-cols-2 gap-3"><div class="rounded-xl bg-stone-50 p-4"><p class="text-xs text-stone-500">Akun login</p><p class="font-semibold mt-1 break-all">${email}</p></div><div class="rounded-xl bg-stone-50 p-4"><p class="text-xs text-stone-500">Sesi berlaku sampai</p><p class="font-semibold mt-1">${esc(expires)}</p></div></div><p class="text-sm text-stone-600 mt-4">Jika kamu tidak mengenali aktivitas, ubah kata sandi dan gunakan Keluar dari semua sesi di pengaturan akun Supabase jika tersedia. Jangan bagikan kode undangan.</p>`)}
        ${card("Ganti kata sandi",`<form id="password-change" class="space-y-3 max-w-xl"><label class="block text-sm font-medium">Kata sandi baru<input name="new_password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required class="oj-input mt-1 w-full" placeholder="Minimal 12 karakter"></label><label class="block text-sm font-medium">Ulangi kata sandi<input name="confirm_password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required class="oj-input mt-1 w-full" placeholder="Ketik ulang kata sandi"></label><button class="oj-btn oj-btn-primary" type="submit">Perbarui kata sandi</button></form>`)}
        ${card("Log perubahan database",`<div class="flex items-center justify-between gap-3 mb-3"><p class="text-sm text-stone-500">Catatan otomatis perubahan data yang berhasil diproses database.</p><button id="refresh-security-log" class="oj-btn oj-btn-secondary" type="button">Muat ulang</button></div><div id="security-risk-status" class="rounded-xl bg-stone-50 border border-stone-100 p-3 text-sm mb-3">Memeriksa pola aktivitas…</div><div id="security-log-list" class="space-y-2"><p class="text-sm text-stone-500">Memuat log…</p></div><p class="text-xs text-stone-400 mt-4">Log ini mencatat perubahan database yang berhasil. Percobaan login gagal, serangan jaringan, dan request yang ditolak harus dipantau melalui Supabase Auth Logs/Logs dan proteksi hosting; halaman ini bukan sistem deteksi intrusi penuh.</p>`)}
        ${card("Sesi",`<p class="text-sm text-stone-600">Keluar dari akun ini jika menggunakan perangkat bersama atau melihat aktivitas yang mencurigakan.</p><button id="security-logout" class="oj-btn oj-btn-secondary mt-4" type="button">Keluar dari akun ini</button>`)}`;
      const renderEvents=async()=>{
        const box=$("#security-log-list"); box.innerHTML='<p class="text-sm text-stone-500">Memuat log…</p>';
        try {
          const rows=await window.ojDb.getSecurityEvents(50);
          const recentCutoff=Date.now()-5*60*1000;
          const recentCount=rows.filter(r=>new Date(r.occurred_at).getTime()>=recentCutoff).length;
          const risk=$("#security-risk-status");
          if(risk){risk.textContent=recentCount>=10?`Perlu diperiksa: ${recentCount} perubahan database tercatat dalam 5 menit terakhir. Pastikan semua aktivitas ini kamu kenali.`:`Tidak ada lonjakan perubahan database yang terdeteksi dari 50 log terakhir. Perubahan 5 menit terakhir: ${recentCount}.`;risk.className=`rounded-xl border p-3 text-sm mb-3 ${recentCount>=10?"bg-amber-50 border-amber-200 text-amber-900":"bg-stone-50 border-stone-100 text-stone-600"}`;}
          box.innerHTML=rows.length?rows.map(r=>`<div class="rounded-xl border border-stone-100 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"><div><p class="font-semibold text-sm">${esc(({data_insert:"Data ditambahkan",data_update:"Data diubah",data_delete:"Data dihapus"})[r.event_type]||r.event_type)}</p><p class="text-xs text-stone-500 mt-1">Tabel: ${esc(r.table_name)} · ${r.actor_id===currentSession?.user?.id?"Aktivitas akun ini":"Anggota ruang"}</p></div><time class="text-xs text-stone-500">${esc(dateFmt(r.occurred_at))}</time></div>`).join(""):'<p class="text-sm text-stone-500">Belum ada perubahan yang tercatat.</p>';
        } catch(err) { box.innerHTML=`<p class="text-sm text-rose-600">Log belum tersedia: ${esc(err.message)}. Jalankan database/security-hardening.sql di Supabase.</p>`; }
      };
      $("#refresh-security-log").addEventListener("click",renderEvents); renderEvents();
      $("#password-change").addEventListener("submit",async e=>{
        e.preventDefault(); const fd=new FormData(e.currentTarget), a=String(fd.get("new_password")||""), b=String(fd.get("confirm_password")||"");
        if(a.length<12){toast("Gunakan minimal 12 karakter.");return;} if(a!==b){toast("Konfirmasi kata sandi tidak sama.");return;}
        const btn=e.submitter;btn.disabled=true;btn.textContent="Memperbarui…";
        try {const {error}=await window.ojDb.client.auth.updateUser({password:a});if(error)throw error;e.currentTarget.reset();toast("Kata sandi berhasil diperbarui.");}
        catch(err){toast("Gagal mengganti kata sandi: "+err.message)}finally{btn.disabled=false;btn.textContent="Perbarui kata sandi";}
      });
      $("#security-logout").addEventListener("click",()=>window.ojDb.signOut());return;
    }
    if(config[page]) return loadTablePage(page);
    root.innerHTML=card("Belum tersedia","Halaman ini belum memiliki formulir database.");
  }
  function updateIdentity() {
    const name=currentProfile?.display_name||"Pengguna";
    if($("#side-name"))$("#side-name").textContent=name;
    if($("#side-role"))$("#side-role").textContent=currentProfile?.role==="cewek"?"Cewek":"Cowok";
    if($("#top-avatar"))$("#top-avatar").textContent=name.trim().charAt(0).toUpperCase()||"?";
  }
  async function loadPage() {
    if(!window.ojDb) { $("#page-content").innerHTML='<div class="oj-card p-6">Supabase belum aktif. Periksa config.js dan urutan script.</div>';return; }
    if(page==="overview") await overviewPage();
    else await renderSpecial();
  }
  async function start() {
    if(!$("#app")) return;
    if(!window.ojDb) {
      $("#app").innerHTML='<div class="min-h-screen flex items-center justify-center p-6"><div class="oj-card p-6 max-w-xl"><h1 class="font-semibold text-xl">Supabase belum terhubung</h1><p class="text-sm text-stone-500 mt-2">Periksa URL, anon key, koneksi internet, dan urutan script di HTML.</p></div></div>';
      return;
    }
    const auth=await window.ojDb.requireProfile();
    if(!auth) return;
    currentSession=auth.session; currentProfile=auth.profile;
    shell();updateIdentity();await loadPage();
    const def=config[page];
    if(def) {
      activeChannel=window.ojDb.subscribe(def.table,async()=>{const sync=$("#sync-state");if(sync)sync.textContent="Data diperbarui";await loadPage();setTimeout(()=>{if(sync)sync.textContent="Realtime aktif"},1500)});
    } else if(page==="overview") {
      const channels=["transactions","wishlists","wedding_tasks","events","memories"].map(table=>window.ojDb.subscribe(table,()=>loadPage()));
      activeChannel=channels;
    }
    window.addEventListener("beforeunload",()=>{if(Array.isArray(activeChannel))activeChannel.forEach(c=>window.ojDb.unsubscribe(c));else window.ojDb.unsubscribe(activeChannel)});
  }
  document.addEventListener("DOMContentLoaded",start);
})();