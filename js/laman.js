/* Md Wealth Resource: kandungan dan borang */
const WA = '601128245301';
const OTHER = '__lain';

/* JENIS KERETA: [nama, nama fail dalam img/kereta, keterangan ringkas]
 * Kereta pertama setiap jenis dipaparkan besar. bg/word/tone: warna bilik pameran. */
const JENIS = [
  {k:'sedan', n:'Sedan', bg:'#174f86', word:'#2f6ea9', tone:'dark', cars:[
    ['Honda City','city','5 orang'],['Toyota Vios','vios','5 orang'],['Perodua Bezza','bezza','5 orang'],['Proton Saga','saga','5 orang'],['Proton Persona','persona','5 orang']]},
  {k:'hatchback', n:'Hatchback', bg:'#e0bf73', word:'#ecd59d', tone:'light', cars:[
    ['Perodua Myvi','myvi','5 orang'],['Perodua Axia','axia','5 orang'],['Proton Iriz','iriz','5 orang'],['Toyota Yaris','yaris','5 orang'],['Honda Jazz','jazz','5 orang']]},
  {k:'suv', n:'SUV', bg:'#a9c8ea', word:'#c8dcf2', tone:'light', cars:[
    ['Proton X50','x50','5 orang'],['Perodua Ativa','ativa','5 orang'],['Proton X70','x70','5 orang'],['Honda HR-V','hrv','5 orang'],['Toyota Corolla Cross','cross','5 orang']]},
  {k:'mpv', n:'MPV', bg:'#062654', word:'#17407a', tone:'dark', cars:[
    ['Toyota Alphard','alphard','7 orang'],['Perodua Alza','alza','7 orang'],['Toyota Innova','innova','8 orang'],['Toyota Vellfire','vellfire','7 orang'],['Kia Carnival','carnival','11 orang']]},
  {k:'pickup', n:'4x4', bg:'#d5dde6', word:'#eaeff4', tone:'light', cars:[
    ['Toyota Hilux','hilux','5 orang'],['Ford Ranger','ranger','5 orang'],['Isuzu D-Max','dmax','5 orang'],['Mitsubishi Triton','triton','5 orang'],['Nissan Navara','navara','5 orang']]},
  {k:'van', n:'Van', bg:'#2265A2', word:'#3f82bf', tone:'dark', cars:[
    ['Toyota Hiace','hiace','Van penumpang'],['Nissan Urvan','urvan','Van penumpang'],['Hyundai Staria','staria','Van keluarga'],['Hyundai Starex','starex','Van keluarga'],['Ford Transit','transit','Van penumpang']]},
  {k:'bas', n:'Bas', bg:'#C09C53', word:'#d4b678', tone:'light', cars:[
    ['Scania','scania','Bas persiaran'],['Volvo','volvo','Bas persiaran'],['Mercedes-Benz Tourismo','tourismo','Bas persiaran'],['Toyota Coaster','coaster','Bas mini'],['Mitsubishi Rosa','rosa','Bas mini']]},
];

const $ = id => document.getElementById(id);
const byKey = k => JENIS.find(j => j.k === k);
const src = f => `img/kereta/${f}.webp`;
const anyOf = j => `${j.n} (mana-mana model)`;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const arrow = '<svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg>';
const lower = j => /^(SUV|MPV|4x4)$/.test(j.n) ? j.n : j.n.toLowerCase();

