/**
 * Oyun listesi. Ana sayfa kartları ve Skor Tablosu buradan beslenir;
 * yeni bir oyun eklerken buraya bir satır eklemek yeterlidir.
 */
export const GAMES = [
  {
    id: "carpim-tablosu",
    href: "/multiplication-table",
    title: "Çarpım Tablosu",
    desc: "Hızlı çarpma alıştırmaları",
    icon: "×",
    tone: "orange",
  },
  {
    id: "zamana-karsi",
    href: "/time-attack",
    title: "Zamana Karşı",
    desc: "Süre bitmeden en yüksek skoru yap",
    icon: "⏱️",
    tone: "rose",
  },
  {
    id: "hafiza",
    href: "/memory-match",
    title: "Hafıza Eşleştirme",
    desc: "İşlemi sonucuyla eşleştir",
    icon: "🃏",
    tone: "purple",
  },
  {
    id: "hedef-sayi",
    href: "/target-number",
    title: "Hedef Sayı",
    desc: "Toplamı hedefe eşit kutuları seç",
    icon: "🎲",
    tone: "blue",
  },
  {
    id: "piramit",
    href: "/number-pyramid",
    title: "Sayı Piramidi",
    desc: "Eksik tuğlaları tamamla",
    icon: "🔺",
    tone: "orange",
  },
  {
    id: "dogru-yanlis",
    href: "/true-false",
    title: "Doğru mu Yanlış mı?",
    desc: "İşlemin doğruluğuna anında karar ver",
    icon: "✅",
    tone: "green",
  },
  {
    id: "oruntu",
    href: "/number-patterns",
    title: "Sayı Örüntüsü",
    desc: "Kuralı bul, sıradaki sayıyı yaz",
    icon: "🧩",
    tone: "rose",
  },
  {
    id: "karsilastirma",
    href: "/compare",
    title: "Hangisi Büyük?",
    desc: "İki işlemi karşılaştır",
    icon: "⚖️",
    tone: "blue",
  },
  {
    id: "sayi-tahmini",
    href: "/number-guess",
    title: "Sayı Tahmini",
    desc: "İpuçlarıyla doğru sayıyı bul",
    icon: "🎯",
    tone: "orange",
  },
  {
    id: "islem-onceligi",
    href: "/order-of-operations",
    title: "İşlem Önceliği",
    desc: "Parantez ve işlem sırası testleri",
    icon: "🧠",
    tone: "purple",
  },
  {
    id: "zihinden",
    href: "/mental-math",
    title: "Zihinden Matematik",
    desc: "Kâğıt kalemsiz hızlı hesaplama",
    icon: "⚡",
    tone: "green",
  },
];

/** Dört İşlem sayfasından açılan oyunlar */
export const FOUR_OPERATION_GAMES = [
  { id: "toplama", href: "/collection", title: "Toplama", icon: "+", tone: "green" },
  { id: "cikarma", href: "/subtraction", title: "Çıkarma", icon: "−", tone: "blue" },
  { id: "carpma", href: "/multiplication", title: "Çarpma", icon: "×", tone: "orange" },
  { id: "bolme", href: "/division", title: "Bölme", icon: "÷", tone: "purple" },
  { id: "karisik", href: "/mixed", title: "Karışık Dört İşlem", icon: "±", tone: "rose" },
];
