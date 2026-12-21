"use client";

import React, { useState } from "react";

export function CopyEmailButton({ email, className }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Kopyalama izni yoksa sessizce geç
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={className}
      aria-label={copied ? "E-posta kopyalandı" : "E-posta adresini kopyala"}
      title="Kopyala"
    >
      {copied ? "✓" : "Kopyala"}
    </button>
  );
}

export function ScrollToTopButton({ className }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button type="button" onClick={scrollToTop} className={className}>
      <span aria-hidden="true">↑ </span>Yukarı Çık
    </button>
  );
}