/* ---- Bilik pameran ---- */
const show = $('show'), word = $('word').firstElementChild, carImg = $('car').firstElementChild, pauseBtn = $('pause');
let at = 0, turn = 0, timer = 0, playing = !still.matches;
$('pick').innerHTML = JENIS.map((j, i) => `<button type="button" data-i="${i}">${j.n}</button>`).join('');
function fitWord(){ // perkataan memenuhi lebar atau tinggi, yang mana kecil dahulu
  word.style.fontSize = '100px';
  const box = {width: $('word').clientWidth, height: $('word').clientHeight}, w = word.offsetWidth;
  const size = Math.min(box.width/w*100, box.height/.74);
  word.style.fontSize = size + 'px';
  $('word').style.transform = `scaleY(${Math.min(1.55, Math.max(1, box.height*.95/(size*.74)))})`; // tinggikan huruf pada skrin sempit
}
function paint(i){
  const j = JENIS[i]; at = i;
  show.dataset.tone = j.tone;
  ['bg','word'].forEach(p => show.style.setProperty('--'+p, j[p]));
  show.style.setProperty('--fg', j.tone === 'dark' ? '#fff' : '#062654');
  show.style.setProperty('--sw', j.tone === 'dark' ? '#e0bf73' : /hatchback|bas/.test(j.k) ? '#062654' : '#80590f'); // aksen logo
  document.querySelector('meta[name=theme-color]').content = j.bg;
  $('heroBook').textContent = `Tempah ${lower(j)}`;
  const list = $('pick');
  [...list.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  const b = list.children[i];
  list.scrollTo({left: b.offsetLeft - list.offsetLeft - (list.clientWidth - b.offsetWidth)/2, behavior: still.matches ? 'auto' : 'smooth'});
}
function go(i){
  if(i === at) return;
  const id = ++turn, j = JENIS[i], next = new Image();
  next.src = src(j.cars[0][1]);
  paint(i);
  show.classList.add('out');
  Promise.all([next.decode().catch(() => {}), new Promise(r => setTimeout(r, still.matches ? 0 : 270))]).then(() => {
    if(id !== turn) return;
    word.textContent = j.n.toUpperCase(); carImg.src = next.src; fitWord();
    show.classList.remove('out'); show.classList.add('in');
    void show.offsetWidth;
    show.classList.remove('in');
  });
}
function setPlaying(on){
  playing = on; clearInterval(timer);
  if(on) timer = setInterval(() => { if(!document.hidden && scrollY < innerHeight*.6) go((at+1) % JENIS.length); }, 4800);
  pauseBtn.setAttribute('aria-pressed', !on);
  pauseBtn.setAttribute('aria-label', on ? 'Jeda paparan automatik' : 'Main paparan automatik');
  pauseBtn.querySelector('use').setAttribute('href', on ? '#i-pause' : '#i-play');
}
$('pick').addEventListener('click', e => { const b = e.target.closest('button'); if(b){ setPlaying(false); go(+b.dataset.i); openTab(JENIS[+b.dataset.i].k); } });
pauseBtn.addEventListener('click', () => setPlaying(!playing));
$('heroBook').addEventListener('click', () => { setPlaying(false); setCar(anyOf(JENIS[at])); });
/* ---- Intro ----
   Jalan emas dilukis, logo terbentuk, kemudian logo terbang ke pengepala sambil kereta masuk menolak tirai hitam. */
function intro(){
  const root = document.documentElement, box = $('intro'), logo = box.querySelector('.intro-logo'), theme = document.querySelector('meta[name=theme-color]');
  const skipOn = ['pointerdown','keydown','wheel'];
  let wait = 0, closing = false;
  theme.content = '#000';
  show.classList.add('in'); // kereta menunggu di luar skrin
  const done = () => { root.classList.remove('intro-on'); root.style.background = ''; box.remove(); setPlaying(playing); };
  const close = () => {
    if(closing) return; closing = true;
    clearTimeout(wait); skipOn.forEach(t => removeEventListener(t, close));
    const now = getComputedStyle(logo).transform, opt = {duration: 850, easing: 'cubic-bezier(.7,0,.16,1)', fill: 'both'};
    box.classList.add('tutup'); box.classList.remove('main');
    logo.querySelectorAll('use').forEach(u => { u.style.clipPath = 'none'; u.style.opacity = 1; });
    logo.style.transform = 'none'; logo.style.transformOrigin = '0 0';
    const a = logo.getBoundingClientRect(), b = show.querySelector('.brand .logo').getBoundingClientRect();
    const from = now === 'none' ? 'none' : `translate(${a.width*.5}px,${a.height*.34}px) ${now} translate(${-a.width*.5}px,${-a.height*.34}px)`;
    logo.animate([{transform: from}, {transform: `translate(${b.left-a.left}px,${b.top-a.top}px) scale(${b.width/a.width})`}], opt);
    const gone = [{transform: 'skewX(-22deg)'}, {transform: 'translateX(-110%) skewX(-22deg)'}];
    box.querySelector('.intro-black').animate(gone, opt);
    box.querySelector('.intro-gold').animate(gone, {...opt, delay: 40}).onfinish = done;
    theme.content = JENIS[at].bg;
    setTimeout(() => { void show.offsetWidth; show.classList.remove('in'); }, 330);
  };
  skipOn.forEach(t => addEventListener(t, close, {passive: true}));
  const img = new Image(); img.src = 'img/brand/logo.svg';
  Promise.race([Promise.all([img.decode(), document.fonts.ready]).catch(() => {}), new Promise(r => setTimeout(r, 1200))]).then(() => {
    if(closing) return;
    box.classList.add('main'); wait = setTimeout(close, 2350);
  });
}
paint(0); fitWord();
if(document.documentElement.classList.contains('intro-on')) intro(); else setPlaying(playing);
document.fonts.ready.then(fitWord);
addEventListener('resize', fitWord);

/* ---- Senarai kereta ---- */
const tabs = $('tabs'), cars = $('cars');
tabs.innerHTML = JENIS.map(j => `<button type="button" role="tab" id="tab-${j.k}" data-k="${j.k}" aria-controls="cars">${j.n}</button>`).join('');
function openTab(k){
  const j = byKey(k);
  [...tabs.children].forEach(b => { const on = b.dataset.k === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  const t = $('tab-'+k); tabs.scrollTo({left: t.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - t.offsetWidth)/2, behavior: still.matches ? 'auto' : 'smooth'});
  cars.setAttribute('aria-labelledby', 'tab-'+k);
  cars.innerHTML = j.cars.map(([n, f, s], i) => `<button type="button" class="card${i ? '' : ' big'}" data-car="${n}" style="--n:${i};--bg:${j.bg};--fg:${j.tone === 'dark' ? '#fff' : '#062654'}">
    <b>${n}</b><small>${s}</small><span class="im"><img src="${src(f)}" alt="" loading="lazy"></span><span class="go">Tempah${arrow}</span></button>`).join('');
}
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if(b) openTab(b.dataset.k); });
tabs.addEventListener('keydown', e => {
  const d = {ArrowRight:1, ArrowLeft:-1}[e.key]; if(!d) return;
  const n = (JENIS.findIndex(j => j.k === e.target.dataset.k) + d + JENIS.length) % JENIS.length;
  openTab(JENIS[n].k); tabs.children[n].focus();
});
const toForm = v => { setCar(v); $('tempah').scrollIntoView(); (v === OTHER ? $('otherCar') : sel).focus({preventScroll:true}); };
cars.addEventListener('click', e => { const b = e.target.closest('[data-car]'); if(b) toForm(b.dataset.car); });
$('askOther').addEventListener('click', () => toForm(OTHER));
openTab('sedan');

