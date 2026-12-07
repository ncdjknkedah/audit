/**
 * API Status Audit Klinikal Pengendalian DM Jenis 2, Kedah 2026
 * Google Apps Script – dipasang pada akaun ncdjkn.kdh@moh.gov.my (pemilik folder audit).
 *
 * Apa yang skrip ini buat:
 *  - Imbas semua fail CADM (.xlsx) dalam folder "DATABASE AUDIT (KK WITH FMS)" mengikut daerah.
 *  - Bagi setiap fail: baca tahun audit (MAIN PAGE!J10) dan kira sel KUNING dalam 3 sheet DATASHEET.
 *  - Status: Belum Hantar (tiada fail / bukan data 2026) · Perlu Semakan Semula Data (masih ada sel kuning) · Selesai.
 *  - Hanya data ringkasan dipulangkan (tiada IC / data pesakit).
 *
 * Perlu: Services (+) > Drive API (v3) diaktifkan.
 */

const ROOT_FOLDER_ID = '1NilCmzMbkcEcM09LIv_RKZC2JD_dorjZ'; // DATABASE AUDIT (KK WITH FMS)
const AUDIT_YEAR = 2026;
const SKIP_FOLDERS = ['Data Semakan Semula FMS'];
const DATASHEETS = ['DATASHEET P1-P10', 'DATASHEET P11-P20', 'DATASHEET P21-P30'];
const TIME_BUDGET_MS = 270 * 1000; // berhenti sebelum had 6 minit Apps Script

