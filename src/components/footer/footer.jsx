import React from "react";
import styles from "./footer.module.scss";
import Image from "next/image";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";

// Görseller
import home from "../../../public/header/homeicon.svg";
import phone from "../../../public/header/phoneicon.svg";
import instagram from "../../../public/ınform/instagramlogoicon.svg";
import youtube from "../../../public/ınform/youtubeicon.svg";
import whatsapp from "../../../public/ınform/wplogicon.svg";
import gmail from "../../../public/ınform/gmaillogoicon.svg";
import twitter from "../../../public/ınform/twiterlogoicon.svg";
import lamp from "../../../public/footer/lampicon.svg";
import policy from "../../../public/footer/policyicon.svg";
import instagramicon from "../../../public/footer/instagramicon.svg";
import location from "../../../public/CommunicationPage/location.icon.svg";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const PLATFORM_LINKS = [
  { href: "/", label: "Anasayfa", icon: home },
  { href: "/bize-ulas", label: "Bize Ulaş", icon: phone },
  { href: "/kvkk", label: "KVKK Politikaları", icon: policy },
  { href: "/lighting", label: "Aydınlatma Metni", icon: lamp },
];

const SOCIAL_LINKS = [
  {
    href: "https://www.instagram.com/lokasyonmatematik",
    label: "Instagram'da Lokasyon Matematik",
    icon: instagram,
  },
  {
    href: "https://www.youtube.com/@lokasyonmatematik",
    label: "YouTube'da Lokasyon Matematik",
    icon: youtube,
  },
  {
    href: "https://x.com/lokasyonmat",
    label: "X (Twitter)'da Lokasyon Matematik",
    icon: twitter,
  },
  {
    href: "https://wa.me/905073195505",
    label: "WhatsApp'tan Lokasyon Matematik'e yaz",
    icon: whatsapp,
  },
];

// Görünen metin zaten bilgiyi taşıdığı için aria-label yerine
// ekran okuyucuya ek bağlam "hint" olarak veriliyor (WCAG 2.5.3 Label in Name).
const CONTACT_LINKS = [
  {
    href: "https://wa.me/905073195505",
    label: "+90 507 319 5505",
    hint: "WhatsApp",
    icon: whatsapp,
    external: true,
  },
  {
    href: "mailto:lokasyonmatematik@gmail.com",
    label: "lokasyonmatematik@gmail.com",
    hint: "E-posta",
    icon: gmail,
  },
  {
    href: "https://www.instagram.com/lokasyonmatematik",
    label: "@lokasyonmatematik",
    hint: "Instagram",
    icon: instagramicon,
    external: true,
  },
  {
    href: "https://www.google.com/maps/search/?api=1&query=Ankara%2C%20T%C3%BCrkiye",
    label: "Ankara, Türkiye",
    hint: "Konum",
    icon: location,
    external: true,
  },
];

const FEATURE_TAGS = ["Ücretsiz Erişim", "Zihin Egzersizi", "Her Seviyeye Uygun"];

const EXTERNAL_PROPS = { target: "_blank", rel: "noopener noreferrer" };

