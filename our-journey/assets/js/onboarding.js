(async function(){
  const form=document.getElementById('setup-form'), err=document.getElementById('setup-error'), modeInputs=[...document.querySelectorAll('[name="workspace_mode"]')], codeWrap=document.getElementById('couple-code-wrap');
  function updateMode(){codeWrap.classList.toggle('hidden',form.elements.workspace_mode.value!=='join');form.elements.invite_token.required=form.elements.workspace_mode.value==='join';}
  modeInputs.forEach(el=>el.addEventListener('change',updateMode));updateMode();
  try {
    if(!window.ojDb) throw new Error('Supabase belum aktif. Periksa config.js dan koneksi internet.');
    const session=await window.ojDb.getSession();
    if(!session){location.replace('index.html');return;}
    const existing=await window.ojDb.getProfile();
    if(existing?.display_name) form.elements.display_name.value=existing.display_name;
    if(existing?.role) form.elements.role.value=existing.role;
    if(existing?.couple_id) {location.replace('overview.html');return;}
  } catch(e){err.textContent=e.message;err.classList.remove('hidden');}
  form.addEventListener('submit',async e=>{
    e.preventDefault();err.classList.add('hidden');
    const btn=document.getElementById('save-setup');btn.disabled=true;btn.textContent='Menyimpan…';
    try {
      const fd=new FormData(form), mode=fd.get('workspace_mode');
      await window.ojDb.setupProfile({
        display_name:fd.get('display_name'),
        role:fd.get('role'),
        invite_token:mode==='join'?fd.get('invite_token').trim():null,
        create_couple:mode==='create'
      });
      if(mode==='create') alert('Ruang berhasil dibuat. Setelah masuk, buka Data Diri lalu pilih Buat kode undangan. Kode undangan hanya berlaku 24 jam dan dapat digunakan satu kali.');
      location.replace('overview.html');
    } catch(error) {err.textContent=error.message;err.classList.remove('hidden');}
    finally {btn.disabled=false;btn.textContent='Simpan Data Diri dan Lanjutkan';}
  });
  document.getElementById('logout-setup').addEventListener('click',()=>window.ojDb.signOut());
})();
