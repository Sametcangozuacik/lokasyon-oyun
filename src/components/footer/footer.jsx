"use client";

import React from "react";
import styles from "./footer.module.scss";
import Image from "next/image";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";

// Görseller (public klasöründeki mevcut yollarla uyumlu)
import logo from "../../../public/header/sametmathsicon.svg";
import home from "../../../public/header/homeicon.svg";
import game from "../../../public/header/gamesicon.png";
import phone from "../../../public/header/phoneicon.svg";
import book from "../../../public/footer/bookicon.svg";
import instagram from "../../../public/ınform/instagramlogoicon.svg";
import youtube from "../../../public/ınform/youtubeicon.svg";
import whatsapp from "../../../public/ınform/wplogicon.svg";
import gmail from "../../../public/ınform/gmaillogoicon.svg";
import twitter from "../../../public/ınform/twiterlogoicon.svg";
import lamp from "../../../public/footer/lampicon.svg";
import policy from "../../../public/footer/policyicon.svg";
import question from "../../../public/footer/questionicon.svg";
import instagramicon from "../../../public/footer/instagramicon.svg";
import location from "../../../public/CommunicationPage/location.icon.svg";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const GAME_LINKS = [
  { href: "/dort-islem", label: "Dört İşlem Oyunu", icon: game },
  { href: "/#nasil-oynanir", label: "Nasıl Oynanır?", icon: book },
  { href: "/#seviyeler", label: "Zorluk Seviyeleri", icon: game },
];

const PLATFORM_LINKS = [
  { href: "/", label: "Anasayfa", icon: home },
  { href: "/bize-ulas", label: "Bize Ulaş", icon: phone },
  { href: "/kvkk", label: "KVKK Politikaları", icon: policy },
  { href: "/lighting", label: "Aydınlatma Metni", icon: lamp },
];

const SOCIAL_LINKS = [
  {
    href: "https://www.instagram.com/lokasyonmatematik",
    label: "Instagram",
    icon: instagram,
  },
  {
    href: "https://www.youtube.com/@lokasyonmatematik",
    label: "YouTube",
    icon: youtube,
  },
  {
    href: "https://twitter.com/lokasyonmat",
    label: "X (Twitter)",
    icon: twitter,
  },
];