// İç bağlantılar için next/link, dış bağlantılar için <a> kullanan ortak bileşen
function SmartLink({ href, external, className, children, ...rest }) {
  if (external) {
    return (
      <a href={href} className={className} {...EXTERNAL_PROPS} {...rest}>
        {children}
        <span className={styles.srOnly}> (yeni sekmede açılır)</span>
      </a>
    );
  }
  // mailto:, tel: gibi bağlantılar Next router'dan geçmemeli
  if (/^(mailto|tel):/.test(href)) {
    return (
      <a href={href} className={className} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  );
}

function NavItem({ item }) {
  return (
    <li>
      <SmartLink href={item.href} external={item.external} className={styles.navLink}>
        <span className={styles.iconPill} aria-hidden="true">
          <Image src={item.icon} width={16} height={16} alt="" unoptimized />
        </span>
        {item.hint && <span className={styles.srOnly}>{item.hint}: </span>}
        <span>
          {item.label}
          {item.external && !item.hint && <span aria-hidden="true"> ↗</span>}
        </span>
      </SmartLink>
    </li>
  );
}

// Next.js 16 (Cache Components): new Date() prerender sırasında doğrudan
// kullanılamaz. "use cache" ile değer önbelleğe alınır ve periyodik olarak
// yenilenir; böylece yıl değiştiğinde yeniden build gerekmez.
async function CurrentYear() {
  "use cache";
  return new Date().getFullYear();
}

export default function Footer() {
  return (
    <footer className={`${styles.footerWrapper} ${jakarta.className}`}>
      <div className={styles.footerContainer}>
        {/* Üst Hızlı Oyun / Çağrı Kartı */}
        <section className={styles.ctaBanner} aria-labelledby="footer-cta-title">
          <div className={styles.ctaText}>
            <div className={styles.ctaBadgeRow}>
              <span className={styles.ctaBadge}>
                <span className={styles.statusDot} aria-hidden="true" />
                Ücretsiz &amp; Etkileşimli Matematik Oyunları
              </span>
            </div>
            <h2 id="footer-cta-title" className={styles.ctaTitle}>
              Matematiği oynayarak hızlan ve eğlen.
            </h2>
            <p className={styles.ctaSubtitle}>
              Dört işlem hızını geliştir, kendi rekorunu kır ve pratik zekanı her gün güçlendir.
            </p>
          </div>
          <div className={styles.ctaActions}>
            <Link href="/dort-islem" className={styles.ctaPrimaryBtn}>
              Hemen Oyna
            </Link>
            <SmartLink
              href="https://lokasyonmatematik.com"
              external
              className={styles.ctaSecondaryBtn}
            >
              Lokasyon Matematik <span aria-hidden="true">↗</span>
            </SmartLink>
          </div>
        </section>

        {/* Ana Link Grid Alanı */}
        <div className={styles.footerGrid}>
          {/* Marka Kolonu */}
          <div className={styles.brandCol}>
            <p className={styles.brandDesc}>
              Lokasyon Matematik’in eğitici oyun platformu! Eğlenceli alıştırmalarla işlem hızını ve
              sayısal becerilerini geliştir.
            </p>

            {/* Öne Çıkan Platform Etiketleri */}
            <ul className={styles.featureTags} aria-label="Platform özellikleri">
              {FEATURE_TAGS.map((tag) => (
                <li key={tag} className={styles.featureTag}>
                  {tag}
                </li>
              ))}
            </ul>

            <ul className={styles.socialLinks} aria-label="Sosyal medya hesapları">
              {SOCIAL_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    {...EXTERNAL_PROPS}
                    aria-label={`${item.label} (yeni sekmede açılır)`}
                    className={styles.socialLink}
                  >
                    <Image src={item.icon} width={19} height={19} alt="" unoptimized />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <nav className={styles.linkCol} aria-labelledby="footer-platform-heading">
            <h3 id="footer-platform-heading" className={styles.colHeading}>
              Platform
            </h3>
            <ul className={styles.linkList}>
              {PLATFORM_LINKS.map((item) => (
                <NavItem key={item.href} item={item} />
              ))}
            </ul>
          </nav>

          {/* İletişim & Destek */}
          <section className={styles.linkCol} aria-labelledby="footer-contact-heading">
            <h3 id="footer-contact-heading" className={styles.colHeading}>
              İletişim &amp; Destek
            </h3>
            <address className={styles.contactAddress}>
              <ul className={styles.linkList}>
                {CONTACT_LINKS.map((item) => (
                  <NavItem key={item.href} item={item} />
                ))}
              </ul>
            </address>

            {/* Platform Bilgi Kartı */}
            <div className={styles.hoursCard}>
              <span className={styles.hoursLabel}>Lokasyon Oyun Platformu</span>
              <span className={styles.hoursValue}>7/24 Kesintisiz &amp; Ücretsiz</span>
            </div>
          </section>
        </div>

        {/* Alt Telif Şeridi + Yukarı Çık Bağlantısı */}
        <div className={styles.footerBottom}>
          <p className={styles.copyrightText}>
            © <CurrentYear /> Lokasyon Oyun — Lokasyon Matematik. Tüm hakları saklıdır.
          </p>

          <div className={styles.bottomRight}>
            <nav className={styles.bottomLinks} aria-label="Yasal bağlantılar">
              <Link href="/kvkk">KVKK Politikaları</Link>
              <span aria-hidden="true">•</span>
              <Link href="/lighting">Aydınlatma Metni</Link>
            </nav>

            {/* "#top" HTML standardında id olmasa da sayfanın en üstüne kaydırır */}
            <a href="#top" className={styles.scrollTopBtn}>
              <span aria-hidden="true">↑ </span>Yukarı Çık
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}