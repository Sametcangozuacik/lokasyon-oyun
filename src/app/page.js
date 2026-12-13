import styles from "./page.module.scss";

const oyunlar = [
  {
    id: "islem-maratonu",
    baslik: "Dört İşlem Maratonu",
    seviye: "İlkokul & Ortaokul",
    aciklama: "Süreye karşı hızlı düşünme ve zihinden işlem becerilerini geliştiren interaktif hız oyunu.",
    etiket: "Popüler",
    renk: "#2563eb",
  },
  {
    id: "kesir-ustasi",
    baslik: "Kesirler ve Oran-Orantı",
    seviye: "5. - 7. Sınıf",
    aciklama: "Görsel modellerle kesirleri eşleştir, sadeleştir ve problem çözme hızını artır.",
    etiket: "Yeni",
    renk: "#059669",
  },
  {
    id: "cebir-bulmacasi",
    baslik: "Cebirsel İfadeler & Denklem",
    seviye: "LGS & TYT Hazırlık",
    aciklama: "Bilinmeyeni bulma, çarpanlara ayırma ve temel denklem kurma pratikleri.",
    etiket: "Sınav Modu",
    renk: "#7c3aed",
  },
  {
    id: "geometri-kesfi",
    baslik: "Açılar ve Üçgenler",
    seviye: "Ortaokul & Lise",
    aciklama: "Temel geometri kurallarını görsel ipuçlarıyla pekiştiren adım adım soru çözümü.",
    etiket: "Görsel",
    renk: "#d97706",
  },
];

export default function Home() {
  return (
    <div className={styles.page}>
      {/* Üst Menü (Navbar) */}
      <header className={styles.header}>
        <div className={styles.container}>
          <div className={styles.nav}>
            <a href="/" className={styles.brand}>
              <span className={styles.brandIcon}>∑</span>
              <span>
                Lokasyon <strong>Matematik</strong>
              </span>
            </a>

            <nav className={styles.navLinks}>
              <a href="#oyunlar">Oyunlar</a>
              <a href="#ozellikler">Neden Biz?</a>
              <a
                href="https://lokasyonmatematik.com"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.navButton}
              >
                Ana Siteye Git
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Ana Karşılama Alanı (Hero) */}
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.container}>
            <div className={styles.badge}>İnteraktif Matematik & Mantık Platformu</div>
            <h1 className={styles.title}>
              Matematiği Oyunlarla <span className={styles.highlight}>Keşfet ve Ustalaş</span>
            </h1>
            <p className={styles.subtitle}>
              İlkokuldan üniversite sınavlarına kadar her seviyeye uygun interaktif alıştırmalar,
              zihin egzersizleri ve konu pekiştirme oyunlarıyla matematiği kalıcı öğrenin.
            </p>
            <div className={styles.ctas}>
              <a href="#oyunlar" className={styles.primary}>
                Hemen Oynamaya Başla
              </a>
              <a
                href="https://lokasyonmatematik.com"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondary}
              >
                Özel Ders & Kaynaklar
              </a>
            </div>
          </div>
        </section>

        {/* Oyun Kartları Bölümü */}
        <section id="oyunlar" className={styles.gamesSection}>
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <h2>Eğitici Matematik Oyunları</h2>
              <p>Seviyene uygun modülü seç ve hemen pratik yapmaya başla.</p>
            </div>

            <div className={styles.grid}>
              {oyunlar.map((oyun) => (
                <article key={oyun.id} className={styles.card}>
                  <div className={styles.cardTop}>
                    <span
                      className={styles.tag}
                      style={{ backgroundColor: `${oyun.renk}15`, color: oyun.renk }}
                    >
                      {oyun.etiket}
                    </span>
                    <span className={styles.level}>{oyun.seviye}</span>
                  </div>
                  <h3>{oyun.baslik}</h3>
                  <p>{oyun.aciklama}</p>
                  <button
                    type="button"
                    className={styles.playButton}
                    style={{ backgroundColor: oyun.renk }}
                  >
                    Oyunu Başlat →
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Özellikler Şeridi */}
        <section id="ozellikler" className={styles.features}>
          <div className={styles.container}>
            <div className={styles.featureGrid}>
              <div className={styles.featureItem}>
                <div className={styles.featureIcon}>🎯</div>
                <h3>Müfredata Uygun</h3>
                <p>LGS, YKS ve okul müfredatındaki kazanımlara doğrudan paralel içerikler.</p>
              </div>
              <div className={styles.featureItem}>
                <div className={styles.featureIcon}>⚡</div>
                <h3>Anında Geri Bildirim</h3>
                <p>Hatalı çözümlerde adım adım ipuçlarıyla konuyu ezberlemeden kavrama imkânı.</p>
              </div>
              <div className={styles.featureItem}>
                <div className={styles.featureIcon}>📱</div>
                <h3>Her Cihazla Uyumlu</h3>
                <p>Bilgisayar, tablet ve telefonda ek kurulum gerektirmeden tarayıcıdan erişim.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Alt Bilgi (Footer) */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <p>
            © 2026 <strong>Lokasyon Matematik</strong> — Tüm Hakları Saklıdır.
          </p>
        </div>
      </footer>
    </div>
  );
}