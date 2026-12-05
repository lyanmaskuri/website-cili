/* =========================================================
   CONFIG.JS - Fail tetapan untuk "Cili Segar Ayah"
   Edit nombor, harga dan nama fail gambar di sini sahaja.
   Anda TIDAK perlu ubah lang.js atau script.js.
   ========================================================= */

const CONFIG = {

  /* ----- NOMBOR TELEFON (WHATSAPP) ----- */
  // Format: 60 + nombor tanpa "0" di hadapan.
  // 011-6950 0686  ->  601169500686
  whatsapp: "601169500686",

  /* ----- ALAMAT ----- */
  address: "Lot 2160, Jalan Aman, Kampung Baru Batu 16, 36300 Sungai Sumun, Hilir Perak, Perak",

  // Pautan untuk butang Google Maps dan Waze
  mapsLink: "https://www.google.com/maps?q=Lot+2160,+Jalan+Aman,+Kampung+Baru+Batu+16,+36300+Sungai+Sumun,+Perak",
  wazeLink: "https://waze.com/ul?q=Lot%202160%2C%20Jalan%20Aman%2C%20Kampung%20Baru%20Batu%2016%2C%2036300%20Sungai%20Sumun%2C%20Perak",

  /* ----- HARGA (RM) ----- */
  // Harga bagi satu unit berat (unitKg = 1000 g / 1 kg).
  // Contoh: RM 25.00 / kg. Troli menambah 100 g setiap tekan
  // (perGram), jadi setiap 100 g = RM 2.50.
  pricePerUnit: 25.00,
  perGram: 100,     // langkah troli: 100 g setiap tekan
  unitKg: 1000,     // harga dikira mengikut kg

  /* ----- CARA BAYARAN ----- */
  payment: {
    // Tukar true/false untuk buka atau tutup cara bayaran
    qrEnabled: true,        // QR DuitNow - letak gambar QR dalam images/
    transferEnabled: true,  // Transfer bank
    codEnabled: true,       // Bayar tunai masa ambil (COD)

    // Gambar QR dalam folder images/ (contoh: gambar QR DuitNow anda)
    qrImage: "qr-duitnow.jpg",

    // Maklumat akaun bank untuk transfer (tukar ikut akaun sebenar)
    bankName: "Maybank",
    bankAccount: "1622 3891 005431",
    accountName: "Cili Segar Ayah"
  },

  /* ----- SENARAI CILI ----- */
  // id         : nama fail gambar tanpa .jpg (letak gambar dalam folder images/)
  // stock      : true  = ada stok,  false = habis stok (butang jadi disabled)
  // category   : "kampung", "bara" atau "siam"  (guna untuk butang kategori)
  products: [
    {
      id: "cili-padi-kampung",
      image: "cili-kampung.jpg",   // gambar: images/cili-kampung.jpg
      stock: true,
      category: "kampung"
    },
    {
      id: "cili-bara",
      image: "cili-bara.jpg",      // gambar: images/cili-bara.jpg
      stock: true,
      category: "bara"
    },
    {
      id: "cili-padi-siam",
      image: "cili-siam.jpg",      // gambar: images/cili-siam.jpg
      stock: true,
      category: "siam"
    }
  ],

  /* ----- GAMBAR-GAMBAR LAIN ----- */
  // Letak fail ini dalam folder images/. Jika fail tiada, kotak
  // pelekat (placeholder) berlabel akan dipaparkan secara automatik.
  photos: {
    heroFarm:   "kebun.jpg",        // gambar kebun di halaman utama
    dadStory:   "cerita-ayah.jpg",  // gambar besar di halaman Tentang
    gallery: [
      "semai.jpg",                  // anak benih
      "berbuah.jpg",                // pokok berbuah
      "ayah-siram.jpg",             // ayah menyiram
      "ayah-petik.jpg",             // ayah memetik
      "cili-baru-dipetik.jpg",      // cili baru dipetik
      "cili-dibungkus.jpg"          // cili sudah dibungkus
    ]
  }
};