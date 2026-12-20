import type { Metadata } from "next";
import Link from "next/link";
import { Button, Card, Divider, HStack, Heading, Section, Text, VStack } from "@astryxdesign/core";
import SiteFooter from "@/components/site-footer";
import { TaxCalculatorTool } from "@/components/tax-calculator-tool";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "FY 2025-26 New vs Old Tax Regime Calculator (India) | ArthSutra",
  description: "Compare your income tax under FY 2025-26 New and Old regimes in India. Private, instant, no login required.",
  alternates: { canonical: "/calculators/fy-2025-26-tax-regime-comparison" },
  openGraph: {
    title: "FY 2025-26 New vs Old Tax Regime Calculator (India) | ArthSutra",
    description: "Compare your income tax under FY 2025-26 New and Old regimes in India. Private, instant, no login required.",
    url: `${SITE_URL}/calculators/fy-2025-26-tax-regime-comparison`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FY 2025-26 New vs Old Tax Regime Calculator (India) | ArthSutra",
    description: "Compare your income tax under FY 2025-26 New and Old regimes in India. Private, instant, no login required.",
  },
};

export default function TaxRegimeComparisonPage() {
  return (
    <VStack gap={0}>
      <Section padding={5}>
        <VStack gap={4} style={{ maxWidth: 1180, margin: "0 auto", width: "100%" }}>
          <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
            <Link href="/" style={{ textDecoration: "none" }}>
              <Text type="label" color="primary">{SITE_NAME}</Text>
            </Link>
            <HStack gap={2} wrap="wrap">
              <Link href="/" style={{ textDecoration: "none" }}><Button label="Home" variant="ghost" size="sm" /></Link>
              <Link href="/#calculator" style={{ textDecoration: "none" }}><Button label="All calculators" variant="secondary" size="sm" /></Link>
            </HStack>
          </HStack>

          <Card padding={5}>
            <VStack gap={3}>
              <Text type="supporting" color="secondary">INDIA TAX CALCULATOR / FY 2025-26</Text>
              <Heading level={1}>FY 2025-26 New vs Old Tax Regime Calculator (India)</Heading>
              <Text type="body" color="secondary" style={{ maxWidth: 860 }}>
                Compare your income tax under India’s New and Old regimes for FY 2025-26 (AY 2026-27). Adjust income and deductions, see the recommended regime instantly, and export a CSV — all privately in your browser with no login required.
              </Text>
            </VStack>
          </Card>

          <TaxCalculatorTool />

          <Card padding={4}>
            <VStack gap={3}>
              <Text type="supporting" color="secondary">HOW TO THINK ABOUT THE COMPARISON</Text>
              <Heading level={2}>Understanding the FY 2025-26 choice</Heading>
              <Divider />
              <div style={{ color: "var(--color-fg-secondary)", lineHeight: 1.8, fontSize: 15, display: "grid", gap: 14, maxWidth: 920 }}>
                <p style={{ margin: 0 }}>
                  For salaried taxpayers, the standard deduction is the first reduction applied to gross salary before slab tax is calculated. Under the new regime for FY 2025-26, the common salaried standard deduction is ₹75,000, while the old regime commonly uses ₹50,000. This calculator applies the standard deduction you enter and shows how it changes taxable income, effective tax rate, and monthly take-home under each regime.
                </p>
                <p style={{ margin: 0 }}>
                  Section 87A rebate can reduce tax to nil for eligible resident individuals within the prescribed taxable-income limit. In the FY 2025-26 new regime, taxable income up to ₹12,00,000 can qualify for the rebate (marginal relief is not fully modelled here), which is why many middle-income taxpayers see a much lower new-regime tax. The result still includes the 4% health and education cess where tax is payable, and surcharge is handled in a simplified way for higher incomes.
                </p>
                <p style={{ margin: 0 }}>
                  The old regime can still make sense when you legitimately claim substantial deductions and exemptions such as 80C investments, 80D health insurance, NPS under 80CCD(1B), or HRA exemption. Because the new regime generally ignores most of these, the right choice depends on your actual numbers rather than a rule of thumb. Use the comparison above with your real deduction figures, then verify eligibility and edge cases before filing.
                </p>
              </div>
            </VStack>
          </Card>
        </VStack>
      </Section>
      <SiteFooter />
    </VStack>
  );
}
