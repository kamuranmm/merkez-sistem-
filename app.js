// ============================================================
// MƏRKƏZ İDARƏETMƏ SİSTEMİ — Ana Tətbiq
// ============================================================

let allPasiyentler = [];
let allHekimler = [];
let allSeanslar = [];
let allOdenisler = [];
let allXercler = [];

// ── INIT ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Bugünün tarixi
  const today = new Date();
  document.getElementById('todayDate').textContent = formatDate(today);

  // Tarix inputları üçün default
  const todayStr = today.toISOString().split('T')[0];
  ['sTarix','oTarix','xTarix'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = todayStr;
  });

  // Filial dropdown-larını doldur
  fillFilialDropdowns();

  // Firebase real-time dinləyiciləri
  listenPasiyentler();
  listenHekimler();
  listenSeanslar();
  listenOdenisler();
  listenXercler();

  // Online status
  window.addEventListener('online',  () => setStatus(true));
  window.addEventListener('offline', () => setStatus(false));
});

function setStatus(online) {
  document.getElementById('onlineStatus').className = 'status-dot ' + (online ? 'online' : 'offline');
  document.getElementById('statusText').textContent = online ? 'Onlayn' : 'Oflayn';
}

function fillFilialDropdowns() {
  const ids = ['filialSelect','pFilial','hFilial','hesabatFilial'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = id === 'filialSelect' || id === 'hesabatFilial'
      ? '<option value="all">Bütün filiallar</option>'
      : '';
    FILIALLAR.forEach(f => {
      const opt = document.createElement('option');
      opt.value = f; opt.textContent = f;
      el.appendChild(opt);
    });
  });
}

// ── NAVİQASİYA ────────────────────────────────────────────
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.querySelector(`[data-page="${name}"]`).classList.add('active');
}

// ── MODAL ─────────────────────────────────────────────────
function openModal(id) {
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById(id).classList.add('active');
}
function closeAllModals() {
  document.getElementById('modalOverlay').classList.remove('active');
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
  // Suggestion boxları bağla
  document.querySelectorAll('.suggestions-box').forEach(b => b.innerHTML = '');
}

// ── FIREBASE LİSTENERS ────────────────────────────────────
function listenPasiyentler() {
  db.collection('pasiyentler').orderBy('tarix', 'desc').onSnapshot(snap => {
    allPasiyentler = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    renderPasiyentler(allPasiyentler);
    updateDashboard();
  });
}
function listenHekimler() {
  db.collection('hekimler').orderBy('ad').onSnapshot(snap => {
    allHekimler = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    renderHekimler(allHekimler);
  });
}
function listenSeanslar() {
  db.collection('seanslar').orderBy('tarix', 'desc').onSnapshot(snap => {
    allSeanslar = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    renderSeanslar(allSeanslar);
    updateDashboard();
  });
}
function listenOdenisler() {
  db.collection('odenisler').orderBy('tarix', 'desc').onSnapshot(snap => {
    allOdenisler = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    renderOdenisler(allOdenisler);
    updateDashboard();
  });
}
function listenXercler() {
  db.collection('xercler').orderBy('tarix', 'desc').onSnapshot(snap => {
    allXercler = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    renderXercler(allXercler);
    updateDashboard();
  });
}

// ── DASHBOARD ─────────────────────────────────────────────
function updateDashboard() {
  const today = new Date().toISOString().split('T')[0];
  const thisMonth = today.slice(0, 7);

  // Günlük gəlir (ödənişlər)
  const gunOdenisler = allOdenisler.filter(o => o.tarix && o.tarix.startsWith(today));
  const gunGelir = gunOdenisler.reduce((s, o) => s + (o.mebleg || 0), 0);

  // Günlük xərc
  const gunXercler = allXercler.filter(x => x.tarix && x.tarix.startsWith(today));
  const gunXerc = gunXercler.reduce((s, x) => s + (x.mebleg || 0), 0);

  // Aylıq gəlir
  const ayOdenisler = allOdenisler.filter(o => o.tarix && o.tarix.startsWith(thisMonth));
  const ayGelir = ayOdenisler.reduce((s, o) => s + (o.mebleg || 0), 0);

  document.getElementById('statGunGelir').textContent = formatAZN(gunGelir);
  document.getElementById('statGunXerc').textContent  = formatAZN(gunXerc);
  document.getElementById('statAyGelir').textContent  = formatAZN(ayGelir);
  document.getElementById('statPasiyent').textContent = allPasiyentler.length;
  document.getElementById('statAySub').textContent    = thisMonth.replace('-', '.');

  // Son ödənişlər
  const son5 = allOdenisler.slice(0, 5);
  document.getElementById('sonOdenisler').innerHTML = son5.length ? son5.map(o => `
    <div class="list-item">
      <div>
        <div class="list-item-name">${o.pasiyent || '—'}</div>
        <div class="list-item-sub">${o.tarix || ''} · ${o.odenisNov || ''}</div>
      </div>
      <div class="list-item-val">${formatAZN(o.mebleg || 0)}</div>
    </div>`).join('') : '<div style="color:var(--text2);font-size:13px;padding:8px 0">Hələlik ödəniş yoxdur</div>';

  // Mənbə analizi
  renderMenbeChart();
}