/* ---- Borang ---- */
const sel = $('selCar'), mula = $('mula'), pulang = $('pulang'), plan = $('selPlan'), hint = $('planHint');
sel.insertAdjacentHTML('beforeend', JENIS.map(j => `<optgroup label="${j.n}"><option>${anyOf(j)}</option>${j.cars.map(c => `<option>${c[0]}</option>`).join('')}</optgroup>`).join('') + `<optgroup label="Lain-lain"><option value="${OTHER}">Model lain</option></optgroup>`);
function setCar(v){ sel.value = v; $('otherBox').hidden = v !== OTHER; if(v) setErr(sel, ''); preview(); }
sel.addEventListener('change', () => setCar(sel.value));

const pad = n => String(n).padStart(2,'0');
const localStr = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const nowMin = () => { const d = new Date(); d.setSeconds(0,0); return d; };
const planFor = days => days >= 30 ? 'Bulanan' : days >= 7 ? 'Mingguan' : 'Harian';
// Setiap 24 jam = sehari; lebihan jam dibundarkan kepada sehari lagi
function span(a, b){
  const mins = Math.round((b-a)/60000), full = Math.floor(mins/1440), rem = mins%1440, h = Math.floor(rem/60), m = rem%60;
  return {days: full+(rem?1:0), exact: rem ? [full&&`${full} hari`, h&&`${h} jam`, m&&`${m} minit`].filter(Boolean).join(' ') : ''};
}
function setErr(el, msg){ $(el.id+'Err').textContent = msg; el.setAttribute('aria-invalid', msg ? 'true' : 'false'); }

let dur = null, suggested = '';
function checkDates(strict){
  mula.min = localStr(nowMin()); pulang.min = mula.value || mula.min;
  const a = mula.value && new Date(mula.value), b = pulang.value && new Date(pulang.value);
  const ea = !a ? (strict ? 'Pilih tarikh dan masa ambil.' : '') : a < nowMin() ? 'Tarikh ambil sudah lepas. Pilih tarikh akan datang.' : '';
  const eb = !b ? (strict ? 'Pilih tarikh dan masa pulang.' : '') : a && b <= a ? 'Tarikh pulang mesti selepas tarikh ambil.' : '';
  setErr(mula, ea); setErr(pulang, eb);
  return !!(a && b && !ea && !eb);
}
function updateDuration(){
  if(!checkDates(false)){ dur = null; hint.textContent = 'Dipilih secara automatik selepas anda isi tarikh.'; return; }
  dur = span(new Date(mula.value), new Date(pulang.value));
  const p = planFor(dur.days);
  if(p !== suggested){ plan.value = p; suggested = p; } // cadang semula hanya bila cadangan berubah
  hint.textContent = `Tempoh sewa ${dur.days} hari${dur.exact ? ` (${dur.exact}, dibundarkan)` : ''}. ` + (plan.value === p ? `Pakej ${p} paling sesuai.` : `Anda pilih ${plan.value}; admin akan sahkan pakej.`);
}
[mula, pulang].forEach(i => i.addEventListener('change', updateDuration));
plan.addEventListener('change', () => { if(dur) updateDuration(); });
mula.min = localStr(nowMin());

