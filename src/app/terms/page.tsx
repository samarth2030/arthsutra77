import type { Metadata } from "next";
import { LegalPageShell, LegalSection, legalLinkStyle } from "@/components/legal-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "ArthSutra terms: educational financial estimates only, not tax/legal advice, open-source as-is use, no refunds, and India governing law.",
  alternates: { canonical: "/terms" },
  openGraph: { title: `Terms & Conditions | ${SITE_NAME}`, description: "Educational estimates only, open-source as-is terms, no refunds, and India governing law.", url: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <LegalPageShell
      title="Terms & Conditions"
      subtitle="Please read these terms before using ArthSutra. By using the site, you agree to these terms."
      updated="December 2026"
    >
      <LegalSection title="1. Educational and informational use only">
        <p style={{ marginTop: 0 }}>
          ArthSutra provides simplified financial estimates for educational and informational purposes only.
          The calculators (including tax, SIP, loan EMI, retirement, and budget tools) are designed to help you understand numbers and scenarios.
        </p>
        <p style={{ marginBottom: 0 }}>
          <strong>ArthSutra does NOT provide financial, tax, legal, or investment advice.</strong> Results are estimates based on simplified assumptions and the inputs you provide.
        </p>
      </LegalSection>

      <LegalSection title="2. Verify before filing or investing">
        <p style={{ marginTop: 0, marginBottom: 0 }}>
          You are responsible for verifying tax rules, deductions, eligibility, and investment projections before taking action.
          Please confirm details with the official Income Tax Department portal and/or a qualified professional (CA/tax advisor/financial advisor/legal advisor) before filing taxes or investing.
        </p>
      </LegalSection>

      <LegalSection title="3. Accuracy, assumptions, and limitations">
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>Tax calculations are simplified and may not cover every case (e.g., special incomes, exemptions, surcharge/marginal relief edge cases, or personal-specific rules).</li>
          <li>Investment/retirement projections use assumed rates and are not guarantees of future performance.</li>
          <li>Loan and budget outputs depend on the accuracy of inputs you provide.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Open-source and “as is” (no warranties)">
        <p style={{ marginTop: 0 }}>
          ArthSutra is an open-source project. You can review the source code and calculations on GitHub:{" "}
          <a href="https://github.com/samarth2030/arthsutra77" target="_blank" rel="noopener noreferrer" style={legalLinkStyle}>
            github.com/samarth2030/arthsutra77
          </a>.
        </p>
        <p style={{ marginBottom: 0 }}>
          The site and code are provided <strong>“as is”</strong> and <strong>“as available”</strong>, without warranties of any kind.
          To the fullest extent permitted by law, ArthSutra and its contributors are not liable for any loss, damages, or decisions made using the estimates.
        </p>
      </LegalSection>

      <LegalSection title="5. Refund Policy">
        <p style={{ marginTop: 0, marginBottom: 0 }}>
          <strong>No refund policy applies.</strong> ArthSutra is completely free to use and currently has no paid plans, subscriptions, or digital purchases.
        </p>
      </LegalSection>

      <LegalSection title="6. Acceptable use">
        <p style={{ marginTop: 0, marginBottom: 0 }}>
          You agree not to misuse the site, attempt to disrupt its operation, or use it in a way that violates applicable law.
          You may use the open-source code according to the repository’s license.
        </p>
      </LegalSection>

      <LegalSection title="7. Governing law">
        <p style={{ marginTop: 0, marginBottom: 0 }}>
          These terms are governed by the laws of India. Any disputes shall be subject to the applicable jurisdiction in India.
        </p>
      </LegalSection>

      <LegalSection title="8. Contact">
        <p style={{ marginTop: 0, marginBottom: 0 }}>
          Questions about these terms: <a href="mailto:samarthsharma428@gmail.com" style={legalLinkStyle}>samarthsharma428@gmail.com</a>.
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}

