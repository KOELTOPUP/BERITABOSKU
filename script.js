// ===== DATA DEMO: ganti bagian ini dengan fetch() ke API berita =====
const sports = [['Sepak Bola','⚽','#1f8a4c'],['Badminton','🏸','#d97706'],['Basket','🏀','#ea580c'],['Voli','🏐','#2563eb'],['MotoGP','🏍️','#dc2626'],['Formula 1','🏎️','#b91c1c'],['Tenis','🎾','#65a30d'],['Atletik','🏃','#7c3aed'],['Tinju','🥊','#be123c'],['Renang','🏊','#0891b2'],['E-Sports','🎮','#9333ea'],['Lainnya','🏅','#64748b']];
const titles = ['Garuda FC merebut puncak klasemen','Ganda putra lolos ke final lewat tiga gim','Rimba Hawks menang di detik terakhir','Tim voli Bahari menyapu tiga set','Pembalap Raka tercepat di kualifikasi','Strategi ban mengubah hasil balapan','Petenis muda menembus semifinal','Sprinter Dina memecahkan rekor klub','Petinju Bima mempertahankan sabuk','Perenang Sari meraih dua emas','Tim Nusa juara turnamen daring','Atlet panjat tebing memulai pelatnas'];
const news = titles.map((title,i)=>({id:i,title,sport:i,date:`${13-i} Desember 2026, 09.00 WIB`,summary:'Ringkasan contoh untuk berita ini. Semua nama dan hasil bersifat fiktif.'}));
const matches = [['Liga Demo','Garuda FC vs Samudra','13 Des, 19.30','Selesai','2 - 1'],['Terbuka Demo','Raya/Adit vs Jo/Kim','14 Des, 15.00','Akan datang','-'],['Basket Demo','Hawks vs Sharks','15 Des, 18.00','Akan datang','-']];

const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const slug = s => s.toLowerCase().replace(/ /g,'-');
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store = { get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}, set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}} };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let saved = store.get('saved') || [], limit = 6, category = '', onlySaved = false;
const thumb = n => 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250"><rect width="400" height="250" fill="${sports[n.sport][2]}"/><text x="200" y="155" font-size="90" text-anchor="middle">${sports[n.sport][1]}</text></svg>`);

