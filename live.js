// Isi kontak admin: nomor WA format 628xxx (tanpa +), username Telegram tanpa @
const ADMIN = { wa: '', tg: '' };

// ===== DATA DEMO. Untuk realtime, ganti getData() dengan fetch ke server/Worker Anda
// (API key disimpan di server, jangan di file ini). =====
async function getData() {
  const names = ['Arya','Bagas','Candra','Dimas','Eko','Fajar','Gilang','Hendra','Irfan','Joko','Kevin'];
  const team = (name, mark, formation, form) => ({ name, formation, form, players: names.map((n,i) => [i+1, `${n} ${mark}.`]) });
  const teams = [
    team('Garuda FC','G','4-3-3',['M','M','S','M','M']),
    team('Samudra United','S','4-4-2',['M','K','M','S','K']),
    team('Rimba City','R','3-5-2',['S','K','M','M','S']),
    team('Toba Rovers','T','4-2-3-1',['K','M','M','S','M'])
  ];
  return {
    teams,
    matches: [
      { home:0, away:1, score:'2 - 1', status:"Babak kedua, 67' (demo)", cards:[["23'",'🟨','Eko S.'],["58'",'🟥','Dimas S.']], injuries:[['Luki G.','Hamstring'],['Made S.','Pergelangan kaki']] },
      { home:2, away:3, score:'0 - 0', status:"Babak pertama, 23' (demo)", cards:[["17'",'🟨','Gilang T.']], injuries:[['Nanda R.','Lutut']] },
      { home:3, away:0, score:'19.30', status:'Belum dimulai, perkiraan formasi', cards:[], injuries:[['Oki T.','Bahu']] }
    ],
    // tim, main, menang, seri, kalah, gol, kebobolan
    table: [[0,12,9,2,1,27,11],[3,12,7,3,2,21,12],[1,12,6,2,4,18,15],[2,12,4,3,5,14,16]]
  };
}

const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let data, current = 0, tab = 'formasi', lenis;

const lines = t => {
  let i = 1;
  return [1, ...t.formation.split('-').map(Number)].map((n, row) => {
    const list = row ? t.players.slice(i, i += n) : t.players.slice(0, 1);
    return `<div class="row">${list.map(p => `<div class="player"><b>${p[0]}</b>${p[1]}</div>`).join('')}</div>`;
  }).join('');
};
const views = {
  formasi: (m,h,a) => `<p>${h.name} (${h.formation})</p><div class="pitch"><div class="half">${lines(h)}</div><div class="half">${lines(a)}</div></div><p>${a.name} (${a.formation})</p>`,
  kartu: m => `<ul class="box">${m.cards.map(c => `<li>${c[0]} ${c[1]} ${c[1]==='🟥'?'Kartu merah':'Kartu kuning'}, ${c[2]}</li>`).join('') || '<li>Belum ada kartu.</li>'}</ul>`,
  cedera: m => `<ul class="box">${m.injuries.map(x => `<li>${x[0]}: ${x[1]}</li>`).join('')}</ul>`,
  klasemen: m => `<div class="box"><table><tr><th>#</th><th>Tim</th><th>Main</th><th>M</th><th>S</th><th>K</th><th>SG</th><th>Poin</th></tr>${data.table.map((r,i) => `<tr class="${r[0]===m.home||r[0]===m.away?'on':''}"><td>${i+1}</td><td>${data.teams[r[0]].name}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td>${r[5]-r[6]}</td><td>${r[2]*3+r[3]}</td></tr>`).join('')}</table></div>`,
  performa: (m,h,a) => `<div class="box form">${[h,a].map(t => `<p>${t.name}</p><p>${t.form.map(f => `<i class="${f}">${f}</i>`).join('')}</p>`).join('')}<small>5 laga terakhir, kiri terlama. M menang, S seri, K kalah.</small></div>`
};

function splitTitles() {
  document.querySelectorAll('.split:not([data-done])').forEach(el => {
    el.dataset.done = 1;
    el.innerHTML = el.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
    // once + onEnter: animasi hanya saat scroll ke bawah
    if (window.ScrollTrigger && !reduce) gsap.from(el.children, { y:24, opacity:0, stagger:.09, duration:.5, scrollTrigger:{ trigger:el, start:'top 92%', once:true } });
  });
}
function show() {
  const m = data.matches[current], h = data.teams[m.home], a = data.teams[m.away];
  $('#detail').innerHTML = `<button class="glass back">← Semua pertandingan</button><h2 class="split">${h.name} vs ${a.name}</h2><div class="box" style="text-align:center"><div class="score">${m.score}</div>${m.status}</div><div class="tabs" role="tablist">${Object.keys(views).map(k => `<button class="glass" role="tab" data-tab="${k}" aria-selected="${k===tab}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>${views[tab](m,h,a)}`;
  document.querySelectorAll('.card').forEach((c,i) => i===current ? c.setAttribute('aria-current','true') : c.removeAttribute('aria-current'));
  splitTitles();
  window.ScrollTrigger?.refresh();
}
document.addEventListener('click', e => {
  const t = e.target.closest('button, .card'); if (!t) return;
  if (t.dataset.contact) {
    const k = t.dataset.contact;
    if (!ADMIN[k]) { $('#toast').textContent = 'Kontak admin belum diisi.'; setTimeout(() => $('#toast').textContent = '', 2500); return; }
    open((k==='wa' ? 'https://wa.me/' : 'https://t.me/') + ADMIN[k], '_blank', 'noopener');
  }
  if (t.dataset.match) { current = +t.dataset.match; tab = 'formasi'; document.body.classList.add('open'); show(); lenis ? lenis.scrollTo(0,{immediate:true}) : scrollTo(0,0); }
  if (t.dataset.tab) { tab = t.dataset.tab; show(); }
  if (t.classList.contains('back')) { document.body.classList.remove('open'); window.ScrollTrigger?.refresh(); }
});

async function start() {
  try { data = await getData(); }
  catch { $('#matches').innerHTML = '<p>Data gagal dimuat. Muat ulang halaman.</p>'; $('#detail').innerHTML = ''; return; }
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ autoRaf: !window.gsap });
    if (window.gsap) { gsap.ticker.add(t => lenis.raf(t*1000)); if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update); }
  }
  $('#matches').innerHTML = data.matches.map((m,i) => `<button class="card glass" style="width:100%;border-radius:14px" data-match="${i}"><small>${m.status}</small><span>${data.teams[m.home].name}</span><strong class="score">${m.score}</strong><span>${data.teams[m.away].name}</span></button>`).join('');
  show();
  // Motion: animasi masuk dan hover kartu
  if (window.Motion && !reduce) document.querySelectorAll('.card').forEach((c,i) => {
    Motion.animate(c, { opacity:[0,1], y:[20,0] }, { delay:i*.08, duration:.4 });
    c.onpointerenter = () => Motion.animate(c, { scale:1.02 }, { type:'spring', stiffness:350 });
    c.onpointerleave = () => Motion.animate(c, { scale:1 });
  });
}
start();