const WAJIB = [['selCar','Pilih kenderaan.'],['otherCar','Tulis model yang anda cari.'],['lokasi','Isi lokasi hantar atau ambil.'],['destinasi','Isi destinasi anda.'],['nama','Isi nama anda.']];
const need = id => id !== 'otherCar' || sel.value === OTHER;
WAJIB.forEach(([id]) => $(id).addEventListener('input', e => { if(e.target.value.trim()) setErr(e.target, ''); }));

const HARI = ['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'], BULAN = ['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'];
const fmt = v => { const t = new Date(v), h = t.getHours(); return `${HARI[t.getDay()]}, ${t.getDate()} ${BULAN[t.getMonth()]} ${t.getFullYear()} \u00B7 ${h%12||12}:${pad(t.getMinutes())} ${h<12?'PG':'PTG'}`; };

/* Pratonton mesej, dikemas kini semasa borang diisi */
function preview(){
  const v = id => $(id).value.trim();
  const rows = [['Nama', v('nama')], ['Kenderaan', sel.value === OTHER ? v('otherCar') : sel.value], ['Ambil', mula.value && fmt(mula.value)], ['Pulang', pulang.value && fmt(pulang.value)], ['Pakej', dur ? `${plan.value}, ${dur.days} hari` : plan.value], ['Lokasi', v('lokasi')], ['Destinasi', v('destinasi')]];
  const dl = document.createElement('dl');
  rows.forEach(([k, t]) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = t || 'belum diisi'; b.className = t ? '' : 'no'; dl.append(a, b); });
  $('bubble').replaceChildren(dl);
  const j = JENIS.find(j => anyOf(j) === sel.value || j.cars.some(c => c[0] === sel.value)) || JENIS[0];
  const c = j.cars.find(c => c[0] === sel.value) || j.cars[0];
  if($('chatCar').dataset.f !== c[1]){ $('chatCar').dataset.f = c[1]; $('chatCar').innerHTML = `<img src="${src(c[1])}" alt="" loading="lazy">`; }
}
['input','change'].forEach(ev => $('form').addEventListener(ev, preview));
preview();

/* ---- Pembaris tempoh ---- */
const range = $('range'), DESC = {Harian:'Urusan kerja, majlis, atau kereta sendiri masuk bengkel.', Mingguan:'Balik kampung, cuti keluarga atau tugasan luar. Lebih jimat daripada sewa harian.', Bulanan:'Kegunaan setiap hari tanpa komitmen pinjaman. Pilihan paling jimat.'};
function term(){
  const d = +range.value, p = planFor(d);
  $('days').firstElementChild.textContent = d; $('tPlan').textContent = `Pakej ${p}`; $('tDesc').textContent = DESC[p]; $('tBook').textContent = `Tempah ${d} hari`;
  range.style.setProperty('--p', (d-1)/44*100 + '%'); range.setAttribute('aria-valuetext', `${d} hari, pakej ${p}`);
}
range.addEventListener('input', term); term();
$('tBook').addEventListener('click', () => { // isi tarikh pulang ikut bilangan hari; ambil esok 10 pagi jika kosong
  const a = mula.value ? new Date(mula.value) : new Date();
  if(!mula.value){ a.setDate(a.getDate()+1); a.setHours(10,0,0,0); mula.value = localStr(a); }
  a.setDate(a.getDate() + +range.value); pulang.value = localStr(a);
  updateDuration(); preview();
});

$('form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  checkDates(true);
  WAJIB.forEach(([id, msg]) => setErr($(id), need(id) && !$(id).value.trim() ? msg : ''));
  const bad = f.querySelector('[aria-invalid=true]');
  if(bad){ bad.focus(); return; }
  updateDuration();
  const d = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]));
  const LINE = '\u2501'.repeat(14);
  const msg = [
    '*TEMPAHAN KERETA*', 'Md Wealth Resource', LINE, '',
    '\u{1F464} *Pelanggan*', `Nama: ${d.nama}`, '',
    '\u{1F697} *Kenderaan*', `Model: ${d.kereta === OTHER ? `${d.lain} _(tiada dalam senarai)_` : d.kereta}`, `Pakej: ${d.pakej}`, '',
    '\u{1F4C5} *Tarikh Sewa*', `Ambil: ${fmt(d.mula)}`, `Pulang: ${fmt(d.pulang)}`, `Tempoh: ${dur.days} hari${dur.exact ? ` _(${dur.exact})_` : ''}`, '',
    '\u{1F4CD} *Lokasi*', `Hantar/Ambil: ${d.lokasi}`, `Destinasi: ${d.destinasi}`,
    ...(d.nota ? ['', '\u{1F4DD} *Catatan*', d.nota] : []), '', LINE,
    'Mohon sahkan ketersediaan kenderaan dan harga. Terima kasih.'
  ].join('\n');
  window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank');
});

$('yr').textContent = new Date().getFullYear();