function renderMenbeChart() {
  const menbeler = {};
  allPasiyentler.forEach(p => {
    const m = p.menbe || 'Digər';
    menbeler[m] = (menbeler[m] || 0) + 1;
  });
  const total = allPasiyentler.length || 1;
  const sorted = Object.entries(menbeler).sort((a,b) => b[1]-a[1]);
  document.getElementById('menbeChart').innerHTML = sorted.length ? sorted.map(([m, c]) => `
    <div class="menbe-row">
      <div class="menbe-label-row">
        <span class="menbe-label">${m}</span>
        <span class="menbe-val">${c} (${Math.round(c/total*100)}%)</span>
      </div>
      <div class="menbe-bar-bg"><div class="menbe-bar" style="width:${Math.round(c/total*100)}%"></div></div>
    </div>`).join('') : '<div style="color:var(--text2);font-size:13px">Məlumat yoxdur</div>';
}

// ── RENDER TABLES ──────────────────────────────────────────
function renderPasiyentler(data) {
  document.getElementById('pasiyentTable').innerHTML = data.map(p => `
    <tr>
      <td>${p.ad || '—'}</td>
      <td>${p.valideyn || '—'}</td>
      <td style="font-family:'DM Mono',monospace">${p.tel || '—'}</td>
      <td><span class="badge badge-blue">${p.filial || '—'}</span></td>
      <td>${menbeBadge(p.menbe)}</td>
      <td style="color:var(--text2);font-size:12px">${p.tarix ? p.tarix.split('T')[0] : '—'}</td>
      <td><span class="badge badge-green">Aktiv</span></td>
    </tr>`).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--text2);padding:24px">Pasiyent yoxdur</td></tr>';
}

function renderHekimler(data) {
  document.getElementById('hekimTable').innerHTML = data.map(h => `
    <tr>
      <td>${h.ad || '—'}</td>
      <td>${h.ixtisas || '—'}</td>
      <td><span class="badge badge-blue">${h.filial || '—'}</span></td>
      <td style="font-family:'DM Mono',monospace">${h.faiz || 15}%</td>
      <td><span class="badge badge-green">Aktiv</span></td>
    </tr>`).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text2);padding:24px">Həkim yoxdur</td></tr>';
}

function renderSeanslar(data) {
  document.getElementById('seansTable').innerHTML = data.map(s => `
    <tr>
      <td style="font-family:'DM Mono',monospace;font-size:12px">${s.tarix ? s.tarix.split('T')[0] : '—'}</td>
      <td>${s.pasiyentAd || '—'}</td>
      <td>${s.hekimAd || '—'}</td>
      <td style="font-family:'DM Mono',monospace;color:var(--green)">${formatAZN(s.mebleg || 0)}</td>
      <td>${odenisNovBadge(s.odenisNov)}</td>
      <td style="font-family:'DM Mono',monospace;color:var(--amber)">${formatAZN(s.hekimPay || 0)}</td>
      <td style="color:var(--text2)">#${s.seansSayi || 1}</td>
    </tr>`).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--text2);padding:24px">Seans yoxdur</td></tr>';
}

function renderOdenisler(data) {
  document.getElementById('odenisTable').innerHTML = data.map(o => `
    <tr>
      <td style="font-family:'DM Mono',monospace;font-size:12px">${o.tarix ? o.tarix.split('T')[0] : '—'}</td>
      <td>${o.pasiyent || '—'}</td>
      <td style="font-family:'DM Mono',monospace;color:var(--green)">${formatAZN(o.mebleg || 0)}</td>
      <td>${o.nov || '—'}</td>
      <td>${odenisNovBadge(o.odenisNov)}</td>
      <td style="color:var(--text2);font-size:12px">${o.qeyd || '—'}</td>
    </tr>`).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:24px">Ödəniş yoxdur</td></tr>';
}

