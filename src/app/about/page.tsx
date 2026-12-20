import type { Metadata } from "next";
import { LegalPageShell, LegalSection, legalLinkStyle } from "@/components/legal-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Learn why ArthSutra was built: a free, open-source, privacy-first Indian finance calculator suite with transparent formulas for tax, SIP, loan, retirement, and budget planning.",
  alternates: { canonical: "/about" },
  openGraph: { title: `About | ${SITE_NAME}`, description: "Learn why ArthSutra was built: a free, open-source, privacy-first Indian finance calculator suite with transparent formulas.", url: `${SITE_URL}/about` },
};

export default function AboutPage() {
  return (
    <LegalPageShell
      title="About ArthSutra"
      subtitle="An open-source, privacy-first personal finance calculator suite built for everyday Indian INR decisions."
      updated="December 2026"
    >
      <LegalSection title="Why ArthSutra was built">
        <p style={{ marginTop: 0 }}>
          ArthSutra was built to make common money decisions easier to understand without giving up privacy.
          Instead of opaque calculators and guesswork, it provides a clear workbench for Indian financial planning scenarios.
        </p>
        <p style={{ marginBottom: 0 }}>
          The goal is simple: help you estimate, compare, and plan with confidence while keeping you in control of your data.
        </p>
      </LegalSection>

      <LegalSection title="What you can calculate">
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li><strong>Income Tax (India):</strong> Old vs New regime comparison, including FY 2025-26 slabs (simplified estimates).</li>
          <li><strong>SIP Growth:</strong> Monthly investing projections with step-up and lump-sum support.</li>
          <li><strong>Loan EMI:</strong> EMI, amortization insights, and prepayment impact.</li>
          <li><strong>Retirement:</strong> Inflation-aware corpus and projection planning.</li>
          <li><strong>Monthly Budget:</strong> Income, expenses, savings, and spending breakdown.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Transparency, privacy, and open source">
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li><strong>Transparency:</strong> Formulas and assumptions are shown so you can understand how results are calculated.</li>
          <li><strong>Privacy-first:</strong> Calculations run in your browser. ArthSutra does not collect or store your financial calculator inputs on a server.</li>
          <li><strong>Open source:</strong> The code is public for review and improvement at{" "}
            <a href="https://github.com/samarth2030/arthsutra77" target="_blank" rel="noopener noreferrer" style={legalLinkStyle}>
              github.com/samarth2030/arthsutra77
            </a>.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Important note">
        <p style={{ marginTop: 0, marginBottom: 0 }}>
          ArthSutra provides estimates for educational and informational purposes only. It is not financial, tax, or legal advice.
          Please verify important decisions with official sources or qualified professionals.
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}

