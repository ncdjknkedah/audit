# Dashboard Status Audit Klinikal DM Jenis 2 – Kedah 2026

Dashboard ini memaparkan status penghantaran dan semakan data audit bagi setiap KK. Data dikemas kini terus dari folder Google Drive "DATABASE AUDIT (KK WITH FMS)" apabila butang **Kemas kini data** ditekan.

## Kandungan

| Fail | Fungsi |
|---|---|
| `index.html` | Dashboard yang dihoskan di GitHub Pages |
| `Code.gs` | API Google Apps Script yang mengimbas folder audit dan memulangkan status dalam bentuk JSON |
| `logo.png` (pilihan) | Logo JKN Kedah untuk header. Jika fail ini tiada, header dipaparkan tanpa logo |

## Cara status ditentukan

| Status | Syarat |
|---|---|
| **Belum Hantar** | Tiada fail CADM untuk KK tersebut, atau tahun audit dalam fail bukan 2026 |
| **Perlu Semakan Semula Data** | Masih ada sel berwarna kuning dalam DATASHEET P1–P30 |
| **Selesai** | Tiada lagi sel kuning |

API hanya memulangkan data ringkasan: nama KK, nama FMS, status, bilangan sel kuning dan pautan fail. Tiada IC atau data pesakit yang dipulangkan.

## Langkah 1: Pasang API (sekali sahaja, ±10 minit)

1. Log masuk Google dengan akaun **ncdjkn.kdh@moh.gov.my**, iaitu pemilik folder audit.
2. Buka https://script.google.com, kemudian pilih **New project**. Namakan projek "API Status Audit DM 2026".
3. Padam kod asal dalam editor, dan tampal keseluruhan isi `Code.gs`.
4. Di panel kiri, klik **Services (+)**, pilih **Drive API**, kemudian klik **Add**.
5. Pilih fungsi `refreshData` di bar atas, kemudian klik **Run**. Benarkan semua kebenaran yang diminta. Imbasan pertama mengambil masa 3–5 minit untuk 52 fail.
6. Klik **Deploy**, pilih **New deployment**, kemudian pilih jenis **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Salin **Web app URL** (berakhir dengan `/exec`).

Pilihan: untuk kemas kini automatik setiap 30 minit, jalankan fungsi `setupTrigger` sekali.

## Langkah 2: Sambung dashboard

Buka `index.html`, kemudian tampal URL tadi pada baris ini:

```js
const API_URL = 'https://script.google.com/macros/s/XXXXXXXX/exec';
```

## Langkah 3: Hos di GitHub Pages

1. Muat naik `index.html` (dan `logo.png` jika ada) ke repo, contohnya `ncdjknkedah/audit-dm-2026`.
2. Pergi ke **Settings**, kemudian **Pages**. Untuk Source, pilih **Deploy from a branch** dan branch `main` / root.
3. Dashboard boleh dibuka di `https://ncdjknkedah.github.io/audit-dm-2026/`.

## Nota

- Imbasan seterusnya lebih pantas kerana hanya fail yang berubah sahaja dianalisis semula.
- Jika imbasan melebihi had masa Apps Script, dashboard akan menyambung imbasan secara automatik, sehingga 5 pusingan.
- Jika ada dua fail untuk KK yang sama, fail yang terkini digunakan dan satu catatan dipaparkan supaya salinan lain dipadam.
- Untuk menambah atau membuang KK, ubah senarai `KK_LIST` dalam `Code.gs`, kemudian buat **Deploy**, **Manage deployments** dan **New version**.
