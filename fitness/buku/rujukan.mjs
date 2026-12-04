// Senarai rujukan bagi Buku Resepi dan Buku Latihan BentukBadan.
// Setiap entri: [topik dalam buku, petikan rujukan (gaya APA ringkas)]
// Tambah rujukan baharu di sini; kedua-dua penjana buku membaca fail ini.

export const RUJUKAN = {
  protein: ["Sasaran protein 1.6–2.2 g/kg berat badan",
    "Morton, R. W., Murphy, K. T., McKellar, S. R., et al. (2018). A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults. British Journal of Sports Medicine, 52(6), 376–384."],
  proteinISSN: ["Protein dan senaman",
    "Jäger, R., Kerksick, C. M., Campbell, B. I., et al. (2017). International Society of Sports Nutrition position stand: Protein and exercise. Journal of the International Society of Sports Nutrition, 14, 20."],
  kadarTurun: ["Kadar penurunan berat badan 0.5–1% seminggu",
    "Helms, E. R., Aragon, A. A., & Fitschen, P. J. (2014). Evidence-based recommendations for natural bodybuilding contest preparation: Nutrition and supplementation. Journal of the International Society of Sports Nutrition, 11, 20."],
  lebihan: ["Lebihan kalori kecil untuk membina otot",
    "Iraki, J., Fitschen, P., Espinar, S., & Helms, E. (2019). Nutrition recommendations for bodybuilders in the off-season: A narrative review. Sports, 7(7), 154."],
  tenaga: ["Defisit tenaga dan perubahan berat badan",
    "Hall, K. D., Sacks, G., Chandramohan, D., et al. (2011). Quantification of the effect of energy imbalance on bodyweight. The Lancet, 378(9793), 826–837."],
  atwater: ["Kiraan kalori: 4 kcal/g protein dan karbohidrat, 9 kcal/g lemak",
    "Food and Agriculture Organization of the United Nations. (2003). Food energy: Methods of analysis and conversion factors (FAO Food and Nutrition Paper 77). FAO."],
  myfcd: ["Pangkalan data komposisi makanan Malaysia (untuk semakan nilai nutrisi)",
    "Kementerian Kesihatan Malaysia. Malaysian Food Composition Database (MyFCD). https://myfcd.moh.gov.my"],
  isiPadu: ["Isi padu latihan (bilangan set seminggu)",
    "Schoenfeld, B. J., Ogborn, D., & Krieger, J. W. (2017). Dose-response relationship between weekly resistance training volume and increases in muscle mass: A systematic review and meta-analysis. Journal of Sports Sciences, 35(11), 1073–1082."],
  kekerapan: ["Kekerapan melatih setiap otot",
    "Schoenfeld, B. J., Ogborn, D., & Krieger, J. W. (2016). Effects of resistance training frequency on measures of muscle hypertrophy: A systematic review and meta-analysis. Sports Medicine, 46(11), 1689–1697."],
  rir: ["Ulangan berbaki (RIR) dan jarak daripada kegagalan",
    "Refalo, M. C., Helms, E. R., Trexler, E. T., Hamilton, D. L., & Fyfe, J. J. (2023). Influence of resistance training proximity-to-failure on skeletal muscle hypertrophy: A systematic review with meta-analysis. Sports Medicine, 53(3), 649–665."],
  progresif: ["Beban progresif, set, ulangan dan rehat",
    "American College of Sports Medicine. (2009). American College of Sports Medicine position stand: Progression models in resistance training for healthy adults. Medicine & Science in Sports & Exercise, 41(3), 687–708."],
  setempat: ["Lemak tidak boleh dibakar di satu tempat sahaja",
    "Vispute, S. S., Smith, J. D., LeCheminant, J. D., & Hurley, K. S. (2011). The effect of abdominal exercise on abdominal fat. Journal of Strength and Conditioning Research, 25(9), 2559–2564."],
  langkah: ["Langkah harian dan kesihatan",
    "Paluch, A. E., Bajpai, S., Bassett, D. R., et al. (2022). Daily steps and all-cause mortality: A meta-analysis of 15 international cohorts. The Lancet Public Health, 7(3), e219–e228."],
  jalanMakan: ["Berjalan selepas makan dan paras gula dalam darah",
    "Reynolds, A. N., Mann, J. I., Williams, S., & Venn, B. J. (2016). Advice to walk after meals is more effective for lowering postprandial glycaemia in type 2 diabetes mellitus than advice that does not specify timing: A randomised crossover study. Diabetologia, 59(12), 2572–2578."],
  who: ["Garis panduan aktiviti fizikal",
    "Bull, F. C., Al-Ansari, S. S., Biddle, S., et al. (2020). World Health Organization 2020 guidelines on physical activity and sedentary behaviour. British Journal of Sports Medicine, 54(24), 1451–1462."],
  tidur: ["Tempoh tidur 7–9 jam",
    "Hirshkowitz, M., Whiton, K., Albert, S. M., et al. (2015). National Sleep Foundation's sleep time duration recommendations: Methodology and results summary. Sleep Health, 1(1), 40–43."],
  tulang: ["Latihan bebanan dan kesihatan tulang wanita",
    "Watson, S. L., Weeks, B. K., Weis, L. J., et al. (2018). High-intensity resistance and impact training improves bone mineral density and physical function in postmenopausal women with osteopenia and osteoporosis: The LIFTMOR randomized controlled trial. Journal of Bone and Mineral Research, 33(2), 211–220."],
  usia: ["Jisim otot menurun dengan usia",
    "Janssen, I., Heymsfield, S. B., Wang, Z. M., & Ross, R. (2000). Skeletal muscle mass and distribution in 468 men and women aged 18–88 yr. Journal of Applied Physiology, 89(1), 81–88."],
  rekomposisi: ["Rekomposisi badan (turun lemak dan bina otot serentak)",
    "Barakat, C., Pearson, J., Escalante, G., Campbell, B., & De Souza, E. O. (2020). Body recomposition: Can trained individuals build muscle and lose fat at the same time? Strength and Conditioning Journal, 42(5), 7–21."],
};

export const RUJUKAN_RESEPI = ["protein", "proteinISSN", "kadarTurun", "lebihan", "tenaga", "atwater", "myfcd"];
export const RUJUKAN_LATIHAN = ["protein", "kadarTurun", "lebihan", "tenaga", "isiPadu", "kekerapan", "rir", "progresif",
  "setempat", "langkah", "jalanMakan", "who", "tidur", "tulang", "usia", "rekomposisi"];

export const NOTA_NUTRISI = "Nilai kalori dan makronutrien dalam buku ini ialah anggaran pengarang berdasarkan sukatan bahan yang disenaraikan dan data komposisi makanan am. Nilai sebenar berbeza mengikut jenama, saiz bahan dan cara memasak. Untuk ketepatan, semak dengan Malaysian Food Composition Database (MyFCD) atau label pemakanan pada pembungkusan.";
