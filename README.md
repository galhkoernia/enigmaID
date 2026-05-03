# 🧩 ENIGMA — 3 Level Teka-Teki Web

> *Tiga level teka-teki yang akan menguji logika, intuisi, dan kesabaran kamu. Mungkin.*

---

## 📦 Tech Stack

| Teknologi | Keterangan |
|-----------|------------|
| HTML5 | Struktur single-file |
| CSS3 | Animasi, glassmorphism, layout |
| Vanilla JavaScript | Logika game, drag & drop, event handling |
| Font Awesome 6.5 | Semua ikon via CDN |
| Google Fonts | Syne · Cabinet Grotesk · DM Mono |

---

## 🚀 Cara Menjalankan

Tidak perlu install apapun. Cukup:

```bash
# Buka langsung di browser
double-click puzzle-game.html
```

Atau jalankan via local server:

```bash
npx serve .
# Buka http://localhost:3000
```

---

## 🎮 Struktur Level

### Level 1 — Tebak-Tebakan Absurd
3 soal bertema sains dan kehidupan sehari-hari dengan jawaban "out of the box tapi masuk akal secara literal."

| Soal | Tema | Ikon |
|------|------|------|
| 1 | Fisika / Astronomi | Atom |
| 2 | Kimia / Fisika sehari-hari | Api |
| 3 | Teknologi modern | Wi-Fi |

**Fitur:**
- Tombol **Clue** hingga 5x per soal dengan dot indicator
- Ejekan random dari pool 15+ taunt saat jawaban salah
- Input field + submit via tombol atau `Enter`

---

### Level 2 — Koneksi Non-Linear
Menghubungkan node dengan garis SVG real-time. Posisi target tidak sesuai ekspektasi.

| Soal | Mekanisme | Trik |
|------|-----------|------|
| 1 | Portal teleport | Drag node ke portal dulu, baru ke target |
| 2 | Swap position | Target A & B posisinya ditukar, drag lurus saja |

**Fitur:**
- Drag & drop dengan touch support
- Garis SVG animated real-time saat drag
- Snap detection radius 50px
- Obstacle visual sebagai misdirection

---

### Level 3 — The Elusive Button
Tombol "benar" kabur saat kursor mendekat. Pemain harus menemukan cara alternatif.

| Soal | Solusi Rahasia | Petunjuk |
|------|----------------|----------|
| 1 | Tekan `⇧ Shift + ↵ Enter` | Indikator key combo di pojok stage |
| 2 | Klik tombol **"SALAH — JANGAN KLIK"** | Reverse psychology |

**Fitur:**
- Proximity detection untuk tombol kabur
- Key combo indicator visual
- Ripple effect saat solusi ditemukan

---

## 🔐 Keamanan Jawaban

Jawaban tidak disimpan sebagai string biasa. Semua jawaban dienkripsi menggunakan **bitwise XOR** dengan key `0x4E`:

```javascript
const XK = 0x4E;

function xorEncode(s) {
  return s.split('').map(c => c.charCodeAt(0) ^ XK).join(',');
}

function xorDecode(encoded) {
  return encoded.split(',').map(n => String.fromCharCode(parseInt(n) ^ XK)).join('');
}
```

Sehingga jawaban di source code terlihat sebagai array angka, bukan teks yang bisa di-Ctrl+F.

---

## 🎨 Design System

```
Background    #0b0d11   — Near black
Surface       #13161e   — Card background
Border        #272b3a   — Subtle borders
Accent Lime   #c8f04a   — Primary accent
Accent Teal   #4af0c8   — Secondary
Accent Pink   #f04a8a   — Danger / highlight
Text          #e8eaf0   — Primary text
Muted         #5a6070   — Subdued text
```

**Efek visual:** noise overlay · grid pattern · glow blob · glassmorphism header · confetti ending

---

## 📁 Struktur File

```
puzzle-game.html    ← Satu file, semua sudah di dalamnya
README.md           ← Dokumentasi ini
```

---

## 🏆 Jawaban (Spoiler)

<details>
<summary>Klik untuk reveal — pastikan sudah nyerah dulu ya</summary>

**Level 1**
1. `lubang`
2. `lilin`
3. `sinyal`

**Level 2**
1. Drag node ke **portal** di tengah atas → teleport → drag ke target
2. Drag node A ke kanan, node B ke kiri (posisi target ditukar)

**Level 3**
1. Tekan **⇧ Shift + ↵ Enter**
2. Klik tombol **merah** bertulis "SALAH — JANGAN KLIK"

</details>

---

## 📝 Catatan Pengembangan

- Tidak ada framework — murni Vanilla JS
- Semua ikon menggunakan Font Awesome, zero emoji
- Touch support tersedia di Level 2 drag mechanic
- Confetti ending dengan dua gelombang animasi
- Taunt pool 15+ pesan yang tidak berulang berurutan

---

*Built with logic, chaos, and a hint of psychological warfare.*