const FEATURE_TAGS = [
  "Ücretsiz Erişim",
  "Zihin Egzersizi",
  "Her Seviyeye Uygun",
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className={`${styles.footerWrapper} ${jakarta.className}`}>
      <div className={styles.footerContainer}>
        {/* Üst Hızlı Oyun / Çağrı Kartı */}
        <div className={styles.ctaBanner}>
          <div className={styles.ctaText}>
            <div className={styles.ctaBadgeRow}>
              <span className={styles.ctaBadge}>
                <span className={styles.statusDot} aria-hidden="true" />
                Ücretsiz & Etkileşimli Matematik Oyunları
              </span>
            </div>
            <h2 className={styles.ctaTitle}>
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
            <a
              href="https://lokasyonmatematik.com"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.ctaSecondaryBtn}
            >
              Lokasyon Matematik
            </a>
          </div>
        </div>

        {/* Ana Link Grid Alanı */}
        <div className={styles.footerGrid}>
          {/* Marka Kolonu */}
          <div className={styles.brandCol}>
            <Link href="/" className={styles.logoLink} aria-label="Lokasyon Oyun Ana Sayfa">
              <div className={styles.logoBox}>
                <Image
                  className={styles.logoImage}
                  src={logo}
                  width={180}
                  height={56}
                  alt="Lokasyon Oyun Logo"
                  unoptimized
                />
              </div>
            </Link>

            <p className={styles.brandDesc}>
              Lokasyon Matematik’in eğitici oyun platformu! Eğlenceli alıştırmalarla işlem hızını ve
              sayısal becerilerini geliştir.
            </p>

            {/* Öne Çıkan Platform Etiketleri */}
            <div className={styles.featureTags}>
              {FEATURE_TAGS.map((tag) => (
                <span key={tag} className={styles.featureTag}>
                  {tag}
                </span>
              ))}
            </div>

            <div className={styles.socialLinks}>
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className={styles.socialLink}
                >
                  <Image src={item.icon} width={19} height={19} alt="" unoptimized />
                </a>
              ))}
            </div>
          </div>

          {/* Oyunlar */}
          <nav className={styles.linkCol} aria-labelledby="footer-games-heading">
            <h3 id="footer-games-heading" className={styles.colHeading}>
              Oyunlar & Etkinlikler
            </h3>
            <ul className={styles.linkList}>
              {GAME_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.navLink}>
                    <span className={styles.iconPill}>
                      <Image src={item.icon} width={16} height={16} alt="" unoptimized />
                    </span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="https://lokasyonmatematik.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.navLink}
                >
                  <span className={styles.iconPill}>
                    <Image src={question} width={16} height={16} alt="" unoptimized />
                  </span>
                  <span>Özel Ders Platformu</span>
                </a>
              </li>
            </ul>
          </nav>

          {/* Platform */}
          <nav className={styles.linkCol} aria-labelledby="footer-platform-heading">
            <h3 id="footer-platform-heading" className={styles.colHeading}>
              Platform
            </h3>
            <ul className={styles.linkList}>
              {PLATFORM_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.navLink}>
                    <span className={styles.iconPill}>
                      <Image src={item.icon} width={16} height={16} alt="" unoptimized />
                    </span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* İletişim & Destek */}
          <div className={styles.linkCol}>
            <h3 className={styles.colHeading}>İletişim & Destek</h3>
            <address className={styles.contactAddress}>
              <ul className={styles.linkList}>
                <li>
                  <a
                    href="https://wa.me/905073195505"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.navLink}
                  >
                    <span className={styles.iconPill}>
                      <Image src={whatsapp} width={16} height={16} alt="" unoptimized />
                    </span>
                    <span>+90 507 319 5505</span>
                  </a>
                </li>
                <li>
                  <a href="mailto:lokasyonmatematik@gmail.com" className={styles.navLink}>
                    <span className={styles.iconPill}>
                      <Image src={gmail} width={16} height={16} alt="" unoptimized />
                    </span>
                    <span>lokasyonmatematik@gmail.com</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/lokasyonmatematik"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.navLink}
                  >
                    <span className={styles.iconPill}>
                      <Image src={instagramicon} width={16} height={16} alt="" unoptimized />
                    </span>
                    <span>@lokasyonmatematik</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://maps.google.com/?q=Ankara"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.navLink}
                  >
                    <span className={styles.iconPill}>
                      <Image src={location} width={16} height={16} alt="" unoptimized />
                    </span>
                    <span>Ankara, Türkiye</span>
                  </a>
                </li>
              </ul>
            </address>

            {/* Platform Bilgi Kartı */}
            <div className={styles.hoursCard}>
              <span className={styles.hoursLabel}>Lokasyon Oyun Platformu</span>
              <span className={styles.hoursValue}>7/24 Kesintisiz & Ücretsiz</span>
            </div>
          </div>
        </div>

        {/* Alt Telif Şeridi + Yukarı Çık Butonu */}
        <div className={styles.footerBottom}>
          <p className={styles.copyrightText}>
            © {currentYear} Lokasyon Oyun — Lokasyon Matematik. Tüm hakları saklıdır.
          </p>

          <div className={styles.bottomRight}>
            <div className={styles.bottomLinks}>
              <Link href="/kvkk">KVKK Politikaları</Link>
              <span aria-hidden="true">•</span>
              <Link href="/lighting">Aydınlatma Metni</Link>
            </div>

            <button
              type="button"
              onClick={handleScrollTop}
              className={styles.scrollTopBtn}
              aria-label="Sayfanın en üstüne çık"
            >
              ↑ Yukarı Çık
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}