// ===== Render =====
function render(){
  const q = $('#search').value.toLowerCase();
  const list = news.filter(n => (!category || slug(sports[n.sport][0])===category) && (!onlySaved || saved.includes(n.id)) && n.title.toLowerCase().includes(q));
  $('#grid').innerHTML = list.slice(0,limit).map(n=>`<article class="card" style="--c:${sports[n.sport][2]}"><img loading="lazy" width="400" height="250" alt="Ilustrasi ${sports[n.sport][0]}" src="${thumb(n)}"><p class="meta">${sports[n.sport][0]}, ${n.date}</p><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p><div class="actions"><button class="btn" data-read="${n.id}">Baca</button><button class="glass" data-save="${n.id}" aria-pressed="${saved.includes(n.id)}" aria-label="Simpan berita">${saved.includes(n.id)?'★':'☆'}</button><button class="glass" data-share="${n.id}" aria-label="Bagikan berita">↗</button></div></article>`).join('') || '<p>Belum ada berita yang cocok. Ubah pencarian atau pilih cabang lain.</p>';
  $('#more').hidden = list.length <= limit;
  window.ScrollTrigger?.refresh();
}
function route(){
  const h = location.hash;
  if (h && !h.startsWith('#/')) return;
  category = h.slice(2); onlySaved = category==='tersimpan'; if (onlySaved) category='';
  const s = sports.find(x=>slug(x[0])===category);
  $('#heading').textContent = onlySaved ? 'Berita tersimpan' : s ? `Berita ${s[0]}` : 'Berita terbaru';
  $('.hero').hidden = !!(s || onlySaved);
  $$('.cats a').forEach(a => a.getAttribute('href')===(h||'#/') ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  limit = 6; render();
}
const modal = html => { $('#modalBody').innerHTML = html; $('#modal').showModal(); };

$('#kategori').innerHTML = '<a href="#/" style="--c:#0f1b3d">Semua</a><a href="#/tersimpan" style="--c:#c8102e">★ Tersimpan</a>' + sports.map(s=>`<a href="#/${slug(s[0])}" style="--c:${s[2]}">${s[1]} ${s[0]}</a>`).join('');
$('#popular').innerHTML = news.slice(0,5).map(n=>`<li><button data-read="${n.id}">${n.title}</button><div class="meta">${sports[n.sport][0]}, ${n.date}</div></li>`).join('');
$('#matches').innerHTML = matches.map(m=>`<article class="card"><p class="meta">${m[0]}, ${m[2]} WIB</p><h3>${m[1]}</h3><p>${m[3]}: <strong>${m[4]}</strong></p></article>`).join('');
$('#ticker').textContent = 'DEMO: ' + titles.slice(0,4).join('  |  ');

// ===== Interaksi =====
const info = {about:'SkorNavy adalah portal demo berita olahraga.',contact:'Alamat kontak belum diisi.',privacy:'Situs demo ini hanya menyimpan bookmark dan pilihan tema di browser Anda.'};
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-read],[data-save],[data-share],[data-info]'); if (!t) return;
  const d = t.dataset;
  if (d.info) return modal(`<p>${info[d.info]}</p>`);
  const n = news[d.read ?? d.save ?? d.share];
  if (d.read) modal(`<h2>${esc(n.title)}</h2><p class="meta">${n.date} (demo)</p><p>${esc(n.summary)}</p>`);
  if (d.save) { saved = saved.includes(n.id) ? saved.filter(i=>i!==n.id) : [...saved,n.id]; store.set('saved',saved); render(); }
  if (d.share) {
    const data = {title:n.title, url:location.href};
    try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(`${n.title} ${location.href}`); modal('<p>Judul dan tautan sudah disalin.</p>'); } } catch {}
  }
});
$('#search').oninput = () => { limit = 6; render(); };
$('#searchBtn').onclick = () => { const s=$('#search'); s.hidden=!s.hidden; if(!s.hidden) s.focus(); else { s.value=''; render(); } };
$('#more').onclick = () => { limit += 3; render(); };
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
const setTheme = t => { document.documentElement.dataset.theme=t; store.set('theme',t); };
setTheme(store.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
$('#theme').onclick = () => setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
addEventListener('hashchange', route); route();

// ===== Lenis + GSAP (aman jika CDN gagal) =====
let lenis;
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  if (!reduce) {
    if (window.Lenis) { lenis = new Lenis(); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0); }
    gsap.from('.hero-text > *', {y:24, opacity:0, stagger:.12, duration:.7});
    gsap.from('.hero-img', {clipPath:'inset(0 100% 0 0)', duration:1});
    gsap.to('#heroImg', {yPercent:8, scale:1.15, ease:'none', scrollTrigger:{trigger:'.hero', start:'top top', end:'bottom top', scrub:true}});
    gsap.utils.toArray('h2, #grid, #matches').forEach(el => gsap.from(el, {y:30, opacity:0, duration:.6, scrollTrigger:{trigger:el, start:'top 90%', once:true}}));
  }
}
// Anchor navigasi (selain rute #/kategori)
const scrollTo_ = el => lenis ? lenis.scrollTo(el,{offset:-80}) : el==0 ? scrollTo(0,0) : el.scrollIntoView();
$$('a[href^="#"]:not([href^="#/"])').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded','false');
  scrollTo_($(a.getAttribute('href')));
}));
$('#top').onclick = () => scrollTo_(0);

// ===== Motion: hanya tombol kecil (GSAP tidak menyentuh tombol ini) =====
if (window.Motion && !reduce) {
  const scale = v => e => { const b=e.target.closest?.('.glass'); if(b) Motion.animate(b,{scale:v},{type:'spring',stiffness:400,damping:20}); };
  document.addEventListener('pointerover', scale(1.08));
  document.addEventListener('pointerout', scale(1));
  document.addEventListener('pointerdown', scale(.92));
  document.addEventListener('pointerup', scale(1));
}
