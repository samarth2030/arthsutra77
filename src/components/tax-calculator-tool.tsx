"use client";

import { useMemo, useState } from "react";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Divider } from "@astryxdesign/core/Divider";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { calculateIncomeTax, type TaxInput } from "@/lib/calculations/tax";
import { downloadCsv, inr, inrAxis, pct } from "@/lib/format";
import type { ReactNode } from "react";
import { SafeRender } from "@/components/safe-render";

const CHART = { orangeDeep: "#C65A20", grid: "#B8BBBE" };

const safePos = (v: number | null | undefined, fallback = 0) => {
  const n = typeof v === "number" && Number.isFinite(v) ? v : fallback;
  return Math.max(0, n);
};

function Metric({ label, value, tone = "primary", note }: { label: string; value: string; tone?: "primary" | "secondary" | "accent"; note?: string }) {
  return (
    <VStack gap={1}>
      <Text type="supporting" color="secondary">{label}</Text>
      <Text type="label" color={tone}>{value}</Text>
      {note ? <Text type="supporting" color="secondary">{note}</Text> : null}
    </VStack>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <HStack gap={2} hAlign="between" vAlign="start">
      <Text type="supporting" color="secondary">{label}</Text>
      <Text type="supporting" color="primary">{value}</Text>
    </HStack>
  );
}

function SourceNote({ children }: { children: ReactNode }) {
  return <Text type="supporting" color="secondary">{children}</Text>;
}