function renderXercler(data) {
  document.getElementById('xercTable').innerHTML = data.map(x => `
    <tr>
      <td style="font-family:'DM Mono',monospace;font-size:12px">${x.tarix ? x.tarix.split('T')[0] : '—'}</td>
      <td>${x.kateqoriya || '—'}</td>
      <td style="font-family:'DM Mono',monospace;color:var(--red)">${formatAZN(x.mebleg || 0)}</td>
      <td>${odenisNovBadge(x.odenisNov)}</td>
      <td>${x.avans === 'Bəli' ? '<span class="badge badge-amber">Avans</span>' : '—'}</td>
      <td style="color:var(--text2);font-size:12px">${x.qeyd || '—'}</td>
    </tr>`).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:24px">Xərc yoxdur</td></tr>';
}

// ── FILTER ────────────────────────────────────────────────
function filterPasiyentler() {
  const q = document.getElementById('pasiyentSearch').value.toLowerCase();
  renderPasiyentler(allPasiyentler.filter(p =>
    (p.ad||'').toLowerCase().includes(q) || (p.valideyn||'').toLowerCase().includes(q)
  ));
}

function filterSeanslar() {
  const date = document.getElementById('seansDateFilter').value;
  const q    = document.getElementById('seansSearch').value.toLowerCase();
  renderSeanslar(allSeanslar.filter(s => {
    const dateOk = !date || (s.tarix && s.tarix.startsWith(date));
    const nameOk = !q    || (s.pasiyentAd||'').toLowerCase().includes(q);
    return dateOk && nameOk;
  }));
}

function filterOdenisler() {
  const date = document.getElementById('odenisDateFilter').value;
  renderOdenisler(allOdenisler.filter(o => !date || (o.tarix && o.tarix.startsWith(date))));
}

// ── SAVE FUNCTIONS ────────────────────────────────────────
async function savePasiyent() {
  const ad = document.getElementById('pAd').value.trim();
  if (!ad) return alert('Ad mütləqdir!');
  try {
    await db.collection('pasiyentler').add({
      ad, tarix: new Date().toISOString(),
      valideyn: document.getElementById('pValideyn').value.trim(),
      tel: document.getElementById('pTel').value.trim(),
      filial: document.getElementById('pFilial').value,
      menbe: document.getElementById('pMenbe').value,
      hekimGonderis: document.getElementById('pHekimGondef').value.trim(),
      qeyd: document.getElementById('pQeyd').value.trim(),
    });
    closeAllModals();
    clearForm(['pAd','pValideyn','pTel','pHekimGondef','pQeyd']);
  } catch(e) { alert('Xəta: ' + e.message); }
}

async function saveHekim() {
  const ad = document.getElementById('hAd').value.trim();
  if (!ad) return alert('Ad mütləqdir!');
  try {
    await db.collection('hekimler').add({
      ad,
      ixtisas: document.getElementById('hIxtisas').value.trim(),
      filial: document.getElementById('hFilial').value,
      faiz: parseFloat(document.getElementById('hFaiz').value) || 15,
      tarix: new Date().toISOString(),
    });
    closeAllModals();
    clearForm(['hAd','hIxtisas']);
  } catch(e) { alert('Xəta: ' + e.message); }
}

async function saveSeans() {
  const pasiyentAd = document.getElementById('sPasiyentAd').value.trim();
  const hekimAd   = document.getElementById('sHekimAd').value.trim();
  const mebleg    = parseFloat(document.getElementById('sMebleg').value) || 0;
  const tarix     = document.getElementById('sTarix').value;

  if (!pasiyentAd || !hekimAd || !tarix) return alert('Pasiyent, həkim və tarix mütləqdir!');

  // Həkim faizini tap
  const hekim = allHekimler.find(h => h.ad === hekimAd);
  const faiz  = hekim ? (hekim.faiz || 15) / 100 : HEKIM_FAIZI;
  const hekimPay = +(mebleg * faiz).toFixed(2);

  // Bu həkim + pasiyent kombinu üçün əvvəlki seans sayını hesabla
  const prevSeanslar = allSeanslar.filter(s => s.hekimAd === hekimAd && s.pasiyentAd === pasiyentAd);
  const seansSayi = prevSeanslar.length + 1;

  try {
    await db.collection('seanslar').add({
      tarix, pasiyentAd, hekimAd, mebleg, hekimPay, seansSayi,
      odenisNov: document.getElementById('sOdenisNov').value,
      qeyd: document.getElementById('sQeyd').value.trim(),
      filial: document.getElementById('filialSelect').value,
      yaranma: new Date().toISOString(),
    });
    // Ödənişlər kolleksiyasına da əlavə et
    await db.collection('odenisler').add({
      tarix, pasiyent: pasiyentAd, mebleg,
      nov: 'Seans haqqı',
      odenisNov: document.getElementById('sOdenisNov').value,
      qeyd: `Həkim: ${hekimAd}`,
      filial: document.getElementById('filialSelect').value,
      yaranma: new Date().toISOString(),
    });
    closeAllModals();
    clearForm(['sPasiyentAd','sHekimAd','sMebleg','sQeyd']);
    document.getElementById('sHekimPay').value = '';
  } catch(e) { alert('Xəta: ' + e.message); }
}

