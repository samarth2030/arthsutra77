import type { Metadata } from "next";
import { LegalPageShell, LegalSection, legalLinkStyle } from "@/components/legal-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact ArthSutra for feedback, bug reports, or privacy/grievance requests. We do not provide personalized tax or investment advice.",
  alternates: { canonical: "/contact" },
  openGraph: { title: `Contact | ${SITE_NAME}`, description: "Contact ArthSutra for feedback, bug reports, or privacy/grievance requests.", url: `${SITE_URL}/contact` },
};

export default function ContactPage() {
  return (
    <LegalPageShell
      title="Contact"
      subtitle="Reach out for feedback, bug reports, or privacy/grievance requests."
      updated="December 2026"
    >
      <LegalSection title="Email">
        <p style={{ marginTop: 0, marginBottom: 0 }}>
          Contact / grievance email:{" "}
          <a href="mailto:samarthsharma428@gmail.com" style={legalLinkStyle}>samarthsharma428@gmail.com</a>
        </p>
      </LegalSection>

      <LegalSection title="GitHub issues">
        <p style={{ marginTop: 0, marginBottom: 0 }}>
          Found a bug or want to suggest an improvement? Open an issue on GitHub:{" "}
          <a href="https://github.com/samarth2030/arthsutra77/issues" target="_blank" rel="noopener noreferrer" style={legalLinkStyle}>
            github.com/samarth2030/arthsutra77/issues
          </a>.
        </p>
      </LegalSection>

      <LegalSection title="Important boundaries">
        <p style={{ marginTop: 0 }}>
          ArthSutra does <strong>not</strong> collect financial documents and does <strong>not</strong> provide personalized tax, investment, or legal advice.
        </p>
        <p style={{ marginBottom: 0 }}>
          Please do not send sensitive personal or financial documents (such as PAN, Aadhaar, bank statements, or tax returns) by email.
          For official guidance, use the Income Tax Department portal or consult a qualified professional.
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}

