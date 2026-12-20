"use client";

import Link from "next/link";
import { Button, Divider, HStack, Section, Text, VStack } from "@astryxdesign/core";

const linkStyle: React.CSSProperties = {
  color: "var(--color-fg-secondary)",
  textDecoration: "none",
  fontSize: 14,
};

export default function SiteFooter() {
  return (
    <Section padding={5} id="footer">
      <Divider />
      <div style={{ height: 16 }} />
      <VStack gap={3}>
        <HStack gap={3} hAlign="between" vAlign="start" wrap="wrap">
          <VStack gap={1}>
            <Text type="label">ArthSutra</Text>
            <Text type="supporting" color="secondary">India financial calculator. Estimates only.</Text>
          </VStack>
          <nav aria-label="Footer links">
            <HStack gap={3} vAlign="center" wrap="wrap">
              <Link href="/calculators/fy-2025-26-tax-regime-comparison" style={linkStyle} className="footer-link">FY 2025-26 tax comparison</Link>
              <Link href="/about" style={linkStyle} className="footer-link">About</Link>
              <Link href="/contact" style={linkStyle} className="footer-link">Contact</Link>
              <Link href="/privacy" style={linkStyle} className="footer-link">Privacy Policy</Link>
              <Link href="/terms" style={linkStyle} className="footer-link">Terms</Link>
              <Link href="/cookies" style={linkStyle} className="footer-link">Cookie Policy</Link>
              <a href="https://github.com/samarth2030/arthsutra77" target="_blank" rel="noopener noreferrer" style={linkStyle} className="footer-link">ArthSutra GitHub</a>
              <Button
                label="Cookie Preferences"
                variant="ghost"
                size="sm"
                onClick={() => { if (typeof window !== "undefined") window.dispatchEvent(new Event("arthsutra:cookie-preferences-open")); }}
              />
            </HStack>
          </nav>
        </HStack>
        <Text type="supporting" color="secondary">© {new Date().getFullYear()} ArthSutra. Made with care. Not financial, tax, or legal advice.</Text>
      </VStack>
    </Section>
  );
}