async function saveOdenis() {
  const mebleg = parseFloat(document.getElementById('oMebleg').value) || 0;
  const tarix  = document.getElementById('oTarix').value;
  if (!mebleg || !tarix) return alert('Məbləğ və tarix mütləqdir!');
  try {
    await db.collection('odenisler').add({
      tarix, mebleg,
      pasiyent: document.getElementById('oPasiyent').value.trim(),
      nov: document.getElementById('oNov').value,
      odenisNov: document.getElementById('oOdenisNov').value,
      qeyd: document.getElementById('oQeyd').value.trim(),
      filial: document.getElementById('filialSelect').value,
      yaranma: new Date().toISOString(),
    });
    closeAllModals();
    clearForm(['oPasiyent','oMebleg','oQeyd']);
  } catch(e) { alert('Xəta: ' + e.message); }
}

async function saveXerc() {
  const mebleg = parseFloat(document.getElementById('xMebleg').value) || 0;
  const tarix  = document.getElementById('xTarix').value;
  if (!mebleg || !tarix) return alert('Məbləğ və tarix mütləqdir!');
  try {
    await db.collection('xercler').add({
      tarix, mebleg,
      kateqoriya: document.getElementById('xKat').value,
      odenisNov: document.getElementById('xOdenisNov').value,
      avans: document.getElementById('xAvans').value,
      qeyd: document.getElementById('xQeyd').value.trim(),
      filial: document.getElementById('filialSelect').value,
      yaranma: new Date().toISOString(),
    });
    closeAllModals();
    clearForm(['xMebleg','xQeyd']);
  } catch(e) { alert('Xəta: ' + e.message); }
}

// ── AUTOCOMPLETE ──────────────────────────────────────────
function pasiyentSuggest() {
  const q = document.getElementById('sPasiyentAd').value.toLowerCase();
  const box = document.getElementById('pasiyentSuggestions');
  if (!q) { box.innerHTML = ''; return; }
  const matches = allPasiyentler.filter(p => (p.ad||'').toLowerCase().includes(q)).slice(0,6);
  box.innerHTML = matches.map(p =>
    `<div class="suggestion-item" onclick="selectPasiyent('${p.id}','${p.ad.replace(/'/g,"\\'")}')">
      ${p.ad} <span style="color:var(--text2);font-size:11px">· ${p.filial||''}</span>
    </div>`
  ).join('');
}

function selectPasiyent(id, ad) {
  document.getElementById('sPasiyentAd').value = ad;
  document.getElementById('sPasiyentId').value = id;
  document.getElementById('pasiyentSuggestions').innerHTML = '';
}

function hekimSuggest() {
  const q = document.getElementById('sHekimAd').value.toLowerCase();
  const box = document.getElementById('hekimSuggestions');
  if (!q) { box.innerHTML = ''; return; }
  const matches = allHekimler.filter(h => (h.ad||'').toLowerCase().includes(q)).slice(0,6);
  box.innerHTML = matches.map(h =>
    `<div class="suggestion-item" onclick="selectHekim('${h.id}','${h.ad.replace(/'/g,"\\'")}',${h.faiz||15})">
      ${h.ad} <span style="color:var(--text2);font-size:11px">· ${h.ixtisas||''}</span>
    </div>`
  ).join('');
}

function selectHekim(id, ad, faiz) {
  document.getElementById('sHekimAd').value = ad;
  document.getElementById('sHekimId').value = id;
  document.getElementById('hekimSuggestions').innerHTML = '';
  hesablaHekimPay();
}

