"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import hamburger from "../../../public/header/hamburgermenuicon.svg";
import logo from "../../../public/header/sametmathsicon.svg";
import logo1 from "../../../public/header/sametmathsicon1.svg";
import home from "../../../public/header/homeicon.svg";
import game from "../../../public/header/gamesicon.png";
import phone from "../../../public/header/phoneicon.svg";
import customer from "../../../public/header/customericon.svg";
import styles from "./header.module.scss";

const NAV_ITEMS = [
  { href: "/", label: "Anasayfa", icon: home, alt: "Anasayfa" },
  { href: "/dort-islem", label: "Dört İşlem", icon: game, alt: "Dört İşlem Oyunu" },
  { href: "/bize-ulas", label: "Bize Ulaş", icon: phone, alt: "Bize Ulaş" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef(null);
  const pathname = usePathname();

  const toggleMenu = () => setMenuOpen((prev) => !prev);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        closeMenu();
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") closeMenu();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 860;
      setIsMobile(mobile);
      if (!mobile) setMenuOpen(false);
    };

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleResize();
    handleScroll();
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header
      className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}
      ref={headerRef}
    >
      <Link href="/" className={styles.logoLink} onClick={closeMenu}>
        <Image
          className={styles.headerLogo}
          src={isMobile ? logo1 : logo}
          alt="Lokasyon Oyun Logo"
          width={isMobile ? 165 : 290}
          height={isMobile ? 52 : 85}
          priority
        />
      </Link>

      {isMobile && (
        <div className={styles.phoneLink}>
          <a href="tel:+905073195505" aria-label="Bizi Arayın">
            <Image src={customer} width={22} height={22} alt="Telefon" />
          </a>
        </div>
      )}

      <button
        type="button"
        className={`${styles.hamburger} ${menuOpen ? styles.active : ""}`}
        onClick={toggleMenu}
        aria-expanded={menuOpen}
        aria-label="Menüyü Aç/Kapat"
      >
        <Image src={hamburger} width={28} height={28} alt="Menü" />
      </button>

      <ul className={`${styles.link} ${menuOpen ? styles.open : ""}`}>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                className={`${styles.headerlink} ${isActive ? styles.active : ""}`}
                href={item.href}
                onClick={closeMenu}
              >
                <Image src={item.icon} width={20} height={20} alt={item.alt} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </header>
  );
}