const KK_LIST = [
  {d:"Baling", kk:"KK Kampung Lalang", fms:"Dr Muhamad Alhafiz Ghazali", alias:["Kg Lalang", "Kampung Lalang"]},
  {d:"Baling", kk:"KK Kuala Ketil", fms:"Dr Nur Syafiqa Amri", alias:["Kuala Ketil"]},
  {d:"Baling", kk:"KK Kupang", fms:"Dr Norzazalina Samsudin (Ketua FMS Baling)", alias:["Kupang"]},
  {d:"Baling", kk:"KK Parit Panjang", fms:"Dr Lina Liana Ahmad Adni", alias:["Parit Panjang"]},
  {d:"Baling", kk:"KK Tawar", fms:"Dr Amira Balqis Adnan", alias:["Tawar"]},
  {d:"Bandar Baharu", kk:"KK Bandar Baharu", fms:"Dr Poh Sherly", alias:["Bandar Baharu"]},
  {d:"Bandar Baharu", kk:"KK Lubuk Buntar", fms:"Dr Nurul Syuhada Samsuri", alias:["Lubuk Buntar"]},
  {d:"Bandar Baharu", kk:"KK Serdang", fms:"Dr Khairunnisa Mohd Khathri (Ketua FMS Bandar Baharu)", alias:["Serdang"]},
  {d:"Kota Setar", kk:"KK Alor Janggus", fms:"Dr Helma Asyikin Hassan", alias:["Alor Janggus"]},
  {d:"Kota Setar", kk:"KK Bandar Alor Setar", fms:"Dr Saodah Hashim; Dr Teh When Shin; Dr Farah Hanim Muhamad Fadzil", alias:["Bandar Alor Setar"]},
  {d:"Kota Setar", kk:"KK Datuk Kumbar", fms:"Dr Nang Juniza Nik Zahari", alias:["Datuk Kumbar"]},
  {d:"Kota Setar", kk:"KK Jalan Putra", fms:"Dr Teh Chin Mey; Dr Siti Fatimhuda Roslee; Dr Artini Abidin", alias:["Jalan Putra"]},
  {d:"Kota Setar", kk:"KK Kota Sarang Semut", fms:"Dr Loh Shin Yee", alias:["Kota Sarang Semut"]},
  {d:"Kota Setar", kk:"KK Kuala Kedah", fms:"Dr Fazlin Suhana Othman", alias:["Kuala Kedah"]},
  {d:"Kota Setar", kk:"KK Langgar", fms:"Dr Noor Liani Harun", alias:["Langgar"]},
  {d:"Kota Setar", kk:"KK Pokok Sena", fms:"Dr Mohd Firdaus Abu Bakar", alias:["Pokok Sena"]},
  {d:"Kota Setar", kk:"KK Simpang Empat", fms:"Dr Aliffitri Ali Zohor Ali", alias:["Simpang Empat"]},
  {d:"Kota Setar", kk:"KK Simpang Kuala", fms:"Dr Mahani Kamaruddin (Ketua FMS Kota Setar)", alias:["Simpang Kuala"]},
  {d:"Kuala Muda", kk:"KK Bandar Sungai Petani", fms:"Dr Norazlin Zainuddin", alias:["Bandar Sg Petani", "Bandar Sungai Petani"]},
  {d:"Kuala Muda", kk:"KK Bedong", fms:"Dr Noriza Wahab", alias:["Bedong"]},
  {d:"Kuala Muda", kk:"KK Bukit Selambau", fms:"Dr Tanusha Nathan", alias:["Bukit Selambau"]},
  {d:"Kuala Muda", kk:"KK Kota Kuala Muda", fms:"Dr Nor Iryani Mahd Nor", alias:["Kota Kuala Muda"]},
  {d:"Kuala Muda", kk:"KK Merbok", fms:"Dr Aimi Musfirah Ahmad Munir", alias:["Merbok"]},
  {d:"Kuala Muda", kk:"KK Sungai Lalang", fms:"Dr Haniza Hashim", alias:["Sungai Lalang"]},
  {d:"Kuala Muda", kk:"KK Sungai Pasir", fms:"Dr Suriani Akbar Abdul Halim", alias:["Sungai Pasir"]},
  {d:"Kuala Muda", kk:"KK Taman Intan", fms:"Dr Zamri Mansor (Ketua FMS Kuala Muda & Negeri Kedah)", alias:["Taman Intan"]},
  {d:"Kubang Pasu", kk:"KK Air Hitam", fms:"Dr Idora Ibrahim", alias:["Air Hitam"]},
  {d:"Kubang Pasu", kk:"KK Banai", fms:"Dr Siti Nurfazeah Musa", alias:["Banai"]},
  {d:"Kubang Pasu", kk:"KK Changlun", fms:"Dr Syamimi Nadiah A Wahab", alias:["Changlun"]},
  {d:"Kubang Pasu", kk:"KK Kepala Batas", fms:"Dr Wan Wahida Wan Mohd Zohdi", alias:["Kepala Batas"]},
  {d:"Kubang Pasu", kk:"KK Kodiang", fms:"Dr Asma Amaran", alias:["Kodiang"]},
  {d:"Kubang Pasu", kk:"KK Tunjang", fms:"Dr Azniza Muhamad Radzi", alias:["Tunjang"]},
  {d:"Kulim", kk:"KK Karangan", fms:"Dr Noor Nazeerah Halil Abdul Razak", alias:["Karangan"]},
  {d:"Kulim", kk:"KK Kulim", fms:"Dr Abdul Jamil Ahmad (Ketua FMS Kulim); Dr Raihan Abd Aziz; Dr Mages Sivasamy", alias:["Kulim"]},
  {d:"Kulim", kk:"KK Lunas", fms:"Dr Shakiroh Abdul Mokti", alias:["Lunas"]},
  {d:"Kulim", kk:"KK Merbau Pulas", fms:"Dr Anis Farhanah Abdul Rahim", alias:["Merbau Pulas"]},
  {d:"Kulim", kk:"KK Padang Serai", fms:"Dr Sarah Nur Alya Mohd Sofian; Dr Nurhidayah Ahmad Tajudin", alias:["Padang Serai"]},
  {d:"Kulim", kk:"KK Taman Selasih", fms:"Dr Shakirah Ismail", alias:["Taman Selasih"]},
  {d:"Langkawi", kk:"KK Ayer Hangat", fms:"Dr Nurul Syuhada Samsuri", alias:["Air Hangat", "Ayer Hangat"]},
  {d:"Langkawi", kk:"KK Kuah", fms:"Dr Azeanty Ahmad (Ketua FMS Langkawi); Dr Nurul Aini Abdullah", alias:["Kuah"]},
  {d:"Langkawi", kk:"KK Padang Mat Sirat", fms:"Dr Sharnitha J. Munusamy", alias:["Padang Matsirat", "Padang Mat Sirat"]},
  {d:"Padang Terap", kk:"KK Lubuk Merbau", fms:"Dr Abu Bakar Mohd Yusof", alias:["Lubuk Merbau"]},
  {d:"Padang Terap", kk:"KK Naka", fms:"Dr Siti Khadijah Ismail", alias:["Naka"]},
  {d:"Padang Terap", kk:"KK Pedu", fms:"Dr Shaidatul Hidayah Samsudin", alias:["Pedu"]},
  {d:"Pendang", kk:"KK Kubur Panjang", fms:"Dr Malai A/P Ah Yan", alias:["Kubur Panjang"]},
  {d:"Pendang", kk:"KK Pendang", fms:"Dr Mohd Shahriman Ahmad Fuat (Ketua FMS Pendang)", alias:["Pendang"]},
  {d:"Pendang", kk:"KK Sungai Tiang", fms:"Dr Haridharan Veerasamy", alias:["Sg Tiang", "Sungai Tiang"]},
  {d:"Sik", kk:"KK Gulau", fms:"Dr Maizatul Syamemy Mohamad Noor", alias:["Gulau"]},
  {d:"Sik", kk:"KK Jeniang", fms:"Dr Siti Nurhidayah Pazil", alias:["Jeniang"]},
  {d:"Sik", kk:"KK Kampung Betong", fms:"Dr Tan Weng Kang", alias:["Kampung Betong"]},
  {d:"Yan", kk:"KK Guar Chempedak", fms:"Dr Goh Lin Xiang (Ketua FMS Yan)", alias:["Guar Chempedak"]},
  {d:"Yan", kk:"KK Sungai Limau Dalam", fms:"Dr Gunasegaran Shunmugam", alias:["Sungai Limau Dalam"]},
];

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || '';
  let result;
  if (action === 'refresh') {
    result = refreshData();
  } else {
    result = JSON.parse(PropertiesService.getScriptProperties().getProperty('result') || 'null') || refreshData();
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

/** Boleh dijalankan manual dari editor, atau melalui pencetus masa (setupTrigger). */
function refreshData() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    const prev = JSON.parse(PropertiesService.getScriptProperties().getProperty('result') || 'null');
    if (prev) { prev.busy = true; return prev; }
  }
  try {
    const t0 = Date.now();
    const props = PropertiesService.getScriptProperties();
    const cache = JSON.parse(props.getProperty('cache') || '{}');
    const files = listFiles_();
    let pending = 0;
    const newCache = {};
    files.forEach(f => {
      const c = cache[f.id];
      if (c && c.mod === f.mod) { newCache[f.id] = c; return; }
      if (Date.now() - t0 > TIME_BUDGET_MS) { pending++; if (c) newCache[f.id] = c; return; }
      try { newCache[f.id] = Object.assign({ mod: f.mod }, analyse_(f.id)); }
      catch (err) { newCache[f.id] = { mod: f.mod, error: String(err) }; }
    });
    props.setProperty('cache', JSON.stringify(newCache));
    const result = build_(files, newCache, pending);
    props.setProperty('result', JSON.stringify(result));
    return result;
  } finally {
    lock.releaseLock();
  }
}

