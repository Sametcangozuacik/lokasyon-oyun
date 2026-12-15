"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import hamburger from "../../../public/header/hamburgermenuicon.svg";
import logo from "../../../public/header/sametmathsicon.svg";
import logo1 from "../../../public/header/sametmathsicon1.svg";
import home from "../../../public/header/homeicon.svg";
import phone from "../../../public/header/phoneicon.svg";
import styles from "./header.module.scss";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const headerRef = useRef(null);
  const pathname = usePathname();

  const toggleMenu = () => setMenuOpen((prev) => !prev);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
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
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 920;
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
      {/* Marka Logosu */}
      <Link href="/" className={styles.logoLink} onClick={closeMenu}>
        <Image
          className={styles.headerLogo}
          src={isMobile ? logo1 : logo}
          alt="Lokasyon Oyun – Ana Sayfa"
          width={isMobile ? 160 : 260}
          height={isMobile ? 50 : 76}
          priority
        />
      </Link>

      <button
        type="button"
        className={`${styles.hamburger} ${menuOpen ? styles.active : ""}`}
        onClick={toggleMenu}
        aria-expanded={menuOpen}
        aria-label="Menüyü Aç/Kapat"
      >
        <Image src={hamburger} width={28} height={28} alt="" />
      </button>

      {/* Ana Navigasyon */}
      <nav className={`${styles.navContainer} ${menuOpen ? styles.open : ""}`}>
        <ul className={styles.link}>
          {/* Anasayfa */}
          <li>
            <Link
              className={`${styles.headerlink} ${pathname === "/" ? styles.active : ""}`}
              href="/"
              onClick={closeMenu}
              aria-current={pathname === "/" ? "page" : undefined}
            >
              <Image src={home} width={20} height={20} alt="" />
              <span>Anasayfa</span>
            </Link>
          </li>

          {/* Bize Ulaş */}
          <li>
            <Link
              className={`${styles.headerlink} ${
                pathname === "/bize-ulas" ? styles.active : ""
              }`}
              href="/bize-ulas"
              onClick={closeMenu}
              aria-current={pathname === "/bize-ulas" ? "page" : undefined}
            >
              <Image src={phone} width={20} height={20} alt="" />
              <span>Bize Ulaş</span>
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}