function hesablaHekimPay() {
  const mebleg = parseFloat(document.getElementById('sMebleg').value) || 0;
  const hekimAd = document.getElementById('sHekimAd').value;
  const hekim = allHekimler.find(h => h.ad === hekimAd);
  const faiz = hekim ? (hekim.faiz || 15) / 100 : HEKIM_FAIZI;
  document.getElementById('sHekimPay').value = (mebleg * faiz).toFixed(2);
}

// Mütəxəssis analizi üçün suggest
function mutexessisSuggest() {
  const q = document.getElementById('mutexessisAd').value.toLowerCase();
  const box = document.getElementById('mutexessisSuggestions');
  if (!q) { box.innerHTML = ''; return; }
  const matches = allHekimler.filter(h => (h.ad||'').toLowerCase().includes(q)).slice(0,6);
  box.innerHTML = matches.map(h =>
    `<div class="suggestion-item" onclick="selectMutexessis('${h.ad.replace(/'/g,"\\'")}')">
      ${h.ad} <span style="color:var(--text2);font-size:11px">· ${h.ixtisas||''} · ${h.filial||''}</span>
    </div>`
  ).join('');
}

function selectMutexessis(ad) {
  document.getElementById('mutexessisAd').value = ad;
  document.getElementById('mutexessisSuggestions').innerHTML = '';
}

// ── MÜTƏXƏSSİS ANALİZİ ───────────────────────────────────
function mutexessisAnaliz() {
  const hekimAd  = document.getElementById('mutexessisAd').value.trim();
  const baslangi = document.getElementById('mutBaslangic').value;
  const son      = document.getElementById('mutSon').value;

  if (!hekimAd) return alert('Zəhmət olmasa həkim adını yazın!');

  // Tarix aralığına görə seansları filtrele
  const filteredSeanslar = allSeanslar.filter(s => {
    if (s.hekimAd !== hekimAd) return false;
    if (!s.tarix) return false;
    const t = s.tarix.split('T')[0];
    if (baslangi && t < baslangi) return false;
    if (son && t > son)          return false;
    return true;
  });

  if (filteredSeanslar.length === 0) {
    document.getElementById('mutNetic').style.display = 'none';
    return alert(`"${hekimAd}" üçün bu aralıqda seans tapılmadı.`);
  }

  // Pasiyent qrupları
  const pasiyentMap = {};
  filteredSeanslar.forEach(s => {
    const key = s.pasiyentAd || 'Naməlum';
    if (!pasiyentMap[key]) pasiyentMap[key] = { seanslar: [], umumMebleg: 0, hekimPay: 0 };
    pasiyentMap[key].seanslar.push(s);
    pasiyentMap[key].umumMebleg += s.mebleg || 0;
    pasiyentMap[key].hekimPay  += s.hekimPay || 0;
  });

  const pasiyentSay = Object.keys(pasiyentMap).length;
  const seansSay    = filteredSeanslar.length;
  const umQazanc    = filteredSeanslar.reduce((a, s) => a + (s.hekimPay || 0), 0);
  const ortaSeans   = (seansSay / pasiyentSay).toFixed(1);

  document.getElementById('mutPasiyentSay').textContent = pasiyentSay;
  document.getElementById('mutSeansSay').textContent    = seansSay;
  document.getElementById('mutQazanc').textContent      = formatAZN(umQazanc);
  document.getElementById('mutOrta').textContent        = ortaSeans;
  document.getElementById('mutHekimBasliq').textContent = `${hekimAd} — pasiyent siyahısı`;

  // Cədvəl
  const rows = Object.entries(pasiyentMap).map(([ad, info]) => {
    const tarixler = info.seanslar.map(s => s.tarix ? s.tarix.split('T')[0] : '').filter(Boolean).sort();
    const ilk = tarixler[0] || '—';
    const sx  = tarixler[tarixler.length - 1] || '—';
    return `<tr>
      <td>${ad}</td>
      <td style="font-size:12px;color:var(--text2);font-family:'DM Mono',monospace">${ilk}</td>
      <td style="font-size:12px;color:var(--text2);font-family:'DM Mono',monospace">${sx}</td>
      <td style="font-family:'DM Mono',monospace">${info.seanslar.length}</td>
      <td style="font-family:'DM Mono',monospace;color:var(--green)">${formatAZN(info.umumMebleg)}</td>
      <td style="font-family:'DM Mono',monospace;color:var(--amber)">${formatAZN(info.hekimPay)}</td>
    </tr>`;
  });
  document.getElementById('mutPasiyentTable').innerHTML = rows.join('');

  document.getElementById('mutNetic').style.display = 'block';
}