export function TaxCalculatorTool() {
  const [taxInput, setTaxInput] = useState<TaxInput>({
    annualIncome: 1200000,
    regime: "new",
    financialYear: "FY2025-26",
    standardDeduction: 75000,
    deductions80C: 150000,
    deductions80D: 25000,
    nps80CCD1B: 0,
    hraExempt: 0,
  });

  const taxResult = useMemo(() => calculateIncomeTax(taxInput), [taxInput]);
  const taxCompareNew = useMemo(() => calculateIncomeTax({ ...taxInput, regime: "new" }), [taxInput]);
  const taxCompareOld = useMemo(() => calculateIncomeTax({ ...taxInput, regime: "old" }), [taxInput]);
  const takeHome = Math.max(0, taxResult.grossIncome - taxResult.totalTax);
  const recommendedRegime = taxCompareNew.totalTax <= taxCompareOld.totalTax ? "New regime" : "Old regime";
  const regimeSavings = Math.abs(taxCompareNew.totalTax - taxCompareOld.totalTax);

  const exportTaxCsv = () =>
    downloadCsv("arthsutra-tax-report.csv", [
      ["Field", "Value"],
      ["Financial year", taxResult.fyLabel],
      ["Regime", taxResult.regimeLabel],
      ["Gross income", taxResult.grossIncome],
      ["Total deductions", taxResult.totalDeductions],
      ["Taxable income", taxResult.taxableIncome],
      ["Slab tax", taxResult.slabTax],
      ["Rebate 87A", taxResult.rebate87A],
      ["Surcharge", taxResult.surcharge],
      ["Cess", taxResult.cess],
      ["Total tax", taxResult.totalTax],
      ["Effective rate %", taxResult.effectiveRate.toFixed(2)],
      ["Monthly tax", taxResult.monthlyTax],
      [],
      ["Slab", "Taxable at rate", "Rate %", "Tax"],
      ...taxResult.slabs.map((s) => [s.label, s.taxableAtRate, (s.rate * 100).toFixed(0), s.tax]),
      [],
      ["Notes"],
      ...taxResult.notes.map((n) => [n]),
    ]);

  return (
    <VStack gap={4}>
      <HStack gap={3} hAlign="between" vAlign="end" wrap="wrap">
        <VStack gap={1}>
          <Text type="supporting" color="secondary">TAX CALCULATOR</Text>
          <Heading level={2}>Compare New vs Old regime for FY 2025-26</Heading>
          <Text type="body" color="secondary">INR (en-IN). Estimate only — not financial, tax, or legal advice.</Text>
        </VStack>
        <Button label="Export CSV" variant="secondary" onClick={exportTaxCsv} />
      </HStack>

      <Grid columns={{ minWidth: 280, max: 2 }} gap={4} align="start">
        <Card padding={4}>
          <VStack gap={4}>
            <Heading level={3}>Income tax inputs</Heading>
            <NumberInput label="Annual gross income (INR)" value={taxInput.annualIncome} onChange={(v) => setTaxInput({ ...taxInput, annualIncome: safePos(v, 0) })} min={0} step={10000} />
            <HStack gap={2} wrap="wrap">
              <Button label="New regime" size="sm" variant={taxInput.regime === "new" ? "primary" : "secondary"} onClick={() => setTaxInput({ ...taxInput, regime: "new", standardDeduction: 75000 })} />
              <Button label="Old regime" size="sm" variant={taxInput.regime === "old" ? "primary" : "secondary"} onClick={() => setTaxInput({ ...taxInput, regime: "old", standardDeduction: 50000 })} />
            </HStack>
            <HStack gap={2} wrap="wrap">
              <Button label="FY 2025-26" size="sm" variant={taxInput.financialYear === "FY2025-26" ? "primary" : "secondary"} onClick={() => setTaxInput({ ...taxInput, financialYear: "FY2025-26" })} />
              <Button label="FY 2024-25" size="sm" variant={taxInput.financialYear === "FY2024-25" ? "primary" : "secondary"} onClick={() => setTaxInput({ ...taxInput, financialYear: "FY2024-25" })} />
            </HStack>
            <NumberInput label="Standard deduction (INR)" value={taxInput.standardDeduction ?? 0} onChange={(v) => setTaxInput({ ...taxInput, standardDeduction: safePos(v, 0) })} min={0} step={5000} />
            <Divider />
            <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
              <Text type="label">Deductions (old regime)</Text>
              {taxInput.regime === "new" ? <Text type="supporting" color="secondary">Used for Old vs New comparison only</Text> : null}
            </HStack>
            <div style={{ display: "grid", gap: 16, opacity: taxInput.regime === "new" ? 0.62 : 1, transition: "opacity 160ms ease" }}>
              <NumberInput label="Section 80C (max 1,50,000)" value={taxInput.deductions80C ?? 0} onChange={(v) => setTaxInput({ ...taxInput, deductions80C: safePos(v, 0) })} min={0} step={5000} />
              <NumberInput label="Section 80D health insurance (simplified cap 1,00,000)" value={taxInput.deductions80D ?? 0} onChange={(v) => setTaxInput({ ...taxInput, deductions80D: safePos(v, 0) })} min={0} step={1000} />
              <NumberInput label="NPS 80CCD(1B) (max 50,000)" value={taxInput.nps80CCD1B ?? 0} onChange={(v) => setTaxInput({ ...taxInput, nps80CCD1B: safePos(v, 0) })} min={0} step={1000} />
              <NumberInput label="HRA exempt (entered amount)" value={taxInput.hraExempt ?? 0} onChange={(v) => setTaxInput({ ...taxInput, hraExempt: safePos(v, 0) })} min={0} step={5000} />
            </div>
            <SourceNote>HRA exemption is complex (rent, salary structure, city). Enter the exempt amount if you know it; this tool does not compute HRA eligibility.</SourceNote>
          </VStack>
        </Card>

        <Card padding={4}>
          <VStack gap={4}>
            <Heading level={3}>Result</Heading>
            <Grid columns={{ minWidth: 140, max: 2 }} gap={3}>
              <Metric label="Gross income" value={inr(taxResult.grossIncome)} />
              <Metric label="Taxable income" value={inr(taxResult.taxableIncome)} />
              <Metric label="Total tax" value={inr(taxResult.totalTax)} tone="accent" />
              <Metric label="Take-home (annual)" value={inr(takeHome)} />
              <Metric label="Effective rate" value={pct(taxResult.effectiveRate)} />
              <Metric label="Monthly tax" value={inr(taxResult.monthlyTax)} />
            </Grid>
            <Divider />
            <VStack gap={2}>
              <Text type="label">Slab breakdown ({taxResult.fyLabel})</Text>
              {taxResult.slabs.filter((s) => s.taxableAtRate > 0 || s.tax > 0).map((s) => (
                <HStack key={s.label} gap={2} hAlign="between">
                  <Text type="supporting" color="secondary">{s.label} @ {pct(s.rate * 100, 0)}</Text>
                  <Text type="supporting">{inr(s.tax)}</Text>
                </HStack>
              ))}
              <InfoRow label="Cess (4%)" value={inr(taxResult.cess)} />
              <InfoRow label="Surcharge" value={inr(taxResult.surcharge)} />
              <InfoRow label="Rebate 87A" value={`- ${inr(taxResult.rebate87A)}`} />
            </VStack>
            <Divider />
            <VStack gap={2}>
              <Text type="label">Old vs New comparison (same inputs)</Text>
              <InfoRow label="New regime tax" value={inr(taxCompareNew.totalTax)} />
              <InfoRow label="Old regime tax" value={inr(taxCompareOld.totalTax)} />
              <InfoRow label="Recommended" value={`${recommendedRegime} (saves ${inr(regimeSavings)})`} />
              <VStack gap={0} maxWidth="100%">
                <div style={{ width: "100%", minWidth: 0, height: "clamp(220px, 38dvh, 300px)", minHeight: 220, position: "relative" }}>
                  <SafeRender name="Chart" fallback={<div style={{ minHeight: 220, display: "grid", placeItems: "center", border: "1px solid #B8BBBE", color: "#55585B", padding: 16, textAlign: "center" }}>Chart unavailable on this device.</div>}>
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
                      <BarChart data={[{ name: "New", tax: Math.max(0, taxCompareNew.totalTax), takeHome: Math.max(0, taxCompareNew.grossIncome - taxCompareNew.totalTax) }, { name: "Old", tax: Math.max(0, taxCompareOld.totalTax), takeHome: Math.max(0, taxCompareOld.grossIncome - taxCompareOld.totalTax) }]} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
                        <XAxis dataKey="name" />
                        <YAxis width={52} tickMargin={4} tickFormatter={(v) => inrAxis(Number(v))} />
                        <Tooltip formatter={(v) => inr(Number(v ?? 0))} contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8, color: "#F4F4F5" }} labelStyle={{ color: "#F4F4F5", fontWeight: 600 }} itemStyle={{ color: "#E4E4E7" }} cursor={{ fill: "rgba(255,255,255,0.06)" }} />
                        <Legend />
                        <Bar dataKey="tax" name="Tax" fill={CHART.orangeDeep} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="takeHome" name="Take-home" fill="#34B26B" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </SafeRender>
                </div>
              </VStack>
            </VStack>
            {taxResult.notes.length ? (
              <ul style={{ margin: 0, paddingLeft: 18, color: "var(--color-fg-secondary)", display: "grid", gap: 6 }}>
                {taxResult.notes.map((n, i) => <li key={i}><Text type="supporting" color="secondary">{n}</Text></li>)}
              </ul>
            ) : null}
          </VStack>
        </Card>
      </Grid>
    </VStack>
  );
}

