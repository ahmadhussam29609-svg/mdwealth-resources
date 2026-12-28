/* Md Wealth Resource: kandungan dan borang */
const WA = '601128245301';
const OTHER = '__lain';

/* JENIS KENDERAAN
 * Tambah atau ubah model dalam "model". rm: harga sehari, atau null jika "tanya admin".
 * s: saiz gambar dalam hero (1 = penuh). */
const JENIS = [
  {k:'sedan', n:'Sedan', seat:'5 orang', s:.86, bg:'#c9dcf1', d:'Selesa dan jimat minyak, dengan but luas untuk beg perjalanan.',
    model:[{n:'Perodua Bezza 1.3X (A)', seat:5, fuel:'Petrol', rm:140}]},
  {k:'hatchback', n:'Hatchback', seat:'5 orang', s:.84, bg:'#e9eff6', d:'Kompak, mudah diparkir dan sesuai untuk bandar.',
    model:[{n:'Perodua Axia 1.0 (A)', seat:5, fuel:'Petrol', rm:140}]},
  {k:'suv', n:'SUV', seat:'5 hingga 7 orang', s:.9, bg:'#ead9b2', d:'Kedudukan tinggi dan ruang lega untuk perjalanan jauh.', model:[]},
  {k:'mpv', n:'MPV', seat:'7 hingga 11 orang', s:.96, bg:'#062654', fg:'#fff', wide:1, d:'Satu keluarga dalam satu kenderaan, termasuk pilihan mewah untuk tetamu.',
    model:[{n:'Perodua Alza', seat:7, fuel:'Petrol', rm:null},{n:'Toyota Innova 2.0G', seat:8, fuel:'Petrol', rm:250},
           {n:'Kia Carnival', seat:11, fuel:'Diesel', rm:380},{n:'Toyota Alphard', seat:7, fuel:'Petrol', rm:null}]},
  {k:'pickup', n:'4x4', seat:'5 orang', s:.95, bg:'#c9dcf1', d:'Lasak untuk tapak kerja, muatan dan jalan luar bandar.',
    model:[{n:'Isuzu D-Max', seat:5, fuel:'Diesel', rm:350}]},
  {k:'van', n:'Van', seat:'Untuk kumpulan', s:.96, bg:'#2265A2', fg:'#fff', wide:1, d1:1, d:'Bawa kumpulan dan barang bersama dalam satu perjalanan.', model:[]},
  {k:'bas', n:'Bas', seat:'Untuk rombongan besar', s:1, bg:'#a9c8ea', wide:1, d:'Rombongan sekolah, syarikat, majlis atau lawatan.', model:[]},
];

const $ = id => document.getElementById(id);
const byKey = k => JENIS.find(j => j.k === k);
const anyOf = j => `${j.n} (mana-mana model)`;
const RATIO = {sedan:580,hatchback:589,suv:638,mpv:622,pickup:620,van:690,bas:635};
const still = matchMedia('(prefers-reduced-motion: reduce)');
function priceOf(j){
  const p = j.model.map(m => m.rm).filter(Boolean);
  return p.length ? `Dari RM${Math.min(...p)} sehari` : 'Tanya harga';
}
const arrow = '<svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg>';

