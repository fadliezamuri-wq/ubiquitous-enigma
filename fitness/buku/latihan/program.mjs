// Program latihan mengikut target bentuk badan.
// senaman: [nama dalam pustaka, set, ulangan, rehat]
// "s/k" = setiap kaki/sisi, "maks" = sebanyak mungkin dengan teknik yang baik (simpan 1 hingga 2 ulangan)

export const PROGRAM = [
  {
    id: "turun-lemak", nama: "Turun Lemak", ikon: "🔥",
    tagline: "Bakar lemak seluruh badan tanpa kehilangan otot.",
    untuk: "Sesiapa yang mahu menurunkan berat badan dan lemak badan secara keseluruhan.",
    tahap: "Pemula hingga pertengahan", kekerapan: "3 hari bebanan + 2 hari kardio", tempoh: "45 hingga 60 minit", minggu: 12,
    jadual: ["Hari A", "Kardio Santai", "Hari B", "Rehat", "Hari C", "Kardio Santai", "Rehat"],
    pemakanan: "Defisit 300 hingga 500 kcal sehari, protein 1.8 hingga 2.2 g/kg berat badan. Sasaran turun 0.5 hingga 1% berat badan seminggu.",
    kardio: "8,000 hingga 10,000 langkah sehari, ditambah 2 sesi Kardio Santai (30 hingga 45 minit).",
    progresi: "Apabila semua set mencapai had atas ulangan, tambah 2.5 kg (bawah badan) atau 1 hingga 2 kg (atas badan) pada sesi berikutnya. Kekalkan beban walaupun berat badan turun; inilah yang mengekalkan otot.",
    nota: ["Latihan bebanan memberitahu badan untuk menyimpan otot ketika defisit kalori.", "Finisher di akhir sesi adalah pilihan. Langkau jika terlalu letih."],
    hari: [
      { tajuk: "Hari A", fokus: "Seluruh badan", senaman: [
        ["Goblet Squat", 3, "10–12", "90 s"], ["Tekan Tubi", 3, "8–15", "60 s"], ["Dumbbell Row", 3, "10–12 s/k", "60 s"],
        ["Romanian Deadlift", 3, "10–12", "90 s"], ["Plank", 3, "30–45 s", "45 s"], ["Kettlebell Swing", 5, "15", "30 s"]] },
      { tajuk: "Hari B", fokus: "Seluruh badan", senaman: [
        ["Leg Press", 3, "12–15", "90 s"], ["Incline Dumbbell Press", 3, "10–12", "75 s"], ["Lat Pulldown", 3, "10–12", "75 s"],
        ["Lunges Berjalan", 3, "10 s/k", "75 s"], ["Dead Bug", 3, "8 s/k", "45 s"], ["Mountain Climber", 6, "20 s", "40 s"]] },
      { tajuk: "Hari C", fokus: "Seluruh badan", senaman: [
        ["Squat Bar", 3, "8–10", "2 min"], ["Overhead Press", 3, "8–10", "90 s"], ["Seated Cable Row", 3, "10–12", "75 s"],
        ["Hip Thrust", 3, "10–12", "90 s"], ["Side Plank", 3, "30 s s/k", "30 s"], ["Burpee", 5, "8–10", "45 s"]] },
    ],
  },
  {
    id: "bina-otot", nama: "Bina Otot (Sado)", ikon: "💪",
    tagline: "Tambah saiz otot seluruh badan dengan program Atas/Bawah.",
    untuk: "Lelaki atau wanita yang sudah biasa ke gim sekurang-kurangnya 3 bulan dan mahu otot lebih besar.",
    tahap: "Pertengahan", kekerapan: "4 hari seminggu", tempoh: "60 hingga 75 minit", minggu: 12,
    jadual: ["Atas A", "Bawah A", "Rehat", "Atas B", "Bawah B", "Rehat", "Rehat"],
    pemakanan: "Lebihan 200 hingga 300 kcal sehari, protein 1.6 hingga 2.2 g/kg. Sasaran naik 0.25 hingga 0.5% berat badan seminggu.",
    kardio: "7,000 hingga 10,000 langkah sehari untuk kesihatan jantung. Kardio tambahan tidak diwajibkan.",
    progresi: "Gunakan progresi berganda: kekalkan beban sehingga semua set mencapai had atas ulangan, kemudian tambah beban. Setiap 6 minggu, ambil satu minggu ringan (deload) dengan separuh bilangan set.",
    nota: ["Henti setiap set dengan 1 hingga 2 ulangan berbaki (RIR 1–2).", "Senaman utama (pertama dalam senarai) perlukan rehat lebih lama."],
    hari: [
      { tajuk: "Atas A", fokus: "Dada, belakang, bahu, lengan", senaman: [
        ["Bench Press", 4, "6–8", "2–3 min"], ["Barbell Row", 4, "6–8", "2 min"], ["Overhead Press", 3, "8–10", "2 min"],
        ["Lat Pulldown", 3, "10–12", "90 s"], ["Lateral Raise", 3, "12–15", "60 s"], ["Bicep Curl", 3, "10–12", "60 s"], ["Triceps Pushdown", 3, "10–12", "60 s"]] },
      { tajuk: "Bawah A", fokus: "Kuadrisep, hamstring, betis", senaman: [
        ["Squat Bar", 4, "6–8", "2–3 min"], ["Romanian Deadlift", 3, "8–10", "2 min"], ["Leg Press", 3, "10–12", "90 s"],
        ["Leg Curl", 3, "10–12", "60 s"], ["Calf Raise", 4, "10–15", "60 s"], ["Hanging Knee Raise", 3, "10–15", "60 s"]] },
      { tajuk: "Atas B", fokus: "Dada atas, lat, lengan", senaman: [
        ["Incline Dumbbell Press", 4, "8–10", "2 min"], ["Pull-up", 4, "6–10", "2 min"], ["Seated Cable Row", 3, "10–12", "90 s"],
        ["Dips", 3, "8–12", "90 s"], ["Face Pull", 3, "15", "60 s"], ["Hammer Curl", 3, "10–12", "60 s"], ["Overhead Triceps Extension", 3, "10–12", "60 s"]] },
      { tajuk: "Bawah B", fokus: "Punggung, hamstring, kuadrisep", senaman: [
        ["Deadlift", 3, "5", "3 min"], ["Bulgarian Split Squat", 3, "8–10 s/k", "90 s"], ["Hip Thrust", 3, "8–12", "90 s"],
        ["Leg Extension", 3, "12–15", "60 s"], ["Calf Raise", 4, "12–15", "60 s"], ["Cable Crunch", 3, "12–15", "60 s"]] },
    ],
  },
  {
    id: "rekomposisi", nama: "Rekomposisi Badan", ikon: "⚖️",
    tagline: "Turun lemak dan naik otot serentak.",
    untuk: "Pemula, atau mereka yang kembali bersenam selepas lama berhenti. Berat badan mungkin kekal tetapi bentuk badan berubah.",
    tahap: "Pemula", kekerapan: "3 hari seminggu (A-B-A, kemudian B-A-B)", tempoh: "45 hingga 60 minit", minggu: 16,
    jadual: ["Hari A", "Rehat", "Hari B", "Rehat", "Hari A", "Kardio Santai", "Rehat"],
    pemakanan: "Makan pada paras TDEE atau defisit kecil (0 hingga 250 kcal). Protein tinggi 2.0 hingga 2.2 g/kg adalah kunci rekomposisi.",
    kardio: "8,000 langkah sehari dan satu sesi Kardio Santai seminggu.",
    progresi: "Tambah satu ulangan atau sedikit beban setiap minggu. Ukur lilit pinggang dan ambil gambar setiap 4 minggu kerana penimbang mungkin tidak banyak berubah.",
    nota: ["Rekomposisi paling berkesan untuk pemula dan mereka yang mempunyai lemak badan lebih tinggi.", "Tidur 7 hingga 9 jam sama penting dengan latihan."],
    hari: [
      { tajuk: "Hari A", fokus: "Seluruh badan (squat & tekan)", senaman: [
        ["Goblet Squat", 3, "8–12", "90 s"], ["Bench Press", 3, "8–10", "2 min"], ["Lat Pulldown", 3, "10–12", "90 s"],
        ["Hip Thrust", 3, "10–12", "90 s"], ["Lateral Raise", 2, "12–15", "60 s"], ["Plank", 3, "30–45 s", "45 s"]] },
      { tajuk: "Hari B", fokus: "Seluruh badan (hinge & tarik)", senaman: [
        ["Romanian Deadlift", 3, "8–10", "2 min"], ["Overhead Press", 3, "8–10", "90 s"], ["Seated Cable Row", 3, "10–12", "90 s"],
        ["Step-up", 3, "10 s/k", "75 s"], ["Bicep Curl", 2, "10–12", "60 s"], ["Dead Bug", 3, "8 s/k", "45 s"]] },
    ],
  },
  {
    id: "perut-rata", nama: "Perut Rata & Pinggang Ramping", ikon: "🎯",
    tagline: "Kurangkan lemak perut dengan cara yang betul.",
    untuk: "Sesiapa yang mahu perut lebih rata, pinggang lebih kecil dan teras yang kuat.",
    tahap: "Pemula hingga pertengahan", kekerapan: "3 hari bebanan + 2 litar teras pendek", tempoh: "45 minit (litar teras 10 minit)", minggu: 12,
    jadual: ["Hari A + Litar Teras", "Kardio Santai", "Hari B", "Rehat", "Hari C + Litar Teras", "Kardio Santai", "Rehat"],
    pemakanan: "Defisit 300 hingga 500 kcal. Kurangkan minuman manis, kuih dan makanan bergoreng kerana inilah sumber kalori tersembunyi yang paling besar.",
    kardio: "10,000 langkah sehari. Berjalan selepas makan selama 10 hingga 15 minit membantu kawalan gula darah.",
    progresi: "Tambah 5 saat pada setiap plank setiap minggu, dan tambah beban pada senaman utama apabila mencapai had atas ulangan.",
    nota: ["Penting: lemak tidak boleh dibakar di satu tempat sahaja. Sit-up tidak membakar lemak perut. Lemak perut turun apabila lemak badan keseluruhan turun.", "Latihan teras menjadikan otot perut lebih kuat dan postur lebih baik, jadi perut kelihatan lebih rata.", "Lilit pinggang ialah ukuran kemajuan yang lebih baik daripada berat badan."],
    hari: [
      { tajuk: "Hari A", fokus: "Seluruh badan", senaman: [
        ["Goblet Squat", 3, "10–12", "90 s"], ["Dumbbell Row", 3, "10–12 s/k", "60 s"], ["Tekan Tubi", 3, "8–15", "60 s"],
        ["Romanian Deadlift", 3, "10–12", "90 s"], ["Farmer's Carry", 3, "30 m", "60 s"]] },
      { tajuk: "Hari B", fokus: "Seluruh badan", senaman: [
        ["Leg Press", 3, "12–15", "90 s"], ["Lat Pulldown", 3, "10–12", "75 s"], ["Incline Dumbbell Press", 3, "10–12", "75 s"],
        ["Hip Thrust", 3, "10–12", "90 s"], ["Kettlebell Swing", 4, "15", "45 s"]] },
      { tajuk: "Hari C", fokus: "Seluruh badan", senaman: [
        ["Squat Bar", 3, "8–10", "2 min"], ["Seated Cable Row", 3, "10–12", "75 s"], ["Overhead Press", 3, "8–10", "90 s"],
        ["Lunges Berjalan", 3, "10 s/k", "75 s"], ["Mountain Climber", 5, "20 s", "40 s"]] },
      { tajuk: "Litar Teras", fokus: "10 minit, 2 hingga 3 pusingan", senaman: [
        ["Dead Bug", 1, "8 s/k", "15 s"], ["Pallof Press", 1, "10 s/k", "15 s"], ["Side Plank", 1, "30 s s/k", "15 s"],
        ["Hanging Knee Raise", 1, "10–12", "15 s"], ["Plank", 1, "45 s", "60 s"]] },
    ],
  },
  {
    id: "bentuk-v", nama: "Badan Bentuk V", ikon: "🔺",
    tagline: "Bahu lebar, belakang lebar, pinggang kelihatan kecil.",
    untuk: "Lelaki atau wanita yang mahu bahagian atas badan kelihatan lebih lebar dan tegap.",
    tahap: "Pertengahan", kekerapan: "4 hari seminggu", tempoh: "60 minit", minggu: 12,
    jadual: ["Tarik", "Tolak", "Rehat", "Kaki", "Atas V", "Rehat", "Rehat"],
    pemakanan: "Pada paras TDEE atau lebihan kecil 100 hingga 200 kcal. Jika lemak perut masih banyak, jalankan Turun Lemak dahulu kerana pinggang kecil bergantung pada lemak badan rendah.",
    kardio: "8,000 langkah sehari.",
    progresi: "Fokus untuk menambah ulangan pull-up dan beban lateral raise. Lateral raise memberi kesan terbesar pada kelebaran bahu.",
    nota: ["Bentuk V datang daripada otot lat dan bahu sisi yang besar, serta pinggang yang tidak berlemak.", "Elakkan beban berat pada senaman oblik jika matlamat ialah pinggang kecil; latihan anti-putaran seperti Pallof Press sudah memadai."],
    hari: [
      { tajuk: "Tarik", fokus: "Lat, belakang, bisep", senaman: [
        ["Pull-up", 4, "6–10", "2 min"], ["Barbell Row", 3, "8", "2 min"], ["Lat Pulldown", 3, "10–12", "90 s"],
        ["Face Pull", 3, "15", "60 s"], ["Bicep Curl", 3, "10–12", "60 s"]] },
      { tajuk: "Tolak", fokus: "Bahu, dada, trisep", senaman: [
        ["Overhead Press", 4, "6–8", "2–3 min"], ["Incline Dumbbell Press", 3, "8–10", "2 min"], ["Lateral Raise", 4, "12–20", "60 s"],
        ["Dips", 3, "8–12", "90 s"], ["Triceps Pushdown", 3, "12", "60 s"]] },
      { tajuk: "Kaki", fokus: "Kaki & teras", senaman: [
        ["Squat Bar", 3, "6–8", "2–3 min"], ["Romanian Deadlift", 3, "8–10", "2 min"], ["Leg Curl", 3, "12", "60 s"],
        ["Calf Raise", 3, "15", "60 s"], ["Hanging Knee Raise", 3, "12", "60 s"]] },
      { tajuk: "Atas V", fokus: "Kelebaran belakang & bahu", senaman: [
        ["Lat Pulldown", 3, "10–12", "90 s"], ["Dumbbell Row", 3, "10–12 s/k", "75 s"], ["Lateral Raise", 4, "15–20", "45 s"],
        ["Rear Delt Fly", 3, "15–20", "45 s"], ["Cable Fly", 3, "12–15", "60 s"], ["Pallof Press", 3, "10 s/k", "45 s"]] },
    ],
  },
  {
    id: "dada-lengan", nama: "Dada Bidang & Lengan Besar", ikon: "🦾",
    tagline: "Tumpuan pada dada, bahu dan lengan.",
    untuk: "Mereka yang mahu dada lebih tebal dan lengan lebih besar, tanpa mengabaikan kaki.",
    tahap: "Pertengahan", kekerapan: "4 hari seminggu", tempoh: "60 minit", minggu: 10,
    jadual: ["Dada & Trisep", "Belakang & Bisep", "Rehat", "Kaki & Teras", "Dada, Bahu & Lengan", "Rehat", "Rehat"],
    pemakanan: "Lebihan 200 hingga 300 kcal, protein 1.6 hingga 2.2 g/kg. Lengan tidak akan membesar jika berat badan tidak naik sedikit.",
    kardio: "7,000 hingga 10,000 langkah sehari.",
    progresi: "Senaman lengan dilatih dua kali seminggu. Tambah satu ulangan setiap minggu; tambah beban selepas mencapai had atas.",
    nota: ["Trisep membentuk kira-kira dua pertiga saiz lengan atas, jadi jangan latih bisep sahaja.", "Jangan langkau hari kaki. Latihan kaki yang berat membantu postur dan kekuatan keseluruhan."],
    hari: [
      { tajuk: "Dada & Trisep", fokus: "Tolak berat", senaman: [
        ["Bench Press", 4, "6–8", "2–3 min"], ["Incline Dumbbell Press", 3, "8–10", "2 min"], ["Dips", 3, "8–12", "90 s"],
        ["Cable Fly", 3, "12–15", "60 s"], ["Overhead Triceps Extension", 3, "10–12", "60 s"]] },
      { tajuk: "Belakang & Bisep", fokus: "Tarik", senaman: [
        ["Pull-up", 4, "6–10", "2 min"], ["Barbell Row", 3, "8–10", "2 min"], ["Seated Cable Row", 3, "10–12", "90 s"],
        ["Bicep Curl", 3, "10–12", "60 s"], ["Hammer Curl", 3, "10–12", "60 s"]] },
      { tajuk: "Kaki & Teras", fokus: "Bawah badan", senaman: [
        ["Squat Bar", 4, "6–8", "2–3 min"], ["Romanian Deadlift", 3, "8–10", "2 min"], ["Leg Press", 3, "10–12", "90 s"],
        ["Calf Raise", 3, "12–15", "60 s"], ["Cable Crunch", 3, "12–15", "60 s"]] },
      { tajuk: "Dada, Bahu & Lengan", fokus: "Isipadu", senaman: [
        ["Incline Dumbbell Press", 3, "10–12", "90 s"], ["Overhead Press", 3, "8–10", "2 min"], ["Lateral Raise", 4, "12–15", "60 s"],
        ["Tekan Tubi", 2, "maks", "90 s"], ["Bicep Curl", 3, "12–15", "45 s"], ["Triceps Pushdown", 3, "12–15", "45 s"]] },
    ],
  },
  {
    id: "punggung-paha", nama: "Punggung & Paha Berbentuk", ikon: "🍑",
    tagline: "Punggung lebih bulat dan padat, paha lebih tegang.",
    untuk: "Wanita atau lelaki yang mahu membentuk punggung dan bahagian bawah badan.",
    tahap: "Pemula hingga pertengahan", kekerapan: "3 hari seminggu (2 bawah, 1 atas)", tempoh: "50 hingga 60 minit", minggu: 12,
    jadual: ["Bawah A", "Rehat", "Atas", "Rehat", "Bawah B", "Kardio Santai", "Rehat"],
    pemakanan: "TDEE atau lebihan kecil jika mahu punggung lebih besar; defisit kecil jika mahu lebih langsing. Protein 1.6 hingga 2.0 g/kg.",
    kardio: "8,000 langkah sehari. Berjalan mendaki atau naik tangga adalah bonus untuk punggung.",
    progresi: "Hip Thrust ialah senaman utama. Sasarkan menambah 2.5 hingga 5 kg setiap 1 hingga 2 minggu dengan kepit punggung yang penuh.",
    nota: ["Otot punggung membesar dengan beban berat dan julat penuh, bukan dengan ratusan ulangan ringan.", "Rasakan punggung mengecut pada setiap ulangan; jika paha atau belakang bawah lebih penat, semak teknik."],
    hari: [
      { tajuk: "Bawah A", fokus: "Punggung berat", senaman: [
        ["Hip Thrust", 4, "6–10", "2 min"], ["Romanian Deadlift", 3, "8–10", "2 min"], ["Bulgarian Split Squat", 3, "8–10 s/k", "90 s"],
        ["Hip Abduction", 3, "15–20", "45 s"], ["Calf Raise", 3, "12–15", "45 s"]] },
      { tajuk: "Atas", fokus: "Belakang, bahu, lengan", senaman: [
        ["Lat Pulldown", 3, "10–12", "90 s"], ["Incline Dumbbell Press", 3, "8–12", "90 s"], ["Seated Cable Row", 3, "10–12", "75 s"],
        ["Lateral Raise", 3, "12–15", "45 s"], ["Plank", 3, "30–45 s", "45 s"]] },
      { tajuk: "Bawah B", fokus: "Punggung & kuadrisep", senaman: [
        ["Goblet Squat", 4, "8–10", "90 s"], ["Hip Thrust", 3, "12–15", "90 s"], ["Step-up", 3, "10 s/k", "75 s"],
        ["Cable Kickback", 3, "12–15 s/k", "45 s"], ["Glute Bridge", 2, "20", "45 s"]] },
    ],
  },
  {
    id: "langsing-tonus", nama: "Langsing & Tonus (Wanita)", ikon: "🌸",
    tagline: "Badan lebih tegang dan langsing tanpa menjadi terlalu berotot.",
    untuk: "Wanita yang mahu badan kelihatan lebih tegang, kuat dan langsing.",
    tahap: "Pemula", kekerapan: "3 hari seminggu", tempoh: "45 minit", minggu: 12,
    jadual: ["Hari A", "Rehat", "Hari B", "Kardio Santai", "Hari C", "Rehat", "Rehat"],
    pemakanan: "Defisit kecil 200 hingga 400 kcal, protein 1.6 hingga 2.0 g/kg. Pilih resepi tinggi protein daripada buku resepi BentukBadan.",
    kardio: "8,000 hingga 10,000 langkah sehari.",
    progresi: "Mulakan dengan beban yang boleh diangkat 12 kali dengan baik. Tambah beban apabila mencapai had atas ulangan.",
    nota: ["Mitos: angkat beban menjadikan wanita besar seperti ahli bina badan. Hakikatnya, wanita mempunyai jauh lebih sedikit testosteron, dan otot bina perlahan. Badan 'tonus' ialah otot yang ada ditambah lemak yang kurang.", "Latihan bebanan juga menguatkan tulang dan membantu mengurangkan risiko osteoporosis."],
    hari: [
      { tajuk: "Hari A", fokus: "Seluruh badan", senaman: [
        ["Goblet Squat", 3, "10–12", "90 s"], ["Tekan Tubi", 3, "6–12", "60 s"], ["Lat Pulldown", 3, "10–12", "75 s"],
        ["Hip Thrust", 3, "10–12", "75 s"], ["Dead Bug", 3, "8 s/k", "45 s"]] },
      { tajuk: "Hari B", fokus: "Seluruh badan", senaman: [
        ["Romanian Deadlift", 3, "10–12", "90 s"], ["Overhead Press", 3, "10–12", "75 s"], ["Seated Cable Row", 3, "10–12", "75 s"],
        ["Lunges Berjalan", 3, "10 s/k", "75 s"], ["Side Plank", 3, "20–30 s s/k", "30 s"]] },
      { tajuk: "Hari C", fokus: "Seluruh badan", senaman: [
        ["Leg Press", 3, "12–15", "90 s"], ["Incline Dumbbell Press", 3, "10–12", "75 s"], ["Dumbbell Row", 3, "10–12 s/k", "60 s"],
        ["Glute Bridge", 3, "15", "60 s"], ["Hip Abduction", 3, "15–20", "45 s"], ["Plank", 3, "30 s", "45 s"]] },
    ],
  },
  {
    id: "kuat-tegap", nama: "Kuat & Tegap", ikon: "🏋️",
    tagline: "Bina kekuatan maksimum pada senaman asas.",
    untuk: "Mereka yang mahu lebih kuat dan berbadan tegap. Sesuai sebagai asas sebelum program bina otot.",
    tahap: "Pemula hingga pertengahan", kekerapan: "3 hari seminggu (A-B-A, kemudian B-A-B)", tempoh: "60 minit", minggu: 12,
    jadual: ["Hari A", "Rehat", "Hari B", "Rehat", "Hari A", "Rehat", "Rehat"],
    pemakanan: "TDEE atau lebihan kecil 100 hingga 300 kcal. Kekuatan sukar dibina dalam defisit kalori yang besar.",
    kardio: "7,000 langkah sehari dan satu sesi Kardio Santai seminggu (pilihan).",
    progresi: "Tambah 2.5 kg pada Squat Bar dan Deadlift serta 1.25 hingga 2.5 kg pada Bench Press dan Overhead Press setiap sesi selagi semua set berjaya. Jika gagal tiga sesi berturut-turut, kurangkan beban 10% dan naik semula.",
    nota: ["Mulakan dengan beban yang ringan; kemajuan pantas akan datang dalam 6 hingga 8 minggu pertama.", "Gunakan rakan penjaga (spotter) atau rak squat dengan penyokong keselamatan."],
    hari: [
      { tajuk: "Hari A", fokus: "Squat, tekan, row", senaman: [
        ["Squat Bar", 5, "5", "3 min"], ["Bench Press", 5, "5", "3 min"], ["Barbell Row", 5, "5", "2 min"],
        ["Pull-up", 3, "maks", "2 min"], ["Plank", 3, "45 s", "60 s"]] },
      { tajuk: "Hari B", fokus: "Squat, tekan atas, deadlift", senaman: [
        ["Squat Bar", 5, "5", "3 min"], ["Overhead Press", 5, "5", "3 min"], ["Deadlift", 1, "5", "–"],
        ["Dips", 3, "8–10", "2 min"], ["Farmer's Carry", 3, "30 m", "90 s"]] },
    ],
  },
  {
    id: "tambah-berat", nama: "Kurus ke Berisi", ikon: "📈",
    tagline: "Untuk yang susah naik berat badan (hardgainer).",
    untuk: "Mereka yang kurus, sukar naik berat dan mahu badan lebih berisi dengan otot.",
    tahap: "Pemula", kekerapan: "3 hari seminggu", tempoh: "50 hingga 60 minit", minggu: 16,
    jadual: ["Hari A", "Rehat", "Hari B", "Rehat", "Hari C", "Rehat", "Rehat"],
    pemakanan: "Lebihan 300 hingga 500 kcal, sasaran naik 0.25 hingga 0.5 kg seminggu. Makan 4 hingga 5 kali sehari, tambah susu, kacang dan nasi. Shake Kurma Susu dalam buku resepi sangat membantu.",
    kardio: "Hadkan kardio kepada berjalan biasa supaya kalori digunakan untuk membina otot.",
    progresi: "Tambah beban setiap minggu. Timbang badan setiap pagi dan ambil purata mingguan; jika tidak naik selama 2 minggu, tambah 200 kcal sehari.",
    nota: ["Masalah utama hardgainer biasanya ialah makan tidak cukup, bukan latihan.", "Sesi ringkas dengan senaman besar lebih baik daripada sesi panjang yang membakar kalori."],
    hari: [
      { tajuk: "Hari A", fokus: "Seluruh badan", senaman: [
        ["Squat Bar", 3, "8", "2–3 min"], ["Bench Press", 3, "8", "2 min"], ["Barbell Row", 3, "8", "2 min"],
        ["Bicep Curl", 2, "12", "60 s"], ["Calf Raise", 3, "12–15", "60 s"]] },
      { tajuk: "Hari B", fokus: "Seluruh badan", senaman: [
        ["Deadlift", 3, "5", "3 min"], ["Overhead Press", 3, "8", "2 min"], ["Lat Pulldown", 3, "10", "90 s"],
        ["Dips", 2, "10", "90 s"], ["Triceps Pushdown", 2, "12", "60 s"]] },
      { tajuk: "Hari C", fokus: "Seluruh badan", senaman: [
        ["Leg Press", 3, "10", "2 min"], ["Incline Dumbbell Press", 3, "10", "90 s"], ["Seated Cable Row", 3, "10", "90 s"],
        ["Hammer Curl", 2, "12", "60 s"], ["Hanging Knee Raise", 3, "10–12", "60 s"]] },
    ],
  },
  {
    id: "rumah", nama: "Di Rumah Tanpa Alat", ikon: "🏠",
    tagline: "Hanya berat badan, kerusi dan meja.",
    untuk: "Mereka yang tiada masa atau wang untuk ke gim, atau sering berjalan jauh dari rumah.",
    tahap: "Pemula hingga pertengahan", kekerapan: "3 hingga 4 hari seminggu", tempoh: "30 hingga 40 minit", minggu: 8,
    jadual: ["Bawah", "Atas", "Rehat", "Litar", "Bawah", "Atas", "Rehat"],
    pemakanan: "Ikut matlamat anda: defisit untuk turun lemak, lebihan kecil untuk otot.",
    kardio: "8,000 langkah sehari. Hari Litar sudah merangkumi kardio.",
    progresi: "Tanpa beban, maju dengan menambah ulangan, memperlahankan pergerakan (turun 3 hingga 4 saat), atau memilih variasi 'sukar' dalam pustaka senaman.",
    nota: ["Pastikan meja atau kerusi kukuh dan tidak beroda sebelum digunakan.", "Beg galas berisi buku atau botol air boleh dijadikan beban tambahan."],
    hari: [
      { tajuk: "Bawah", fokus: "Kaki & punggung", senaman: [
        ["Squat Badan", 4, "15–20", "60 s"], ["Bulgarian Split Squat", 3, "10–12 s/k", "60 s"], ["Glute Bridge", 3, "15 s/k", "45 s"],
        ["Step-up", 3, "12 s/k", "60 s"], ["Plank", 3, "45 s", "45 s"]] },
      { tajuk: "Atas", fokus: "Tolak & tarik", senaman: [
        ["Tekan Tubi", 4, "maks", "90 s"], ["Inverted Row", 4, "8–12", "90 s"], ["Pike Push-up", 3, "6–10", "90 s"],
        ["Superman", 3, "12", "45 s"], ["Dead Bug", 3, "8 s/k", "45 s"]] },
      { tajuk: "Litar", fokus: "40 s kerja / 20 s rehat, 4 pusingan", senaman: [
        ["Burpee", 1, "40 s", "20 s"], ["Squat Badan", 1, "40 s", "20 s"], ["Mountain Climber", 1, "40 s", "20 s"],
        ["Tekan Tubi", 1, "40 s", "20 s"], ["Jumping Jack", 1, "40 s", "90 s"]] },
    ],
  },
  {
    id: "atletik", nama: "Atletik & Stamina", ikon: "⚡",
    tagline: "Kuat, laju dan tahan lama.",
    untuk: "Mereka yang bermain sukan (futsal, badminton, larian) atau mahu badan yang cergas dan berfungsi.",
    tahap: "Pertengahan", kekerapan: "4 hari seminggu", tempoh: "45 hingga 60 minit", minggu: 8,
    jadual: ["Kekuatan A", "Kardio Selang", "Rehat", "Kekuatan B", "Litar", "Kardio Santai", "Rehat"],
    pemakanan: "Pada paras TDEE. Karbohidrat yang cukup (nasi, oat, ubi) sebelum sesi selang dan litar.",
    kardio: "Sesi Kardio Selang dan Litar sudah termasuk dalam program, serta satu sesi Kardio Santai 30 hingga 45 minit.",
    progresi: "Tambah beban pada senaman kekuatan apabila semua set berjaya. Untuk Kardio Selang, tambah satu pusingan setiap minggu sehingga 10 pusingan.",
    nota: ["Jangan buat sesi Kardio Selang sehari sebelum perlawanan atau sesi kaki yang berat.", "Bina asas larian dahulu jika anda belum boleh berlari 20 minit tanpa henti."],
    hari: [
      { tajuk: "Kekuatan A", fokus: "Kaki & tarik", senaman: [
        ["Squat Bar", 4, "5", "2–3 min"], ["Pull-up", 4, "6–8", "2 min"], ["Overhead Press", 3, "6", "2 min"],
        ["Farmer's Carry", 4, "30 m", "90 s"]] },
      { tajuk: "Kardio Selang", fokus: "Basikal statik, mesin dayung atau lari", senaman: [
        ["Kardio Selang (HIIT)", 8, "30 s laju", "90 s perlahan"]] },
      { tajuk: "Kekuatan B", fokus: "Hinge & tolak", senaman: [
        ["Deadlift", 3, "5", "3 min"], ["Bench Press", 4, "6", "2 min"], ["Dumbbell Row", 3, "10 s/k", "75 s"],
        ["Kettlebell Swing", 4, "15", "60 s"]] },
      { tajuk: "Litar", fokus: "5 pusingan, rehat 90 s antara pusingan", senaman: [
        ["Burpee", 1, "10", "–"], ["Kettlebell Swing", 1, "15", "–"], ["Mountain Climber", 1, "20 s/k", "–"],
        ["Step-up", 1, "10 s/k", "–"], ["Farmer's Carry", 1, "30 m", "90 s"]] },
    ],
  },
  {
    id: "pemula-40", nama: "Pemula Mutlak & Umur 40+", ikon: "🌱",
    tagline: "Mula dengan selamat, bina tabiat dahulu.",
    untuk: "Mereka yang tidak pernah bersenam, berumur 40 tahun ke atas, atau kembali selepas kecederaan (dengan kebenaran doktor).",
    tahap: "Pemula mutlak", kekerapan: "2 hingga 3 hari seminggu", tempoh: "30 hingga 40 minit", minggu: 8,
    jadual: ["Hari A", "Jalan 20 min", "Rehat", "Hari B", "Jalan 20 min", "Hari A (pilihan)", "Rehat"],
    pemakanan: "Mulakan dengan satu perubahan: tambah satu sumber protein dalam setiap hidangan dan kurangkan minuman manis.",
    kardio: "Mulakan dengan 5,000 langkah sehari dan tambah 500 langkah setiap minggu sehingga 8,000.",
    progresi: "Empat minggu pertama: 2 set setiap senaman. Minggu 5 hingga 8: 3 set. Selepas 8 minggu, beralih kepada program Rekomposisi atau Langsing & Tonus.",
    nota: ["Intensiti sederhana: anda patut boleh membuat 3 hingga 4 ulangan lagi di akhir setiap set.", "Dapatkan nasihat doktor dahulu jika anda menghidap tekanan darah tinggi, penyakit jantung, kencing manis atau masalah sendi."],
    hari: [
      { tajuk: "Hari A", fokus: "Seluruh badan (mesin)", senaman: [
        ["Leg Press", 2, "12", "90 s"], ["Lat Pulldown", 2, "12", "90 s"], ["Incline Dumbbell Press", 2, "12", "90 s"],
        ["Glute Bridge", 2, "12", "60 s"], ["Dead Bug", 2, "6 s/k", "60 s"]] },
      { tajuk: "Hari B", fokus: "Seluruh badan (berat badan & dumbel)", senaman: [
        ["Goblet Squat", 2, "10", "90 s"], ["Dumbbell Row", 2, "12 s/k", "60 s"], ["Tekan Tubi", 2, "8–10", "60 s"],
        ["Step-up", 2, "8 s/k", "60 s"], ["Side Plank", 2, "15–20 s s/k", "45 s"]] },
    ],
  },
];