// ── HESABAT ───────────────────────────────────────────────
function hesabatHesabla() {
  const baslangic = document.getElementById('hesabatBaslangic').value;
  const son       = document.getElementById('hesabatSon').value;
  const filial    = document.getElementById('hesabatFilial').value;

  if (!baslangic || !son) return alert('Başlanğıc və son tarixi seçin!');

  const inRange = (tarix) => {
    if (!tarix) return false;
    const t = tarix.split('T')[0];
    return t >= baslangic && t <= son;
  };
  const inFilial = (f) => filial === 'all' || f === filial;

  const odenisler = allOdenisler.filter(o => inRange(o.tarix) && inFilial(o.filial));
  const xercler   = allXercler.filter(x => inRange(x.tarix) && inFilial(x.filial));
  const seanslar  = allSeanslar.filter(s => inRange(s.tarix) && inFilial(s.filial));

  const gelir  = odenisler.reduce((a, o) => a + (o.mebleg || 0), 0);
  const xerc   = xercler.reduce((a, x) => a + (x.mebleg || 0), 0);
  const xalis  = gelir - xerc;

  document.getElementById('hGelir').textContent = formatAZN(gelir);
  document.getElementById('hXerc').textContent  = formatAZN(xerc);
  document.getElementById('hXalis').textContent = formatAZN(xalis);
  document.getElementById('hXalis').style.color = xalis >= 0 ? 'var(--green)' : 'var(--red)';
  document.getElementById('hSeans').textContent = seanslar.length;

  // Ödəniş üsulu breakdown
  const nagd = odenisler.filter(o => o.odenisNov === 'Nağd').reduce((a,o) => a+(o.mebleg||0), 0);
  const kart = odenisler.filter(o => o.odenisNov === 'Kart').reduce((a,o) => a+(o.mebleg||0), 0);
  const diger= gelir - nagd - kart;
  document.getElementById('hOdenisBreakdown').innerHTML = `
    <div class="breakdown-item"><span>Nağd</span><span style="font-family:'DM Mono',monospace;color:var(--green)">${formatAZN(nagd)}</span></div>
    <div class="breakdown-item"><span>Kart</span><span style="font-family:'DM Mono',monospace;color:var(--accent)">${formatAZN(kart)}</span></div>
    <div class="breakdown-item"><span>Digər</span><span style="font-family:'DM Mono',monospace;color:var(--text2)">${formatAZN(diger)}</span></div>`;

  // Həkim payları
  const hekimPaylar = {};
  seanslar.forEach(s => {
    if (s.hekimAd) hekimPaylar[s.hekimAd] = (hekimPaylar[s.hekimAd] || 0) + (s.hekimPay || 0);
  });
  document.getElementById('hHekimPaylar').innerHTML = Object.entries(hekimPaylar)
    .sort((a,b) => b[1]-a[1])
    .map(([ad, pay]) => `
      <div class="breakdown-item">
        <span>${ad}</span>
        <span style="font-family:'DM Mono',monospace;color:var(--amber)">${formatAZN(pay)}</span>
      </div>`).join('') || '<div style="color:var(--text2);font-size:13px">Məlumat yoxdur</div>';

  document.getElementById('hesabatNetic').style.display  = 'grid';
  document.getElementById('hesabatDetay').style.display  = 'grid';
}

// ── YARDIMÇI ──────────────────────────────────────────────
function formatAZN(n) {
  return new Intl.NumberFormat('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' ₼';
}
function formatDate(d) {
  return d.toLocaleDateString('az-AZ', { year:'numeric', month:'long', day:'numeric' });
}
function clearForm(ids) {
  ids.forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
}
function menbeBadge(m) {
  const map = {
    'Həkim göndərişi':'badge-green','Sosial şəbəkə':'badge-blue',
    'TV':'badge-amber','Tanışlıq':'badge-gray','Digər':'badge-gray'
  };
  return `<span class="badge ${map[m]||'badge-gray'}">${m||'—'}</span>`;
}
function odenisNovBadge(n) {
  const map = {'Nağd':'badge-green','Kart':'badge-blue','Hədiyyə':'badge-amber'};
  return `<span class="badge ${map[n]||'badge-gray'}">${n||'—'}</span>`;
}