/* ---- Hero: pilih jenis, kenderaan bertukar ---- */
const stage = $('stage'), stageImg = $('stageImg');
let current = 'mpv', swap = 0;
$('rail').innerHTML = JENIS.map(j => `<button type="button" data-k="${j.k}" aria-pressed="${j.k===current}"><img src="img/jenis/${j.k}-s.webp" alt="" width="560" height="${Math.round(RATIO[j.k]*560/1200)}">${j.n}</button>`).join('');
function info(j){
  $('infoName').textContent = j.n; $('infoSeat').textContent = j.seat; $('infoPrice').textContent = priceOf(j);
  $('heroBook').textContent = `Tempah ${j.n}`; $('heroBook').dataset.car = anyOf(j);
}
function show(k){
  if(k === current) return;
  current = k;
  const j = byKey(k), id = ++swap;
  document.querySelectorAll('#rail button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  info(j);
  const next = new Image(); next.src = `img/jenis/${k}.webp`;
  const wait = still.matches ? 0 : 170;
  stage.classList.add('out');
  Promise.all([next.decode().catch(() => {}), new Promise(r => setTimeout(r, wait))]).then(() => {
    if(id !== swap) return; // pilihan lebih baharu sudah dibuat
    stageImg.src = next.src; stageImg.alt = j.n; stageImg.height = RATIO[k];
    stage.style.setProperty('--s', j.s);
    stage.classList.remove('out'); stage.classList.add('in');
    void stage.offsetWidth;
    stage.classList.remove('in');
  });
}
$('rail').addEventListener('click', e => { const b = e.target.closest('button'); if(b) show(b.dataset.k); });
info(byKey(current));
const rail = $('rail'), on = rail.querySelector('[aria-pressed=true]');
rail.scrollLeft = on.offsetLeft - (rail.clientWidth - on.offsetWidth)/2;

/* ---- Jubin jenis kenderaan ---- */
$('tiles').innerHTML = JENIS.map(j => `<button type="button" class="tile${j.wide?' wide':''}${j.d1?' m1':''}" data-open="${j.k}" style="--bg:${j.bg};--fg:${j.fg||'#062654'}">
  <span><span class="nm">${j.n}</span><span class="se">${j.seat}</span></span>
  <img src="img/jenis/${j.k}${j.wide?'':'-s'}.webp" alt="" width="1200" height="${RATIO[j.k]}" loading="lazy">
  <span class="pr">${priceOf(j)}${arrow}</span></button>`).join('');

const sheet = $('sheet');
function openSheet(k){
  const j = byKey(k);
  $('sheetBody').innerHTML = `<div class="pic" style="--bg:${j.bg}"><img src="img/jenis/${k}.webp" alt="" width="1200" height="${RATIO[k]}"></div>
    <div class="sb"><h3 id="sheetTitle">${j.n}</h3><p>${j.d}</p>
    ${j.model.length ? `<ul class="models">${j.model.map(m => `<li><button type="button" data-car="${m.n}"><b>${m.n}</b><small>${m.seat} orang, ${m.fuel.toLowerCase()}</small><em>${m.rm?`RM${m.rm} sehari`:'Tanya harga'}</em></button></li>`).join('')}</ul>
      <p class="hint">Tekan model untuk tempah. Model lain boleh diminta melalui borang.</p>`
      : `<p>Beritahu tarikh dan bilangan penumpang. Admin akan cadangkan model yang ada serta harganya.</p>`}
    <button type="button" class="btn btn-navy btn-block" data-car="${anyOf(j)}">Tempah ${j.n}</button></div>`;
  sheet.showModal(); sheet.scrollTop = 0;
}
$('tiles').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if(b) openSheet(b.dataset.open); });
$('sheetClose').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', e => {
  if(e.target === sheet){ sheet.close(); return; }
  const b = e.target.closest('[data-car]');
  if(b){ setCar(b.dataset.car); sheet.close(); $('tempah').scrollIntoView(); $('selCar').focus({preventScroll:true}); }
});

/* ---- Borang ---- */
const sel = $('selCar'), mula = $('mula'), pulang = $('pulang'), plan = $('selPlan'), hint = $('planHint');
sel.insertAdjacentHTML('beforeend', JENIS.map(j => `<optgroup label="${j.n}"><option>${anyOf(j)}</option>${j.model.map(m => `<option>${m.n}</option>`).join('')}</optgroup>`).join('') + `<optgroup label="Lain-lain"><option value="${OTHER}">Model lain</option></optgroup>`);
function setCar(v){ sel.value = v; $('otherBox').hidden = v !== OTHER; if(v) setErr(sel, ''); }
sel.addEventListener('change', () => setCar(sel.value));
$('heroBook').addEventListener('click', e => setCar(e.currentTarget.dataset.car));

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
  hint.textContent = `Tempoh sewa ${dur.days} hari${dur.exact ? ` (${dur.exact}, dibundarkan)` : ''}. ` + (plan.value === p ? `Pakej ${p} paling sesuai.` : `Anda pilih ${plan.value}; admin akan sahkan kadar.`);
}
[mula, pulang].forEach(i => i.addEventListener('change', updateDuration));
plan.addEventListener('change', () => { if(dur) updateDuration(); });
document.querySelectorAll('[data-plan]').forEach(a => a.addEventListener('click', () => { plan.value = a.dataset.plan; if(dur) updateDuration(); }));
mula.min = localStr(nowMin());

const WAJIB = [['selCar','Pilih kenderaan.'],['otherCar','Tulis model yang anda cari.'],['lokasi','Isi lokasi hantar atau ambil.'],['destinasi','Isi destinasi anda.'],['nama','Isi nama anda.']];
const need = id => id !== 'otherCar' || sel.value === OTHER;
WAJIB.forEach(([id]) => $(id).addEventListener('input', e => { if(e.target.value.trim()) setErr(e.target, ''); }));

$('form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  checkDates(true);
  WAJIB.forEach(([id, msg]) => setErr($(id), need(id) && !$(id).value.trim() ? msg : ''));
  const bad = f.querySelector('[aria-invalid=true]');
  if(bad){ bad.focus(); return; }
  updateDuration();
  const d = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]));
  const HARI = ['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'], BULAN = ['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'];
  const fmt = v => { const t = new Date(v), h = t.getHours(); return `${HARI[t.getDay()]}, ${t.getDate()} ${BULAN[t.getMonth()]} ${t.getFullYear()} \u00B7 ${h%12||12}:${pad(t.getMinutes())} ${h<12?'PG':'PTG'}`; };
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
const header = $('top'), onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, {passive:true}); onScroll();
