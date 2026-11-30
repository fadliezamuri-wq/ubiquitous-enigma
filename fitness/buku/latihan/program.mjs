// Program latihan mengikut sasaran bentuk badan.
// senaman: [nama dalam pustaka, set, ulangan, rehat]
// "s/k" = setiap kaki atau sisi; "maks" = sebanyak mungkin dengan teknik yang betul (simpan satu hingga dua ulangan).
// Penanda _teks_ dicetak condong.

export const PROGRAM = [
  {
    id: "turun-lemak", nama: "Turun Lemak",
    tagline: "Bakar lemak seluruh badan tanpa kehilangan otot.",
    untuk: "Sesiapa sahaja yang ingin menurunkan berat badan dan mengurangkan lemak badan secara menyeluruh.",
    tahap: "Pemula hingga pertengahan", kekerapan: "3 hari bebanan + 2 hari kardio", tempoh: "45 hingga 60 minit", minggu: 12,
    jadual: ["Hari A", "Kardio Santai", "Hari B", "Rehat", "Hari C", "Kardio Santai", "Rehat"],
    pemakanan: "Kurangkan pengambilan sebanyak 300 hingga 500 kcal sehari di bawah keperluan tenaga harian anda, dan ambil protein sebanyak 1.8 hingga 2.2 g bagi setiap kilogram berat badan. Sasarkan penurunan 0.5 hingga 1 peratus berat badan seminggu.",
    kardio: "Capai 8,000 hingga 10,000 langkah sehari, ditambah dua sesi Kardio Santai selama 30 hingga 45 minit.",
    progresi: "Apabila semua set mencapai had atas julat ulangan, tambahkan 2.5 kg (bahagian bawah badan) atau 1 hingga 2 kg (bahagian atas badan) pada sesi berikutnya. Kekalkan beban walaupun berat badan menurun kerana inilah yang memelihara otot.",
    nota: ["Latihan bebanan memberikan isyarat kepada badan supaya mengekalkan otot ketika anda mengurangkan kalori.", "Senaman terakhir bagi setiap hari (Hayunan _Kettlebell_, Pendaki Gunung dan _Burpee_) ialah senaman penamat. Senaman ini boleh dilangkau jika anda terlalu letih."],
    hari: [
      { tajuk: "Hari A", fokus: "Seluruh badan", senaman: [
        ["Cangkung Goblet", 3, "10–12", "90 s"], ["Tekan Tubi", 3, "8–15", "60 s"], ["Dayung Dumbel Sebelah Tangan", 3, "10–12 s/k", "60 s"],
        ["Angkat Mati Romania", 3, "10–12", "90 s"], ["Papan Hadapan", 3, "30–45 s", "45 s"], ["Hayunan _Kettlebell_", 5, "15", "30 s"]] },
      { tajuk: "Hari B", fokus: "Seluruh badan", senaman: [
        ["Tekan Kaki", 3, "12–15", "90 s"], ["Tekan Dumbel Condong", 3, "10–12", "75 s"], ["Tarik Turun Lat", 3, "10–12", "75 s"],
        ["Terjahan Berjalan", 3, "10 s/k", "75 s"], ["Lunjur Silang Terlentang", 3, "8 s/k", "45 s"], ["Pendaki Gunung", 6, "20 s", "40 s"]] },
      { tajuk: "Hari C", fokus: "Seluruh badan", senaman: [
        ["Cangkung Bar", 3, "8–10", "2 min"], ["Tekan Atas Kepala", 3, "8–10", "90 s"], ["Dayung Kabel Duduk", 3, "10–12", "75 s"],
        ["Tujahan Pinggul", 3, "10–12", "90 s"], ["Papan Sisi", 3, "30 s s/k", "30 s"], ["_Burpee_", 5, "8–10", "45 s"]] },
    ],
  },
  {
    id: "bina-otot", nama: "Bina Otot",
    tagline: "Besarkan otot seluruh badan dengan program Atas dan Bawah.",
    untuk: "Lelaki atau wanita yang sudah biasa berlatih di gimnasium sekurang-kurangnya tiga bulan dan ingin membina badan yang lebih sasa.",
    tahap: "Pertengahan", kekerapan: "4 hari seminggu", tempoh: "60 hingga 75 minit", minggu: 12,
    jadual: ["Atas A", "Bawah A", "Rehat", "Atas B", "Bawah B", "Rehat", "Rehat"],
    pemakanan: "Ambil 200 hingga 300 kcal melebihi keperluan tenaga harian, dengan protein sebanyak 1.6 hingga 2.2 g/kg. Sasarkan kenaikan 0.25 hingga 0.5 peratus berat badan seminggu.",
    kardio: "Capai 7,000 hingga 10,000 langkah sehari untuk kesihatan jantung. Kardio tambahan tidak diwajibkan.",
    progresi: "Gunakan kaedah peningkatan berganda: kekalkan beban sehingga semua set mencapai had atas julat ulangan, kemudian tambahkan beban. Setiap enam minggu, ambil seminggu latihan ringan dengan separuh bilangan set.",
    nota: ["Hentikan setiap set ketika masih berbaki satu hingga dua ulangan (RIR 1–2).", "Senaman utama (yang pertama dalam senarai) memerlukan rehat yang lebih panjang."],
    hari: [
      { tajuk: "Atas A", fokus: "Dada, belakang, bahu, lengan", senaman: [
        ["Tekan Baring", 4, "6–8", "2–3 min"], ["Dayung Bar Membongkok", 4, "6–8", "2 min"], ["Tekan Atas Kepala", 3, "8–10", "2 min"],
        ["Tarik Turun Lat", 3, "10–12", "90 s"], ["Angkat Sisi", 3, "12–15", "60 s"], ["Lentur Bisep", 3, "10–12", "60 s"], ["Tolak Bawah Trisep", 3, "10–12", "60 s"]] },
      { tajuk: "Bawah A", fokus: "Kuadrisep, hamstring, betis", senaman: [
        ["Cangkung Bar", 4, "6–8", "2–3 min"], ["Angkat Mati Romania", 3, "8–10", "2 min"], ["Tekan Kaki", 3, "10–12", "90 s"],
        ["Lentur Kaki", 3, "10–12", "60 s"], ["Angkat Tumit", 4, "10–15", "60 s"], ["Angkat Lutut Bergayut", 3, "10–15", "60 s"]] },
      { tajuk: "Atas B", fokus: "Dada atas, latissimus, lengan", senaman: [
        ["Tekan Dumbel Condong", 4, "8–10", "2 min"], ["Tarik Naik", 4, "6–10", "2 min"], ["Dayung Kabel Duduk", 3, "10–12", "90 s"],
        ["Tekan Palang Selari", 3, "8–12", "90 s"], ["Tarik ke Muka", 3, "15", "60 s"], ["Lentur Tukul", 3, "10–12", "60 s"], ["Lunjur Trisep Atas Kepala", 3, "10–12", "60 s"]] },
      { tajuk: "Bawah B", fokus: "Punggung, hamstring, kuadrisep", senaman: [
        ["Angkat Mati", 3, "5", "3 min"], ["Cangkung Pisah Bulgaria", 3, "8–10 s/k", "90 s"], ["Tujahan Pinggul", 3, "8–12", "90 s"],
        ["Lunjur Kaki", 3, "12–15", "60 s"], ["Angkat Tumit", 4, "12–15", "60 s"], ["Ringkuk Kabel", 3, "12–15", "60 s"]] },
    ],
  },
  {
    id: "rekomposisi", nama: "Rekomposisi Badan",
    tagline: "Turunkan lemak dan bina otot secara serentak.",
    untuk: "Pemula, atau mereka yang kembali bersenam selepas lama berhenti. Berat badan mungkin tidak banyak berubah, tetapi bentuk badan akan berubah.",
    tahap: "Pemula", kekerapan: "3 hari seminggu (A-B-A, kemudian B-A-B)", tempoh: "45 hingga 60 minit", minggu: 16,
    jadual: ["Hari A", "Rehat", "Hari B", "Rehat", "Hari A", "Kardio Santai", "Rehat"],
    pemakanan: "Makan pada paras keperluan tenaga harian atau kurangkan sedikit (0 hingga 250 kcal). Pengambilan protein yang tinggi, iaitu 2.0 hingga 2.2 g/kg, merupakan kunci rekomposisi.",
    kardio: "Capai 8,000 langkah sehari dan lakukan satu sesi Kardio Santai seminggu.",
    progresi: "Tambahkan satu ulangan atau sedikit beban setiap minggu. Ukur lilitan pinggang dan ambil gambar setiap empat minggu kerana bacaan penimbang mungkin tidak banyak berubah.",
    nota: ["Rekomposisi paling berkesan bagi pemula dan mereka yang mempunyai peratusan lemak badan yang lebih tinggi.", "Tidur selama tujuh hingga sembilan jam sama pentingnya dengan latihan."],
    hari: [
      { tajuk: "Hari A", fokus: "Seluruh badan (cangkung dan tekan)", senaman: [
        ["Cangkung Goblet", 3, "8–12", "90 s"], ["Tekan Baring", 3, "8–10", "2 min"], ["Tarik Turun Lat", 3, "10–12", "90 s"],
        ["Tujahan Pinggul", 3, "10–12", "90 s"], ["Angkat Sisi", 2, "12–15", "60 s"], ["Papan Hadapan", 3, "30–45 s", "45 s"]] },
      { tajuk: "Hari B", fokus: "Seluruh badan (bongkok dan tarik)", senaman: [
        ["Angkat Mati Romania", 3, "8–10", "2 min"], ["Tekan Atas Kepala", 3, "8–10", "90 s"], ["Dayung Kabel Duduk", 3, "10–12", "90 s"],
        ["Langkah Naik Bangku", 3, "10 s/k", "75 s"], ["Lentur Bisep", 2, "10–12", "60 s"], ["Lunjur Silang Terlentang", 3, "8 s/k", "45 s"]] },
    ],
  },
  {
    id: "perut-rata", nama: "Perut Rata dan Pinggang Ramping",
    tagline: "Kurangkan lemak perut dengan cara yang betul.",
    untuk: "Sesiapa sahaja yang menginginkan perut yang lebih rata, pinggang yang lebih ramping dan otot teras yang kuat.",
    tahap: "Pemula hingga pertengahan", kekerapan: "3 hari bebanan + 2 litar teras", tempoh: "45 minit (litar teras 10 minit)", minggu: 12,
    jadual: ["Hari A + Litar Teras", "Kardio Santai", "Hari B", "Rehat", "Hari C + Litar Teras", "Kardio Santai", "Rehat"],
    pemakanan: "Kurangkan pengambilan sebanyak 300 hingga 500 kcal sehari. Hadkan minuman manis, kuih dan makanan bergoreng kerana makanan inilah sumber kalori tersembunyi yang paling besar.",
    kardio: "Capai 10,000 langkah sehari. Berjalan selama 10 hingga 15 minit selepas makan membantu mengawal paras gula dalam darah.",
    progresi: "Tambahkan lima saat pada setiap set papan setiap minggu, dan tambahkan beban pada senaman utama apabila had atas julat ulangan tercapai.",
    nota: ["Lemak tidak boleh dibakar di satu bahagian badan sahaja. Senaman bangkit tubi tidak membakar lemak perut; lemak perut hanya akan berkurang apabila lemak badan secara keseluruhan berkurang.", "Latihan teras menguatkan otot perut dan memperbaik postur, lalu menjadikan perut kelihatan lebih rata.", "Lilitan pinggang ialah ukuran kemajuan yang lebih tepat berbanding berat badan."],
    hari: [
      { tajuk: "Hari A", fokus: "Seluruh badan", senaman: [
        ["Cangkung Goblet", 3, "10–12", "90 s"], ["Dayung Dumbel Sebelah Tangan", 3, "10–12 s/k", "60 s"], ["Tekan Tubi", 3, "8–15", "60 s"],
        ["Angkat Mati Romania", 3, "10–12", "90 s"], ["Jinjing Petani", 3, "30 m", "60 s"]] },
      { tajuk: "Hari B", fokus: "Seluruh badan", senaman: [
        ["Tekan Kaki", 3, "12–15", "90 s"], ["Tarik Turun Lat", 3, "10–12", "75 s"], ["Tekan Dumbel Condong", 3, "10–12", "75 s"],
        ["Tujahan Pinggul", 3, "10–12", "90 s"], ["Hayunan _Kettlebell_", 4, "15", "45 s"]] },
      { tajuk: "Hari C", fokus: "Seluruh badan", senaman: [
        ["Cangkung Bar", 3, "8–10", "2 min"], ["Dayung Kabel Duduk", 3, "10–12", "75 s"], ["Tekan Atas Kepala", 3, "8–10", "90 s"],
        ["Terjahan Berjalan", 3, "10 s/k", "75 s"], ["Pendaki Gunung", 5, "20 s", "40 s"]] },
      { tajuk: "Litar Teras", fokus: "10 minit, 2 hingga 3 pusingan", senaman: [
        ["Lunjur Silang Terlentang", 1, "8 s/k", "15 s"], ["Tekan Pallof", 1, "10 s/k", "15 s"], ["Papan Sisi", 1, "30 s s/k", "15 s"],
        ["Angkat Lutut Bergayut", 1, "10–12", "15 s"], ["Papan Hadapan", 1, "45 s", "60 s"]] },
    ],
  },
  {
    id: "bentuk-v", nama: "Badan Bentuk V",
    tagline: "Bahu bidang, belakang lebar dan pinggang yang kelihatan ramping.",
    untuk: "Lelaki atau wanita yang ingin bahagian atas badan kelihatan lebih lebar dan tegap.",
    tahap: "Pertengahan", kekerapan: "4 hari seminggu", tempoh: "60 minit", minggu: 12,
    jadual: ["Tarik", "Tolak", "Rehat", "Kaki", "Atas V", "Rehat", "Rehat"],
    pemakanan: "Makan pada paras keperluan tenaga harian atau tambahkan sedikit, iaitu 100 hingga 200 kcal. Jika lemak perut masih banyak, jalani program Turun Lemak dahulu kerana pinggang yang ramping bergantung pada lemak badan yang rendah.",
    kardio: "Capai 8,000 langkah sehari.",
    progresi: "Tumpukan usaha untuk menambah ulangan Tarik Naik dan beban Angkat Sisi. Angkat Sisi memberikan kesan terbesar terhadap kelebaran bahu.",
    nota: ["Bentuk V terhasil daripada otot latissimus dan bahu sisi yang besar, serta pinggang yang rendah lemak.", "Elakkan beban berat bagi senaman oblik jika sasaran anda ialah pinggang yang ramping. Latihan menahan putaran seperti Tekan Pallof sudah memadai."],
    hari: [
      { tajuk: "Tarik", fokus: "Latissimus, belakang, bisep", senaman: [
        ["Tarik Naik", 4, "6–10", "2 min"], ["Dayung Bar Membongkok", 3, "8", "2 min"], ["Tarik Turun Lat", 3, "10–12", "90 s"],
        ["Tarik ke Muka", 3, "15", "60 s"], ["Lentur Bisep", 3, "10–12", "60 s"]] },
      { tajuk: "Tolak", fokus: "Bahu, dada, trisep", senaman: [
        ["Tekan Atas Kepala", 4, "6–8", "2–3 min"], ["Tekan Dumbel Condong", 3, "8–10", "2 min"], ["Angkat Sisi", 4, "12–20", "60 s"],
        ["Tekan Palang Selari", 3, "8–12", "90 s"], ["Tolak Bawah Trisep", 3, "12", "60 s"]] },
      { tajuk: "Kaki", fokus: "Kaki dan otot teras", senaman: [
        ["Cangkung Bar", 3, "6–8", "2–3 min"], ["Angkat Mati Romania", 3, "8–10", "2 min"], ["Lentur Kaki", 3, "12", "60 s"],
        ["Angkat Tumit", 3, "15", "60 s"], ["Angkat Lutut Bergayut", 3, "12", "60 s"]] },
      { tajuk: "Atas V", fokus: "Kelebaran belakang dan bahu", senaman: [
        ["Tarik Turun Lat", 3, "10–12", "90 s"], ["Dayung Dumbel Sebelah Tangan", 3, "10–12 s/k", "75 s"], ["Angkat Sisi", 4, "15–20", "45 s"],
        ["Kepak Songsang", 3, "15–20", "45 s"], ["Kepak Kabel", 3, "12–15", "60 s"], ["Tekan Pallof", 3, "10 s/k", "45 s"]] },
    ],
  },
  {
    id: "dada-lengan", nama: "Dada Bidang dan Lengan Besar",
    tagline: "Tumpuan pada dada, bahu dan lengan.",
    untuk: "Mereka yang menginginkan dada yang lebih tebal dan lengan yang lebih besar tanpa mengabaikan latihan kaki.",
    tahap: "Pertengahan", kekerapan: "4 hari seminggu", tempoh: "60 minit", minggu: 10,
    jadual: ["Dada dan Trisep", "Belakang dan Bisep", "Rehat", "Kaki dan Teras", "Dada, Bahu dan Lengan", "Rehat", "Rehat"],
    pemakanan: "Ambil 200 hingga 300 kcal melebihi keperluan tenaga harian, dengan protein sebanyak 1.6 hingga 2.2 g/kg. Lengan tidak akan membesar jika berat badan tidak bertambah sedikit.",
    kardio: "Capai 7,000 hingga 10,000 langkah sehari.",
    progresi: "Otot lengan dilatih dua kali seminggu. Tambahkan satu ulangan setiap minggu dan tambahkan beban selepas had atas julat ulangan tercapai.",
    nota: ["Trisep membentuk kira-kira dua pertiga saiz lengan atas. Oleh itu, jangan latih bisep sahaja.", "Jangan langkau hari latihan kaki. Latihan kaki yang berat membantu postur dan kekuatan keseluruhan."],
    hari: [
      { tajuk: "Dada dan Trisep", fokus: "Tolakan berat", senaman: [
        ["Tekan Baring", 4, "6–8", "2–3 min"], ["Tekan Dumbel Condong", 3, "8–10", "2 min"], ["Tekan Palang Selari", 3, "8–12", "90 s"],
        ["Kepak Kabel", 3, "12–15", "60 s"], ["Lunjur Trisep Atas Kepala", 3, "10–12", "60 s"]] },
      { tajuk: "Belakang dan Bisep", fokus: "Tarikan", senaman: [
        ["Tarik Naik", 4, "6–10", "2 min"], ["Dayung Bar Membongkok", 3, "8–10", "2 min"], ["Dayung Kabel Duduk", 3, "10–12", "90 s"],
        ["Lentur Bisep", 3, "10–12", "60 s"], ["Lentur Tukul", 3, "10–12", "60 s"]] },
      { tajuk: "Kaki dan Teras", fokus: "Bahagian bawah badan", senaman: [
        ["Cangkung Bar", 4, "6–8", "2–3 min"], ["Angkat Mati Romania", 3, "8–10", "2 min"], ["Tekan Kaki", 3, "10–12", "90 s"],
        ["Angkat Tumit", 3, "12–15", "60 s"], ["Ringkuk Kabel", 3, "12–15", "60 s"]] },
      { tajuk: "Dada, Bahu dan Lengan", fokus: "Isi padu latihan", senaman: [
        ["Tekan Dumbel Condong", 3, "10–12", "90 s"], ["Tekan Atas Kepala", 3, "8–10", "2 min"], ["Angkat Sisi", 4, "12–15", "60 s"],
        ["Tekan Tubi", 2, "maks", "90 s"], ["Lentur Bisep", 3, "12–15", "45 s"], ["Tolak Bawah Trisep", 3, "12–15", "45 s"]] },
    ],
  },
  {
    id: "punggung-paha", nama: "Punggung dan Paha Berbentuk",
    tagline: "Punggung lebih bulat dan padat, paha lebih tegang.",
    untuk: "Wanita atau lelaki yang ingin membentuk punggung dan bahagian bawah badan.",
    tahap: "Pemula hingga pertengahan", kekerapan: "3 hari seminggu (2 bawah, 1 atas)", tempoh: "50 hingga 60 minit", minggu: 12,
    jadual: ["Bawah A", "Rehat", "Atas", "Rehat", "Bawah B", "Kardio Santai", "Rehat"],
    pemakanan: "Makan pada paras keperluan tenaga harian atau tambahkan sedikit jika ingin punggung yang lebih besar; kurangkan sedikit jika ingin bentuk yang lebih langsing. Ambil protein sebanyak 1.6 hingga 2.0 g/kg.",
    kardio: "Capai 8,000 langkah sehari. Berjalan mendaki atau menaiki tangga memberikan manfaat tambahan kepada otot punggung.",
    progresi: "Tujahan Pinggul ialah senaman utama program ini. Sasarkan penambahan 2.5 hingga 5 kg setiap satu hingga dua minggu dengan kepitan punggung yang penuh.",
    nota: ["Otot punggung membesar dengan beban berat dan julat pergerakan yang penuh, bukan dengan ratusan ulangan yang ringan.", "Rasai otot punggung mengecut pada setiap ulangan. Jika paha atau belakang bawah lebih cepat letih, semak semula teknik anda."],
    hari: [
      { tajuk: "Bawah A", fokus: "Punggung (beban berat)", senaman: [
        ["Tujahan Pinggul", 4, "6–10", "2 min"], ["Angkat Mati Romania", 3, "8–10", "2 min"], ["Cangkung Pisah Bulgaria", 3, "8–10 s/k", "90 s"],
        ["Abduksi Pinggul", 3, "15–20", "45 s"], ["Angkat Tumit", 3, "12–15", "45 s"]] },
      { tajuk: "Atas", fokus: "Belakang, bahu, lengan", senaman: [
        ["Tarik Turun Lat", 3, "10–12", "90 s"], ["Tekan Dumbel Condong", 3, "8–12", "90 s"], ["Dayung Kabel Duduk", 3, "10–12", "75 s"],
        ["Angkat Sisi", 3, "12–15", "45 s"], ["Papan Hadapan", 3, "30–45 s", "45 s"]] },
      { tajuk: "Bawah B", fokus: "Punggung dan kuadrisep", senaman: [
        ["Cangkung Goblet", 4, "8–10", "90 s"], ["Tujahan Pinggul", 3, "12–15", "90 s"], ["Langkah Naik Bangku", 3, "10 s/k", "75 s"],
        ["Tendangan Belakang Kabel", 3, "12–15 s/k", "45 s"], ["Jambatan Gluteus", 2, "20", "45 s"]] },
    ],
  },
  {
    id: "langsing-tonus", nama: "Langsing dan Tegang (Wanita)",
    tagline: "Badan lebih tegang dan langsing tanpa menjadi terlalu berotot.",
    untuk: "Wanita yang menginginkan badan yang kelihatan lebih tegang, kuat dan langsing.",
    tahap: "Pemula", kekerapan: "3 hari seminggu", tempoh: "45 minit", minggu: 12,
    jadual: ["Hari A", "Rehat", "Hari B", "Kardio Santai", "Hari C", "Rehat", "Rehat"],
    pemakanan: "Kurangkan pengambilan sedikit, iaitu 200 hingga 400 kcal sehari, dengan protein sebanyak 1.6 hingga 2.0 g/kg. Pilih resepi tinggi protein daripada buku resepi BentukBadan.",
    kardio: "Capai 8,000 hingga 10,000 langkah sehari.",
    progresi: "Mulakan dengan beban yang dapat diangkat 12 kali dengan teknik yang betul. Tambahkan beban apabila had atas julat ulangan tercapai.",
    nota: ["Mitos: mengangkat beban menjadikan wanita berotot besar seperti ahli bina badan. Hakikatnya, wanita mempunyai paras testosteron yang jauh lebih rendah dan otot terbina dengan perlahan. Badan yang tegang ialah hasil gabungan otot yang terbentuk dan lemak yang berkurang.", "Latihan bebanan juga menguatkan tulang dan membantu mengurangkan risiko osteoporosis."],
    hari: [
      { tajuk: "Hari A", fokus: "Seluruh badan", senaman: [
        ["Cangkung Goblet", 3, "10–12", "90 s"], ["Tekan Tubi", 3, "6–12", "60 s"], ["Tarik Turun Lat", 3, "10–12", "75 s"],
        ["Tujahan Pinggul", 3, "10–12", "75 s"], ["Lunjur Silang Terlentang", 3, "8 s/k", "45 s"]] },
      { tajuk: "Hari B", fokus: "Seluruh badan", senaman: [
        ["Angkat Mati Romania", 3, "10–12", "90 s"], ["Tekan Atas Kepala", 3, "10–12", "75 s"], ["Dayung Kabel Duduk", 3, "10–12", "75 s"],
        ["Terjahan Berjalan", 3, "10 s/k", "75 s"], ["Papan Sisi", 3, "20–30 s s/k", "30 s"]] },
      { tajuk: "Hari C", fokus: "Seluruh badan", senaman: [
        ["Tekan Kaki", 3, "12–15", "90 s"], ["Tekan Dumbel Condong", 3, "10–12", "75 s"], ["Dayung Dumbel Sebelah Tangan", 3, "10–12 s/k", "60 s"],
        ["Jambatan Gluteus", 3, "15", "60 s"], ["Abduksi Pinggul", 3, "15–20", "45 s"], ["Papan Hadapan", 3, "30 s", "45 s"]] },
    ],
  },
  {
    id: "kuat-tegap", nama: "Kuat dan Tegap",
    tagline: "Bina kekuatan maksimum melalui senaman asas.",
    untuk: "Mereka yang ingin menjadi lebih kuat dan berbadan tegap. Program ini juga sesuai sebagai asas sebelum menjalani program Bina Otot.",
    tahap: "Pemula hingga pertengahan", kekerapan: "3 hari seminggu (A-B-A, kemudian B-A-B)", tempoh: "60 minit", minggu: 12,
    jadual: ["Hari A", "Rehat", "Hari B", "Rehat", "Hari A", "Rehat", "Rehat"],
    pemakanan: "Makan pada paras keperluan tenaga harian atau tambahkan sedikit, iaitu 100 hingga 300 kcal. Kekuatan sukar dibina sekiranya pengambilan kalori dikurangkan dengan banyak.",
    kardio: "Capai 7,000 langkah sehari. Satu sesi Kardio Santai seminggu adalah pilihan.",
    progresi: "Tambahkan 2.5 kg pada Cangkung Bar dan Angkat Mati, serta 1.25 hingga 2.5 kg pada Tekan Baring dan Tekan Atas Kepala, pada setiap sesi selagi semua set berjaya disempurnakan. Jika gagal tiga sesi berturut-turut, kurangkan beban sebanyak 10 peratus dan tingkatkan semula.",
    nota: ["Mulakan dengan beban yang ringan. Kemajuan yang pesat lazimnya berlaku dalam tempoh enam hingga lapan minggu pertama.", "Dapatkan bantuan penjaga (_spotter_) atau gunakan rak cangkung yang mempunyai penyokong keselamatan."],
    hari: [
      { tajuk: "Hari A", fokus: "Cangkung, tekan, dayung", senaman: [
        ["Cangkung Bar", 5, "5", "3 min"], ["Tekan Baring", 5, "5", "3 min"], ["Dayung Bar Membongkok", 5, "5", "2 min"],
        ["Tarik Naik", 3, "maks", "2 min"], ["Papan Hadapan", 3, "45 s", "60 s"]] },
      { tajuk: "Hari B", fokus: "Cangkung, tekan atas kepala, angkat mati", senaman: [
        ["Cangkung Bar", 5, "5", "3 min"], ["Tekan Atas Kepala", 5, "5", "3 min"], ["Angkat Mati", 1, "5", "–"],
        ["Tekan Palang Selari", 3, "8–10", "2 min"], ["Jinjing Petani", 3, "30 m", "90 s"]] },
    ],
  },
  {
    id: "tambah-berat", nama: "Kurus kepada Berisi",
    tagline: "Untuk mereka yang sukar menambah berat badan.",
    untuk: "Mereka yang bertubuh kurus, sukar menambah berat badan dan ingin badan yang lebih berisi dengan otot.",
    tahap: "Pemula", kekerapan: "3 hari seminggu", tempoh: "50 hingga 60 minit", minggu: 16,
    jadual: ["Hari A", "Rehat", "Hari B", "Rehat", "Hari C", "Rehat", "Rehat"],
    pemakanan: "Ambil 300 hingga 500 kcal melebihi keperluan tenaga harian, dengan sasaran kenaikan 0.25 hingga 0.5 kg seminggu. Makan empat hingga lima kali sehari serta tambahkan susu, kekacang dan nasi. Susu Kocak Kurma Berprotein dalam buku resepi amat membantu.",
    kardio: "Hadkan kardio kepada aktiviti berjalan biasa supaya kalori digunakan untuk membina otot.",
    progresi: "Tambahkan beban setiap minggu. Timbang berat badan setiap pagi dan kira purata mingguannya; jika tidak bertambah selama dua minggu, tambahkan 200 kcal sehari.",
    nota: ["Masalah utama golongan yang sukar menambah berat badan biasanya ialah makan yang tidak mencukupi, bukannya latihan.", "Sesi yang ringkas dengan senaman besar adalah lebih baik daripada sesi panjang yang membakar banyak kalori."],
    hari: [
      { tajuk: "Hari A", fokus: "Seluruh badan", senaman: [
        ["Cangkung Bar", 3, "8", "2–3 min"], ["Tekan Baring", 3, "8", "2 min"], ["Dayung Bar Membongkok", 3, "8", "2 min"],
        ["Lentur Bisep", 2, "12", "60 s"], ["Angkat Tumit", 3, "12–15", "60 s"]] },
      { tajuk: "Hari B", fokus: "Seluruh badan", senaman: [
        ["Angkat Mati", 3, "5", "3 min"], ["Tekan Atas Kepala", 3, "8", "2 min"], ["Tarik Turun Lat", 3, "10", "90 s"],
        ["Tekan Palang Selari", 2, "10", "90 s"], ["Tolak Bawah Trisep", 2, "12", "60 s"]] },
      { tajuk: "Hari C", fokus: "Seluruh badan", senaman: [
        ["Tekan Kaki", 3, "10", "2 min"], ["Tekan Dumbel Condong", 3, "10", "90 s"], ["Dayung Kabel Duduk", 3, "10", "90 s"],
        ["Lentur Tukul", 2, "12", "60 s"], ["Angkat Lutut Bergayut", 3, "10–12", "60 s"]] },
    ],
  },
  {
    id: "rumah", nama: "Di Rumah Tanpa Alatan",
    tagline: "Hanya berat badan, kerusi dan meja.",
    untuk: "Mereka yang tidak berkesempatan ke gimnasium, ingin berjimat, atau sering berada jauh dari rumah.",
    tahap: "Pemula hingga pertengahan", kekerapan: "3 hingga 4 hari seminggu", tempoh: "30 hingga 40 minit", minggu: 8,
    jadual: ["Bawah", "Atas", "Rehat", "Litar", "Bawah", "Atas", "Rehat"],
    pemakanan: "Sesuaikan dengan matlamat anda: kurangkan kalori untuk menurunkan lemak, atau tambahkan sedikit untuk membina otot.",
    kardio: "Capai 8,000 langkah sehari. Hari Litar sudah merangkumi latihan kardio.",
    progresi: "Tanpa beban, anda boleh maju dengan menambah ulangan, memperlahankan pergerakan (turun dalam tempoh tiga hingga empat saat), atau memilih variasi \"lebih sukar\" dalam Pustaka Senaman.",
    nota: ["Pastikan meja atau kerusi yang digunakan kukuh dan tidak beroda.", "Beg galas yang diisi buku atau botol air boleh dijadikan beban tambahan."],
    hari: [
      { tajuk: "Bawah", fokus: "Kaki dan punggung", senaman: [
        ["Cangkung Berat Badan", 4, "15–20", "60 s"], ["Cangkung Pisah Bulgaria", 3, "10–12 s/k", "60 s"], ["Jambatan Gluteus", 3, "15 s/k", "45 s"],
        ["Langkah Naik Bangku", 3, "12 s/k", "60 s"], ["Papan Hadapan", 3, "45 s", "45 s"]] },
      { tajuk: "Atas", fokus: "Tolak dan tarik", senaman: [
        ["Tekan Tubi", 4, "maks", "90 s"], ["Dayung Songsang", 4, "8–12", "90 s"], ["Tekan Tubi Pinggul Tinggi", 3, "6–10", "90 s"],
        ["Angkat Meniarap", 3, "12", "45 s"], ["Lunjur Silang Terlentang", 3, "8 s/k", "45 s"]] },
      { tajuk: "Litar", fokus: "40 s bersenam, 20 s rehat; 4 pusingan", senaman: [
        ["_Burpee_", 1, "40 s", "20 s"], ["Cangkung Berat Badan", 1, "40 s", "20 s"], ["Pendaki Gunung", 1, "40 s", "20 s"],
        ["Tekan Tubi", 1, "40 s", "20 s"], ["Lompat Bintang", 1, "40 s", "90 s"]] },
    ],
  },
  {
    id: "atletik", nama: "Atletik dan Stamina",
    tagline: "Kuat, pantas dan tahan lasak.",
    untuk: "Mereka yang aktif bersukan (futsal, badminton, larian) atau menginginkan badan yang cergas dan berfungsi dengan baik.",
    tahap: "Pertengahan", kekerapan: "4 hari seminggu", tempoh: "45 hingga 60 minit", minggu: 8,
    jadual: ["Kekuatan A", "Kardio Selang", "Rehat", "Kekuatan B", "Litar", "Kardio Santai", "Rehat"],
    pemakanan: "Makan pada paras keperluan tenaga harian. Pastikan pengambilan karbohidrat mencukupi (nasi, oat, ubi) sebelum sesi selang dan litar.",
    kardio: "Sesi Kardio Selang dan Litar sudah termasuk dalam program, di samping satu sesi Kardio Santai selama 30 hingga 45 minit.",
    progresi: "Tambahkan beban bagi senaman kekuatan apabila semua set berjaya disempurnakan. Bagi Kardio Selang, tambahkan satu pusingan setiap minggu sehingga mencapai sepuluh pusingan.",
    nota: ["Jangan lakukan sesi Kardio Selang sehari sebelum perlawanan atau sesi latihan kaki yang berat.", "Bina asas larian terlebih dahulu jika anda belum mampu berlari selama 20 minit tanpa henti."],
    hari: [
      { tajuk: "Kekuatan A", fokus: "Kaki dan tarikan", senaman: [
        ["Cangkung Bar", 4, "5", "2–3 min"], ["Tarik Naik", 4, "6–8", "2 min"], ["Tekan Atas Kepala", 3, "6", "2 min"],
        ["Jinjing Petani", 4, "30 m", "90 s"]] },
      { tajuk: "Kardio Selang", fokus: "Basikal statik, mesin dayung atau larian", senaman: [
        ["Kardio Selang", 8, "30 s pantas", "90 s perlahan"]] },
      { tajuk: "Kekuatan B", fokus: "Bongkok pinggul dan tolakan", senaman: [
        ["Angkat Mati", 3, "5", "3 min"], ["Tekan Baring", 4, "6", "2 min"], ["Dayung Dumbel Sebelah Tangan", 3, "10 s/k", "75 s"],
        ["Hayunan _Kettlebell_", 4, "15", "60 s"]] },
      { tajuk: "Litar", fokus: "5 pusingan; rehat 90 s antara pusingan", senaman: [
        ["_Burpee_", 1, "10", "–"], ["Hayunan _Kettlebell_", 1, "15", "–"], ["Pendaki Gunung", 1, "20 s/k", "–"],
        ["Langkah Naik Bangku", 1, "10 s/k", "–"], ["Jinjing Petani", 1, "30 m", "90 s"]] },
    ],
  },
  {
    id: "pemula-40", nama: "Pemula Mutlak dan Usia 40 Tahun ke Atas",
    tagline: "Mulakan dengan selamat; bina tabiat terlebih dahulu.",
    untuk: "Mereka yang tidak pernah bersenam, berusia 40 tahun ke atas, atau kembali bersenam selepas kecederaan (dengan kebenaran doktor).",
    tahap: "Pemula mutlak", kekerapan: "2 hingga 3 hari seminggu", tempoh: "30 hingga 40 minit", minggu: 8,
    jadual: ["Hari A", "Berjalan 20 minit", "Rehat", "Hari B", "Berjalan 20 minit", "Hari A (pilihan)", "Rehat"],
    pemakanan: "Mulakan dengan satu perubahan: tambahkan satu sumber protein dalam setiap hidangan dan kurangkan minuman manis.",
    kardio: "Mulakan dengan 5,000 langkah sehari dan tambahkan 500 langkah setiap minggu sehingga mencapai 8,000 langkah.",
    progresi: "Empat minggu pertama: dua set bagi setiap senaman. Minggu kelima hingga kelapan: tiga set. Selepas lapan minggu, beralih kepada program Rekomposisi Badan atau Langsing dan Tegang.",
    nota: ["Kekalkan intensiti sederhana: anda sepatutnya masih mampu membuat tiga hingga empat ulangan lagi pada akhir setiap set.", "Dapatkan nasihat doktor terlebih dahulu jika anda menghidap tekanan darah tinggi, penyakit jantung, diabetes atau masalah sendi."],
    hari: [
      { tajuk: "Hari A", fokus: "Seluruh badan (mesin)", senaman: [
        ["Tekan Kaki", 2, "12", "90 s"], ["Tarik Turun Lat", 2, "12", "90 s"], ["Tekan Dumbel Condong", 2, "12", "90 s"],
        ["Jambatan Gluteus", 2, "12", "60 s"], ["Lunjur Silang Terlentang", 2, "6 s/k", "60 s"]] },
      { tajuk: "Hari B", fokus: "Seluruh badan (berat badan dan dumbel)", senaman: [
        ["Cangkung Goblet", 2, "10", "90 s"], ["Dayung Dumbel Sebelah Tangan", 2, "12 s/k", "60 s"], ["Tekan Tubi", 2, "8–10", "60 s"],
        ["Langkah Naik Bangku", 2, "8 s/k", "60 s"], ["Papan Sisi", 2, "15–20 s s/k", "45 s"]] },
    ],
  },
];