function listFiles_() {
  const out = [];
  const subs = DriveApp.getFolderById(ROOT_FOLDER_ID).getFolders();
  while (subs.hasNext()) {
    const folder = subs.next();
    if (SKIP_FOLDERS.indexOf(folder.getName()) >= 0) continue;
    const it = folder.getFiles();
    while (it.hasNext()) {
      const file = it.next();
      const name = file.getName();
      if (!/\.xlsx$/i.test(name) || !/\(KK /i.test(name)) continue;
      out.push({ id: file.getId(), name: name, district: folder.getName(),
                 mod: file.getLastUpdated().getTime(), created: file.getDateCreated().getTime(),
                 url: 'https://drive.google.com/file/d/' + file.getId() + '/view' });
    }
  }
  return out;
}

/** Tukar sementara .xlsx -> Google Sheet untuk membaca warna sel, kemudian buang salinan. */
function analyse_(fileId) {
  const tmp = Drive.Files.copy({ name: '_tmp_audit_scan', mimeType: 'application/vnd.google-apps.spreadsheet' }, fileId);
  try {
    const ss = SpreadsheetApp.openById(tmp.id);
    let yellow = 0;
    DATASHEETS.forEach(n => {
      const sh = ss.getSheetByName(n);
      if (!sh) return;
      sh.getRange('B8:K50').getBackgrounds().forEach(r => r.forEach(bg => {
        if (String(bg).toLowerCase() === '#ffff00') yellow++;
      }));
    });
    const mp = ss.getSheetByName('MAIN PAGE');
    const year = mp ? Number(String(mp.getRange('J10').getValue()).replace(/\D/g, '')) || null : null;
    return { yellow: yellow, year: year };
  } finally {
    Drive.Files.remove(tmp.id);
  }
}

function norm_(s) {
  return String(s).toLowerCase().replace(/^kk\s+/, '').replace(/\bsg\b/g, 'sungai').replace(/\bkg\b/g, 'kampung')
    .replace(/\bayer\b/g, 'air').replace(/[^a-z]/g, '');
}

function build_(files, cache, pending) {
  const byKey = {};
  files.forEach(f => {
    const m = f.name.match(/\(KK ([^)]+)\)/i);
    if (!m) return;
    const k = norm_(m[1]);
    (byKey[k] = byKey[k] || []).push(f);
  });
  const rows = KK_LIST.map(e => {
    let cands = [];
    e.alias.concat([e.kk]).forEach(a => { cands = cands.concat(byKey[norm_(a)] || []); });
    cands = cands.filter((f, i, arr) => arr.findIndex(x => x.id === f.id) === i)
                 .sort((a, b) => b.mod - a.mod);
    const row = { daerah: e.d, kk: e.kk, fms: e.fms, status: 'Belum Hantar', sel: null, catatan: '', url: '', diterima: null, dikemaskini: null };
    if (!cands.length) return row;
    const f = cands[0], c = cache[f.id] || {};
    row.url = f.url; row.diterima = f.created; row.dikemaskini = f.mod;
    if (cands.length > 1) row.catatan = cands.length + ' fail dalam folder – guna yang terkini; padam salinan lain.';
    if (c.error) { row.status = 'Ralat baca fail'; row.catatan = c.error; return row; }
    if (c.year === undefined) { row.status = 'Belum dianalisis'; return row; }
    if (c.year && c.year !== AUDIT_YEAR) {
      row.status = 'Belum Hantar'; row.catatan = 'Fail ialah data audit ' + c.year + ', bukan ' + AUDIT_YEAR + '.'; return row;
    }
    row.sel = c.yellow;
    row.status = c.yellow > 0 ? 'Perlu Semakan Semula Data' : 'Selesai';
    return row;
  });
  return { dikemaskini: Date.now(), tahun: AUDIT_YEAR, belumSelesaiImbas: pending, rows: rows };
}

/** Pilihan: kemas kini automatik setiap 30 minit. Jalankan sekali dari editor. */
function setupTrigger() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('refreshData').timeBased().everyMinutes(30).create();
}
