(function(){
      const cfg=window.OUR_JOURNEY_CONFIG||{}, form=document.getElementById("login-form"), err=document.getElementById("login-error"), btn=document.getElementById("login-submit");
      form.addEventListener("submit",async e=>{
        e.preventDefault();err.classList.add("hidden");
        if(!window.ojDb){err.textContent="Supabase belum terhubung. Periksa config.js dan koneksi internet.";err.classList.remove("hidden");return;}
        btn.disabled=true;btn.textContent="Memeriksa akun…";
        try{
          await window.ojDb.signIn(document.getElementById("email").value.trim(),document.getElementById("password").value);
          const profile=await window.ojDb.getProfile();
          location.replace(profile?.display_name&&profile?.role&&profile?.couple_id?"overview.html":"onboarding.html");
        }catch(error){err.textContent="Login gagal: "+error.message;err.classList.remove("hidden");btn.disabled=false;btn.textContent="Sign in";}
      });
      window.ojDb?.getSession().then(async session=>{
        if(session){const p=await window.ojDb.getProfile();location.replace(p?.display_name&&p?.role&&p?.couple_id?"overview.html":"onboarding.html");}
      }).catch(()=>{});
    })();
