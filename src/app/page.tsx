"use client";

import { useMemo, useState } from "react";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Slider } from "@astryxdesign/core/Slider";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Section } from "@astryxdesign/core/Section";
import { Divider } from "@astryxdesign/core/Divider";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Legend, PieChart, Pie, Cell } from "recharts";
import { calculateIncomeTax, type TaxInput } from "@/lib/calculations/tax";
import { calculateSIP, type SIPInput } from "@/lib/calculations/investment";
import { calculateLoan, type LoanInput } from "@/lib/calculations/loan";
import { calculateRetirement, type RetirementInput } from "@/lib/calculations/retirement";
import { calculateBudget, DEFAULT_BUDGET, type BudgetItem } from "@/lib/calculations/budget";
import { downloadCsv, inr, inrAxis, inrCompact, pct } from "@/lib/format";
import { GrowthFigure } from "@/components/growth-figure-host";
import { SafeRender } from "@/components/safe-render";
import SiteFooter from "@/components/site-footer";

type Tab = "tax" | "sip" | "loan" | "retirement" | "budget";
const TABS: { id: Tab; label: string; hint: string }[] = [
  { id: "tax", label: "Income tax", hint: "Regime compare, slab breakdown" },
  { id: "sip", label: "SIP", hint: "Compounding with step-up and lump sum" },
  { id: "loan", label: "Loan", hint: "EMI, amortization, prepayment" },
  { id: "retirement", label: "Retirement", hint: "Corpus gap and readiness" },
  { id: "budget", label: "Budget", hint: "Monthly cashflow clarity" },
];
const CHART = { orange: "var(--color-accent-solid)", orangeDeep: "#C65A20", orangeSoft: "#FF9A50", ink: "#55585B", grid: "#B8BBBE" };
const NAV = [{ label: "Calculator", target: "calculator" }, { label: "Tax Brackets", target: "tax-brackets" }, { label: "Deductions", target: "deductions" }, { label: "Open Source", target: "open-source" }];

const safeNum = (v: number | null | undefined, fallback = 0) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
const safePos = (v: number | null | undefined, fallback = 0) => Math.max(0, safeNum(v, fallback));
const safeInt = (v: number | null | undefined, fallback: number, min = 0) => Math.max(min, Math.round(safeNum(v, fallback)));

function scrollToId(id: string) { if (typeof document === "undefined") return; const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }
function Metric({ label, value, tone = "primary", note }: { label: string; value: string; tone?: "primary" | "secondary" | "accent"; note?: string }) {
  return (<VStack gap={1}><Text type="supporting" color="secondary">{label}</Text><Text type="label" color={tone}>{value}</Text>{note ? <Text type="supporting" color="secondary">{note}</Text> : null}</VStack>);
}
function InfoRow({ label, value }: { label: string; value: string }) {
  return (<HStack gap={2} hAlign="between" vAlign="start"><Text type="supporting" color="secondary">{label}</Text><Text type="supporting" color="primary">{value}</Text></HStack>);
}
function SourceNote({ children }: { children: React.ReactNode }) { return <Text type="supporting" color="secondary">{children}</Text>; }

export default function Home() {
  const [tab, setTab] = useState<Tab>("tax");
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [figureRead, setFigureRead] = useState("start the habit â€¢ YEAR 1 OF 6");
  const [taxInput, setTaxInput] = useState<TaxInput>({ annualIncome: 1200000, regime: "new", financialYear: "FY2025-26", standardDeduction: 75000, deductions80C: 150000, deductions80D: 25000, nps80CCD1B: 0, hraExempt: 0 });
  const [sipInput, setSipInput] = useState<SIPInput>({ monthlyInvestment: 25000, annualReturnPct: 12, years: 15, stepUpPctPerYear: 10, lumpSum: 100000 });
  const [loanInput, setLoanInput] = useState<LoanInput>({ principal: 5000000, annualRatePct: 8.5, years: 20 });
  const [loanPrepay, setLoanPrepay] = useState(0);
  const [retInput, setRetInput] = useState<RetirementInput>({ currentAge: 30, retirementAge: 60, monthlyExpenseToday: 60000, inflationPct: 6, preRetirementReturnPct: 12, postRetirementReturnPct: 7, currentCorpus: 1000000, monthlySip: 25000, lifeExpectancy: 85 });
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(DEFAULT_BUDGET);

  const taxResult = useMemo(() => calculateIncomeTax(taxInput), [taxInput]);
  const taxCompareNew = useMemo(() => calculateIncomeTax({ ...taxInput, regime: "new" }), [taxInput]);
  const taxCompareOld = useMemo(() => calculateIncomeTax({ ...taxInput, regime: "old" }), [taxInput]);
  const sipResult = useMemo(() => calculateSIP(sipInput), [sipInput]);
  const loanResult = useMemo(() => calculateLoan(loanInput), [loanInput]);
  const loanPrepayResult = useMemo(() => {
    const P = safePos(loanInput.principal, 0);
    const r = safePos(loanInput.annualRatePct, 0) / 100 / 12;
    const emi = Number.isFinite(loanResult.emi) ? loanResult.emi : 0;
    const extra = safePos(loanPrepay, 0);
    const nMax = safeInt(loanInput.years, 1, 1) * 12;
    if (P <= 0 || emi <= 0 || (r > 0 && emi + extra <= P * r)) {
      return { months: nMax, totalInterest: loanResult.totalInterest, totalPayment: loanResult.totalPayment, interestSaved: 0, monthsSaved: 0, payoffLabel: `${safeInt(loanInput.years, 1, 1)}y 0m` };
    }
    let balance = P;
    let months = 0;
    let interest = 0;
    while (balance > 0.5 && months < nMax + 1200) {
      const i = balance * r;
      const payment = emi + extra;
      const p = Math.min(balance, payment - i);
      if (p <= 0) break;
      balance -= p;
      interest += i;
      months++;
      if (months >= nMax && balance <= 0.5) break;
    }
    return { months, totalInterest: Math.round(interest), totalPayment: Math.round(P + interest), interestSaved: Math.max(0, Math.round(loanResult.totalInterest - interest)), monthsSaved: Math.max(0, nMax - months), payoffLabel: `${Math.floor(months / 12)}y ${months % 12}m` };
  }, [loanInput, loanResult, loanPrepay]);
  const retResult = useMemo(() => calculateRetirement(retInput), [retInput]);
  const budgetResult = useMemo(() => calculateBudget(budgetItems), [budgetItems]);

  const exportTaxCsv = () => downloadCsv("arthsutra-tax-report.csv", [["Field","Value"],["Financial year",taxResult.fyLabel],["Regime",taxResult.regimeLabel],["Gross income",taxResult.grossIncome],["Total deductions",taxResult.totalDeductions],["Taxable income",taxResult.taxableIncome],["Slab tax",taxResult.slabTax],["Rebate 87A",taxResult.rebate87A],["Surcharge",taxResult.surcharge],["Cess",taxResult.cess],["Total tax",taxResult.totalTax],["Effective rate %",taxResult.effectiveRate.toFixed(2)],["Monthly tax",taxResult.monthlyTax],[],["Slab","Taxable at rate","Rate %","Tax"],...taxResult.slabs.map((s)=>[s.label,s.taxableAtRate,(s.rate*100).toFixed(0),s.tax]),[],["Notes"],...taxResult.notes.map((n)=>[n])]);
  const exportSipCsv = () => downloadCsv("arthsutra-sip-report.csv", [["Year","Invested (INR)","Value (INR)","Gains (INR)"],...sipResult.schedule.map((s)=>[s.year,s.invested,s.value,s.gains]),[],["Total invested",sipResult.totalInvested],["Maturity value",sipResult.maturityValue],["Total gains",sipResult.totalGains]]);
  const exportLoanCsv = () => downloadCsv("arthsutra-loan-report.csv", [["Month","EMI","Principal","Interest","Balance","Total interest paid"],...loanResult.schedule.map((m)=>[m.month,m.emi,m.principal,m.interest,m.balance,m.totalInterestPaid]),[],["EMI",loanResult.emi],["Total interest",loanResult.totalInterest],["Total payment",loanResult.totalPayment],["Prepayment extra/month",loanPrepay],["Interest saved (prepay)",loanPrepayResult.interestSaved],["Months saved (prepay)",loanPrepayResult.monthsSaved]]);
  const exportRetCsv = () => downloadCsv("arthsutra-retirement-report.csv", [["Age","Corpus (INR)","Phase"],...retResult.projection.map((p)=>[p.age,p.corpus,p.phase]),[],["Required corpus",retResult.requiredCorpus],["Projected corpus",retResult.projectedCorpus],["Gap (positive means shortfall)",retResult.gap],["Required monthly SIP",Math.round(retResult.requiredMonthlySip)]]);
  const exportBudgetCsv = () => downloadCsv("arthsutra-budget-report.csv", [["Category","Type","Amount (INR)"],...budgetResult.byCategory.map((c)=>[c.category,c.type,c.amount]),[],["Total income",budgetResult.totalIncome],["Total expense",budgetResult.totalExpense],["Savings",budgetResult.savings],["Savings rate %",budgetResult.savingsRate.toFixed(2)]]);
  const exportActiveCsv = () => { if (tab === "tax") exportTaxCsv(); else if (tab === "sip") exportSipCsv(); else if (tab === "loan") exportLoanCsv(); else if (tab === "retirement") exportRetCsv(); else exportBudgetCsv(); };

  const taxShare = taxResult.grossIncome > 0 ? (taxResult.totalTax / taxResult.grossIncome) * 100 : 0;
  const takeHome = Math.max(0, taxResult.grossIncome - taxResult.totalTax);
  const takeHomeShare = taxResult.grossIncome > 0 ? (takeHome / taxResult.grossIncome) * 100 : 0;
  const recommendedRegime = taxCompareNew.totalTax <= taxCompareOld.totalTax ? "New regime" : "Old regime";
  const regimeSavings = Math.abs(taxCompareNew.totalTax - taxCompareOld.totalTax);

  const onSearch = (q: string) => {
    setSearchQuery(q); const s = q.toLowerCase().trim(); if (!s) return;
    const map: { keys: string[]; action: () => void }[] = [
      { keys: ["tax","income","slab","80c","hra","regime"], action: () => { setTab("tax"); scrollToId("calculator"); } },
      { keys: ["sip","invest","mutual","step","lump"], action: () => { setTab("sip"); scrollToId("calculator"); } },
      { keys: ["loan","emi","prepay","amort"], action: () => { setTab("loan"); scrollToId("calculator"); } },
      { keys: ["retire","corpus","pension"], action: () => { setTab("retirement"); scrollToId("calculator"); } },
      { keys: ["budget","expense","saving","salary"], action: () => { setTab("budget"); scrollToId("calculator"); } },
      { keys: ["method","formula","assumption"], action: () => scrollToId("methodology") },
      { keys: ["deduct","80d","nps"], action: () => scrollToId("deductions") },
      { keys: ["bracket"], action: () => scrollToId("tax-brackets") },
      { keys: ["open","source","github"], action: () => scrollToId("open-source") },
      { keys: ["how","works"], action: () => scrollToId("how-it-works") },
    ];
    const found = map.find((m) => m.keys.some((k) => s.includes(k))); if (found) { found.action(); setSearchOpen(false); }
  };
  const navGo = (target: string) => { if (target === "calculator") scrollToId("calculator"); else scrollToId(target); setNavOpen(false); };
  const budgetPie = budgetResult.expenseShare.map((e, i) => ({ ...e, color: [CHART.orange, CHART.orangeDeep, CHART.orangeSoft, "#8F9397", "#A9ACAF", "#74777A", "#C5C7C9", "#55585B"][i % 8] })).filter((e) => e.amount > 0);
  return (
    <VStack gap={0}>
      <Section padding={4} id="top">
        <HStack gap={3} hAlign="between" vAlign="center" wrap="nowrap" className="top-nav-bar">
          <HStack gap={2} vAlign="center" wrap="nowrap">
            <div className="mobile-only">
              <IconButton icon={<Icon icon={navOpen ? "close" : "menu"} />} label={navOpen ? "Close menu" : "Open menu"} variant="ghost" size="sm" onClick={() => setNavOpen((v) => !v)} aria-expanded={navOpen} aria-controls="mobile-nav" />
            </div>
            <Button label="ArthSutra" variant="ghost" size="sm" onClick={() => { scrollToId("top"); setNavOpen(false); }} />
            <nav className="desktop-nav" aria-label="Primary navigation">
              <HStack gap={1} vAlign="center" wrap="wrap">
                {NAV.map((n) => <Button key={n.target} label={n.label} variant="ghost" size="sm" onClick={() => navGo(n.target)} />)}
              </HStack>
            </nav>
          </HStack>
          <HStack gap={2} vAlign="center" wrap="nowrap">
            <div className="desktop-nav">
              <IconButton icon={<Icon icon="search" />} label="Search calculators and topics" variant="ghost" size="sm" onClick={() => setSearchOpen((v) => !v)} />
              <Button label="Methodology" variant="ghost" size="sm" onClick={() => scrollToId("methodology")} />
            </div>
            <Button label="Estimate Now" variant="primary" size="sm" onClick={() => { setTab("tax"); scrollToId("calculator"); }} />
          </HStack>
        </HStack>
        {navOpen ? (
          <div id="mobile-nav" className="mobile-only">
            <Card padding={3}><VStack gap={2}><Text type="supporting" color="secondary">NAVIGATION</Text>{NAV.map((n) => <Button key={n.target} label={n.label} variant="secondary" onClick={() => navGo(n.target)} />)}<Button label="Methodology" variant="secondary" onClick={() => navGo("methodology")} /><Button label="How it works" variant="secondary" onClick={() => navGo("how-it-works")} /><Button label="Search" variant="secondary" onClick={() => { setSearchOpen(true); setNavOpen(false); }} /></VStack></Card>
          </div>
        ) : null}
        {searchOpen ? (<Card padding={3}><VStack gap={3}><Text type="supporting" color="secondary">SEARCH ARTHSUTRA</Text><HStack gap={2} vAlign="end" wrap="wrap"><TextInput label="Find a calculator or topic" value={searchQuery} onChange={setSearchQuery} placeholder="Try: tax, SIP, loan, retirement, budget, methodology" /><Button label="Go" variant="primary" onClick={() => onSearch(searchQuery)} /></HStack><HStack gap={2} wrap="wrap">{TABS.map((t) => <Button key={t.id} label={t.label} size="sm" variant="secondary" onClick={() => { setTab(t.id); scrollToId("calculator"); setSearchOpen(false); }} />)}<Button label="Methodology" size="sm" variant="secondary" onClick={() => { scrollToId("methodology"); setSearchOpen(false); }} /></HStack></VStack></Card>) : null}
      </Section>

      <Section padding={6} id="hero">
        <Grid columns={{ minWidth: 280, max: 2 }} gap={6} align="start">
          <div className="hero-left-col">
            <VStack gap={3}>
              <Text type="supporting" color="secondary">INDIA FINANCIAL CLARITY / OPEN SOURCE</Text>
              <Heading level={1} type="display-1"><Text as="span" type="inherit" color="primary">Estimate beyond </Text><Text as="span" type="inherit" color="accent">guesswork.</Text></Heading>
              <Text type="large" color="secondary">ArthSutra turns Indian money decisions into clear numbers - tax, SIP, loans, retirement, and monthly budgets with transparent assumptions.</Text>
            </VStack>
            <HStack gap={3} vAlign="center" wrap="wrap">
              <Button label="Start Estimating" variant="primary" onClick={() => { setTab("tax"); scrollToId("calculator"); }} />
              <HStack gap={2} vAlign="center"><IconButton icon={<Icon icon="arrowDown" />} label="How it works" variant="secondary" onClick={() => scrollToId("how-it-works")} /><Text type="label" color="secondary">How it works</Text></HStack>
            </HStack>
            <div className="hero-metrics" aria-label="Key preview metrics">
              <Metric label="Tax due (preview)" value={inrCompact(taxResult.totalTax)} tone="accent" note={taxResult.fyLabel} />
              <Metric label="SIP value (15y)" value={inrCompact(sipResult.maturityValue)} note="Projection, not guarantee" />
              <Metric label="Savings rate" value={pct(budgetResult.savingsRate)} note={budgetResult.savings >= 0 ? "Surplus" : "Deficit"} />
            </div>
            <div className="hero-trust-strip" aria-label="ArthSutra trust highlights">
              <div className="hero-trust-item">
                <span className="hero-trust-mark" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 3 19 6v5c0 5-3 7.5-7 9-4-1.5-7-4-7-9V6l7-3Z" stroke="currentColor" strokeWidth="1.6"/><path d="m9 12 2 2 4-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </span>
                <div className="hero-trust-copy">
                  <Text type="label" color="primary">100% Private</Text>
                  <Text type="supporting" color="secondary">Calculations run locally in your browser.</Text>
                </div>
              </div>
              <div className="hero-trust-item">
                <span className="hero-trust-mark" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.6"/><path d="M8 3v4M16 3v4M3.5 10h17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                </span>
                <div className="hero-trust-copy">
                  <Text type="label" color="primary">FY 2025-26 Ready</Text>
                  <Text type="supporting" color="secondary">Updated Union Budget 2025 tax slabs.</Text>
                </div>
              </div>
              <div className="hero-trust-item">
                <span className="hero-trust-mark" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="m8 9-3 3 3 3M16 9l3 3-3 3M13 7l-2 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </span>
                <div className="hero-trust-copy">
                  <Text type="label" color="primary">Open Source</Text>
                  <Text type="supporting" color="secondary">Transparent formulas, zero sign-up required.</Text>
                </div>
              </div>
            </div>
            <p className="hero-signature">For you, for us, by <span className="hero-signature-name">Samarth</span>.</p>
          </div>
          <VStack gap={4}>
            <Card padding={4}>
              <VStack gap={4}>
                <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
                  <VStack gap={1}><Text type="label" color="primary">Tax Estimator Preview</Text><Text type="supporting" color="secondary">Live estimate. Select regime and financial year.</Text></VStack>
                  <HStack gap={1} wrap="wrap">
                    <Button label="New" size="sm" variant={taxInput.regime === "new" ? "primary" : "secondary"} onClick={() => setTaxInput({ ...taxInput, regime: "new", standardDeduction: 75000 })} />
                    <Button label="Old" size="sm" variant={taxInput.regime === "old" ? "primary" : "secondary"} onClick={() => setTaxInput({ ...taxInput, regime: "old", standardDeduction: 50000 })} />
                  </HStack>
                </HStack>
                <HStack gap={2} wrap="wrap">
                  <Button label="FY 2025-26" size="sm" variant={taxInput.financialYear === "FY2025-26" ? "primary" : "secondary"} onClick={() => setTaxInput({ ...taxInput, financialYear: "FY2025-26", regime: "new", standardDeduction: 75000 })} />
                  <Button label="FY 2024-25" size="sm" variant={taxInput.financialYear === "FY2024-25" ? "primary" : "secondary"} onClick={() => setTaxInput({ ...taxInput, financialYear: "FY2024-25" })} />
                </HStack>
                <NumberInput label="Gross annual income (INR)" value={taxInput.annualIncome} onChange={(v) => setTaxInput({ ...taxInput, annualIncome: safePos(v, 0) })} min={0} step={10000} />
                <NumberInput label="Deductions total (old regime)" value={(taxInput.deductions80C ?? 0) + (taxInput.deductions80D ?? 0) + (taxInput.nps80CCD1B ?? 0) + (taxInput.hraExempt ?? 0)} onChange={(v) => setTaxInput({ ...taxInput, deductions80C: safePos(v, 0), deductions80D: 0, nps80CCD1B: 0, hraExempt: 0 })} min={0} step={5000} />
                <Divider />
                <VStack gap={2}>
                  <HStack gap={2} hAlign="between"><Text type="supporting" color="secondary">Estimated tax</Text><Text type="label" color="accent">{inr(taxResult.totalTax)}</Text></HStack>
                  <ProgressBar label="Tax share" value={Math.min(taxShare, 100)} max={100} isLabelHidden />
                  <HStack gap={2} hAlign="between"><Text type="supporting" color="secondary">Take-home</Text><Text type="supporting">{inr(takeHome)} ({pct(takeHomeShare)})</Text></HStack>
                  <HStack gap={2} hAlign="between"><Text type="supporting" color="secondary">Effective rate</Text><Text type="supporting">{pct(taxResult.effectiveRate)}</Text></HStack>
                </VStack>
                <SourceNote>Estimate only. {taxResult.regimeLabel} / {taxResult.fyLabel}.</SourceNote>
              </VStack>
            </Card>
            <Card padding={3}>
              <VStack gap={3}>
                <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
                  <VStack gap={1}>
                    <Text type="label" color="primary">Growth Journey</Text>
                    <Text type="supporting" color="secondary">Interactive projection. Hover or tap a year.</Text>
                  </VStack>
                  <Text type="supporting" color="secondary">{figureRead}</Text>
                </HStack>
                <SafeRender name="GrowthFigure" fallback={<div role="img" aria-label="Growth projection illustration" style={{minHeight:260,display:"grid",placeItems:"center",border:"1px solid #494C4F",color:"#55585B",padding:16,textAlign:"center"}}>Growth projection visual unavailable on this device.</div>}><GrowthFigure onRead={setFigureRead} /></SafeRender>
              </VStack>
            </Card>
          </VStack>
        </Grid>
      </Section>
      <Section padding={6} id="calculator">
        <VStack gap={5}>
          <HStack gap={3} hAlign="between" vAlign="end" wrap="wrap">
            <VStack gap={1}>
              <Text type="supporting" color="secondary">CALCULATORS</Text>
              <Heading level={2}>Real numbers. Clear assumptions.</Heading>
              <Text type="body" color="secondary">INR (en-IN). Estimates only - not financial, tax, or legal advice.</Text>
            </VStack>
            <Button label="Export CSV" variant="secondary" onClick={exportActiveCsv} />
          </HStack>
          <div className="calc-tabs-wrap">
            <div className="calc-tabs" role="tablist" aria-label="Calculator type">
              {TABS.map((t) => (
                <div key={t.id} className="calc-tab-item" role="presentation">
                  <Button label={t.label} size="sm" variant={tab === t.id ? "primary" : "secondary"} onClick={() => setTab(t.id)} aria-pressed={tab === t.id} />
                </div>
              ))}
            </div>
          </div>
          <Text type="supporting" color="secondary">{TABS.find((t)=>t.id===tab)?.hint}</Text>

          {tab === "tax" && (
            <Grid columns={{ minWidth: 280, max: 2 }} gap={4} align="start">
              <Card padding={4}><VStack gap={4}>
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
              </VStack></Card>

              <Card padding={4}><VStack gap={4}>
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
                  {taxResult.slabs.filter((s)=>s.taxableAtRate>0 || s.tax>0).map((s) => (
                    <HStack key={s.label} gap={2} hAlign="between"><Text type="supporting" color="secondary">{s.label} @ {pct(s.rate*100,0)}</Text><Text type="supporting">{inr(s.tax)}</Text></HStack>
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
                    <div style={{ width: "100%", minWidth: 0, height: "clamp(220px, 38dvh, 300px)", minHeight: 220, position: "relative" }}><SafeRender name="Chart" fallback={<div style={{minHeight:220,display:"grid",placeItems:"center",border:"1px solid #B8BBBE",color:"#55585B",padding:16,textAlign:"center"}}>Chart unavailable on this device.</div>}><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
                      <BarChart data={[{name:"New", tax:Math.max(0,taxCompareNew.totalTax), takeHome:Math.max(0,taxCompareNew.grossIncome-taxCompareNew.totalTax)},{name:"Old", tax:Math.max(0,taxCompareOld.totalTax), takeHome:Math.max(0,taxCompareOld.grossIncome-taxCompareOld.totalTax)}]} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
                        <XAxis dataKey="name" />
                        <YAxis width={52} tickMargin={4} tickFormatter={(v)=>inrAxis(Number(v))} />
                        <Tooltip
                          formatter={(v)=>inr(Number(v ?? 0))}
                          contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8, color: "#F4F4F5" }}
                          labelStyle={{ color: "#F4F4F5", fontWeight: 600 }}
                          itemStyle={{ color: "#E4E4E7" }}
                          cursor={{ fill: "rgba(255,255,255,0.06)" }}
                        />
                        <Legend />
                        <Bar dataKey="tax" name="Tax" fill={CHART.orangeDeep} radius={[4,4,0,0]} />
                        <Bar dataKey="takeHome" name="Take-home" fill="#34B26B" radius={[4,4,0,0]} />
                      </BarChart>
                    </ResponsiveContainer></SafeRender></div>
                  </VStack>
                </VStack>
                {taxResult.notes.length ? (
                  <ul style={{ margin: 0, paddingLeft: 18, color: "var(--color-fg-secondary)", display: "grid", gap: 6 }}>
                    {taxResult.notes.map((n, i) => <li key={i}><Text type="supporting" color="secondary">{n}</Text></li>)}
                  </ul>
                ) : null}
              </VStack></Card>
            </Grid>
          )}

          {tab === "sip" && (
            <Grid columns={{ minWidth: 280, max: 2 }} gap={4} align="start">
              <Card padding={4}><VStack gap={4}>
                <Heading level={3}>SIP inputs</Heading>
                <NumberInput label="Monthly investment (INR)" value={sipInput.monthlyInvestment} onChange={(v) => setSipInput({ ...sipInput, monthlyInvestment: safePos(v, 0) })} min={0} step={1000} />
                <NumberInput label="Expected annual return (%)" value={sipInput.annualReturnPct} onChange={(v) => setSipInput({ ...sipInput, annualReturnPct: safePos(v, 0) })} min={0} step={0.5} />
                <NumberInput label="Years" value={sipInput.years} onChange={(v) => setSipInput({ ...sipInput, years: safeInt(v, 1, 1) })} min={1} step={1} />
                <Slider label="Time horizon (years)" min={1} max={40} value={sipInput.years} onChange={(v: number | [number, number]) => setSipInput({ ...sipInput, years: typeof v === "number" ? v : v[0] })} />
                <NumberInput label="Annual step-up (%)" value={sipInput.stepUpPctPerYear ?? 0} onChange={(v) => setSipInput({ ...sipInput, stepUpPctPerYear: safePos(v, 0) })} min={0} step={1} />
                <NumberInput label="Lump sum (optional, INR)" value={sipInput.lumpSum ?? 0} onChange={(v) => setSipInput({ ...sipInput, lumpSum: safePos(v, 0) })} min={0} step={10000} />
                <SourceNote>Returns are assumed and compounded monthly. Actual market returns vary and are not guaranteed.</SourceNote>
              </VStack></Card>
              <Card padding={4}><VStack gap={4}>
                <Heading level={3}>Projection</Heading>
                <Grid columns={{ minWidth: 130, max: 3 }} gap={3}>
                  <Metric label="Total invested" value={inr(sipResult.totalInvested)} />
                  <Metric label="Estimated value" value={inr(sipResult.maturityValue)} tone="accent" />
                  <Metric label="Estimated gains" value={inr(sipResult.totalGains)} />
                </Grid>
                <VStack gap={0} maxWidth="100%">
                  <div style={{ width: "100%", minWidth: 0, height: "clamp(220px, 38dvh, 300px)", minHeight: 220, position: "relative" }}>
                    <SafeRender name="SIP chart" fallback={<div style={{minHeight:220,display:"grid",placeItems:"center",border:"1px solid #B8BBBE",color:"#55585B",padding:16,textAlign:"center"}}>Chart unavailable on this device.</div>}>
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
                      <LineChart data={sipResult.schedule}>
                      <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
                      <XAxis dataKey="year" />
                      <YAxis tickFormatter={(v)=>inrCompact(Number(v))} />
                      <Tooltip formatter={(v)=>inr(Number(v ?? 0))} />
                      <Legend />
                      <Line type="monotone" dataKey="invested" stroke={CHART.ink} dot={false} name="Invested" strokeWidth={2} />
                      <Line type="monotone" dataKey="value" stroke={CHART.orange} dot={false} name="Value" strokeWidth={2.5} />
                      </LineChart>
                    </ResponsiveContainer>
                    </SafeRender>
                  </div>
                </VStack>
                <VStack gap={2}><Text type="label">Year-wise projection</Text>
                  {sipResult.schedule.filter((_,i)=> (i+1)%5===0 || i===sipResult.schedule.length-1).slice(0,8).map((r)=>(
                    <HStack key={r.year} gap={2} hAlign="between"><Text type="supporting" color="secondary">Year {r.year}</Text><Text type="supporting">{inrCompact(r.value)} ({inrCompact(r.gains)} gains)</Text></HStack>
                  ))}
                </VStack>
              </VStack></Card>
            </Grid>
          )}

          {tab === "loan" && (
            <Grid columns={{ minWidth: 280, max: 2 }} gap={4} align="start">
              <Card padding={4}><VStack gap={4}>
                <Heading level={3}>Loan inputs</Heading>
                <NumberInput label="Principal (INR)" value={loanInput.principal} onChange={(v) => setLoanInput({ ...loanInput, principal: safePos(v, 0) })} min={0} step={100000} />
                <NumberInput label="Annual interest rate (%)" value={loanInput.annualRatePct} onChange={(v) => setLoanInput({ ...loanInput, annualRatePct: safePos(v, 0) })} min={0} step={0.1} />
                <NumberInput label="Tenure (years)" value={loanInput.years} onChange={(v) => setLoanInput({ ...loanInput, years: safeInt(v, 1, 1) })} min={1} step={1} />
                <Slider label="Tenure (years)" min={1} max={30} value={loanInput.years} onChange={(v: number | [number, number]) => setLoanInput({ ...loanInput, years: typeof v === "number" ? v : v[0] })} />
                <Divider />
                <Text type="label">Prepayment simulation</Text>
                <NumberInput label="Extra monthly payment (INR)" value={loanPrepay} onChange={(v) => setLoanPrepay(safePos(v, 0))} min={0} step={1000} />
                <SourceNote>Prepayment simulation assumes constant extra payment from month 1 and no prepayment penalty. Actual lender terms vary.</SourceNote>
              </VStack></Card>
              <Card padding={4}><VStack gap={4}>
                <Heading level={3}>Amortization</Heading>
                <Grid columns={{ minWidth: 130, max: 3 }} gap={3}>
                  <Metric label="Monthly EMI" value={inr(loanResult.emi)} tone="accent" />
                  <Metric label="Total interest" value={inr(loanResult.totalInterest)} />
                  <Metric label="Total payment" value={inr(loanResult.totalPayment)} />
                </Grid>
                <VStack gap={1}><Text type="label">Principal vs interest</Text>
                  <HStack gap={2} hAlign="between"><Text type="supporting" color="secondary">Principal</Text><Text type="supporting">{inr(loanInput.principal)}</Text></HStack>
                  <ProgressBar label="Principal share" value={loanResult.totalPayment>0 ? (loanInput.principal/loanResult.totalPayment)*100 : 0} max={100} isLabelHidden />
                  <HStack gap={2} hAlign="between"><Text type="supporting" color="secondary">Interest</Text><Text type="supporting">{inr(loanResult.totalInterest)}</Text></HStack>
                </VStack>
                <VStack gap={0} maxWidth="100%">
                  <div style={{ width: "100%", minWidth: 0, height: "clamp(220px, 38dvh, 300px)", minHeight: 220, position: "relative" }}>
                    <SafeRender name="Loan chart" fallback={<div style={{minHeight:220,display:"grid",placeItems:"center",border:"1px solid #B8BBBE",color:"#55585B",padding:16,textAlign:"center"}}>Chart unavailable on this device.</div>}>
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
                      <LineChart data={loanResult.schedule.filter((_, i) => i % 6 === 0 || i === loanResult.schedule.length - 1)}>
                      <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(v)=>inrCompact(Number(v))} />
                      <Tooltip formatter={(v)=>inr(Number(v ?? 0))} />
                      <Legend />
                      <Line type="monotone" dataKey="balance" stroke={CHART.orange} dot={false} name="Balance" strokeWidth={2.5} />
                      </LineChart>
                    </ResponsiveContainer>
                    </SafeRender>
                  </div>
                </VStack>
                {loanPrepay > 0 ? (<VStack gap={2}><Text type="label">Prepayment impact</Text><InfoRow label="Interest saved" value={inr(loanPrepayResult.interestSaved)} /><InfoRow label="Months saved" value={String(loanPrepayResult.monthsSaved)} /><InfoRow label="New payoff" value={loanPrepayResult.payoffLabel} /></VStack>) : null}
                <VStack gap={2}><Text type="label">Yearly schedule (sample)</Text>
                  {loanResult.yearly.slice(0,6).map((y)=>(<HStack key={y.year} gap={2} hAlign="between"><Text type="supporting" color="secondary">Year {y.year}</Text><Text type="supporting">P {inrCompact(y.principal)} / I {inrCompact(y.interest)}</Text></HStack>))}
                </VStack>
              </VStack></Card>
            </Grid>
          )}

          {tab === "retirement" && (
            <Grid columns={{ minWidth: 280, max: 2 }} gap={4} align="start">
              <Card padding={4}><VStack gap={4}>
                <Heading level={3}>Retirement inputs</Heading>
                <NumberInput label="Current age" value={retInput.currentAge} onChange={(v) => setRetInput({ ...retInput, currentAge: safeInt(v, 18, 18) })} min={18} step={1} />
                <NumberInput label="Retirement age" value={retInput.retirementAge} onChange={(v) => setRetInput({ ...retInput, retirementAge: safeInt(v, retInput.currentAge + 1, retInput.currentAge + 1) })} min={retInput.currentAge + 1} step={1} />
                <NumberInput label="Monthly expense today (INR)" value={retInput.monthlyExpenseToday} onChange={(v) => setRetInput({ ...retInput, monthlyExpenseToday: safePos(v, 0) })} min={0} step={1000} />
                <NumberInput label="Inflation (%)" value={retInput.inflationPct} onChange={(v) => setRetInput({ ...retInput, inflationPct: safePos(v, 0) })} min={0} step={0.25} />
                <NumberInput label="Pre-retirement return (%)" value={retInput.preRetirementReturnPct} onChange={(v) => setRetInput({ ...retInput, preRetirementReturnPct: safePos(v, 0) })} min={0} step={0.25} />
                <NumberInput label="Post-retirement return (%)" value={retInput.postRetirementReturnPct} onChange={(v) => setRetInput({ ...retInput, postRetirementReturnPct: safePos(v, 0) })} min={0} step={0.25} />
                <NumberInput label="Current corpus (INR)" value={retInput.currentCorpus} onChange={(v) => setRetInput({ ...retInput, currentCorpus: safePos(v, 0) })} min={0} step={10000} />
                <NumberInput label="Monthly investment (INR)" value={retInput.monthlySip} onChange={(v) => setRetInput({ ...retInput, monthlySip: safePos(v, 0) })} min={0} step={1000} />
                <NumberInput label="Life expectancy" value={retInput.lifeExpectancy} onChange={(v) => setRetInput({ ...retInput, lifeExpectancy: safeInt(v, retInput.retirementAge + 1, retInput.retirementAge + 1) })} min={retInput.retirementAge + 1} step={1} />
              </VStack></Card>
              <Card padding={4}><VStack gap={4}>
                <Heading level={3}>Readiness</Heading>
                <Grid columns={{ minWidth: 140, max: 2 }} gap={3}>
                  <Metric label="Expense at retirement" value={inr(retResult.expenseAtRetirementMonthly)} note="Monthly, inflation-adjusted" />
                  <Metric label="Corpus needed" value={inr(retResult.requiredCorpus)} tone="accent" />
                  <Metric label="Projected corpus" value={inr(retResult.projectedCorpus)} />
                  <Metric label={retResult.gap <= 0 ? "Surplus" : "Gap"} value={inr(Math.abs(retResult.gap))} tone={retResult.gap <= 0 ? "primary" : "accent"} />
                  <Metric label="Required monthly SIP" value={inr(Math.round(retResult.requiredMonthlySip))} note="To close the gap" />
                  <Metric label="Years in retirement" value={String(retResult.yearsInRetirement)} />
                </Grid>
                <VStack gap={0} maxWidth="100%">
                  <div style={{ width: "100%", minWidth: 0, height: "clamp(220px, 38dvh, 300px)", minHeight: 220, position: "relative" }}>
                    <SafeRender name="Retirement chart" fallback={<div style={{minHeight:220,display:"grid",placeItems:"center",border:"1px solid #B8BBBE",color:"#55585B",padding:16,textAlign:"center"}}>Chart unavailable on this device.</div>}>
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
                      <LineChart data={retResult.projection}>
                      <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
                      <XAxis dataKey="age" />
                      <YAxis tickFormatter={(v)=>inrCompact(Number(v))} />
                      <Tooltip formatter={(v)=>inr(Number(v ?? 0))} labelFormatter={(l)=>`Age ${l}`} />
                      <Line type="monotone" dataKey="corpus" stroke={CHART.orange} dot={false} name="Corpus" strokeWidth={2.5} />
                      </LineChart>
                    </ResponsiveContainer>
                    </SafeRender>
                  </div>
                </VStack>
                <SourceNote>Projection uses constant returns and inflation. Real outcomes vary; use as a planning estimate.</SourceNote>
              </VStack></Card>
            </Grid>
          )}

          {tab === "budget" && (
            <Grid columns={{ minWidth: 280, max: 2 }} gap={4} align="start">
              <Card padding={4}><VStack gap={4}>
                <Heading level={3}>Monthly budget</Heading>
                {budgetItems.map((item, idx) => (
                  <HStack key={item.id} gap={2} vAlign="end" wrap="wrap">
                    <div style={{minWidth:120}}><Text type="supporting" color="secondary">{item.category} ({item.type})</Text></div>
                    <NumberInput label={item.category} value={item.amount} onChange={(v) => { const next = [...budgetItems]; next[idx] = { ...item, amount: safePos(v, 0) }; setBudgetItems(next); }} min={0} step={500} />
                  </HStack>
                ))}
              </VStack></Card>
              <Card padding={4}><VStack gap={4}>
                <Heading level={3}>Summary</Heading>
                <Grid columns={{ minWidth: 130, max: 3 }} gap={3}>
                  <Metric label="Income" value={inr(budgetResult.totalIncome)} />
                  <Metric label="Expense" value={inr(budgetResult.totalExpense)} />
                  <Metric label="Savings" value={inr(budgetResult.savings)} tone="accent" note={pct(budgetResult.savingsRate) + " savings rate"} />
                </Grid>
                <VStack gap={2}>
                  <Text type="label">Category breakdown</Text>
                  {budgetPie.length > 0 ? (
                                        <div style={{ width: "100%", minWidth: 0, height: "clamp(220px, 36dvh, 280px)", minHeight: 220, position: "relative" }}>
                      <SafeRender name="Budget chart" fallback={<div style={{minHeight:220,display:"grid",placeItems:"center",border:"1px solid #B8BBBE",color:"#55585B",padding:16,textAlign:"center"}}>Chart unavailable on this device.</div>}>
                        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
                          <PieChart>
                          <Pie data={budgetPie} dataKey="amount" nameKey="category" innerRadius="45%" outerRadius="70%" paddingAngle={2}>
                            {budgetPie.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                          </Pie>
                          <Tooltip formatter={(v)=>inr(Number(v ?? 0))} />
                          <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </SafeRender>
                    </div>
                  ) : <Text type="supporting" color="secondary">Add amounts to see a breakdown chart.</Text>}
                </VStack>
                <VStack gap={2}>{budgetResult.expenseShare.map((e)=>(<HStack key={e.category} gap={2} hAlign="between"><Text type="supporting" color="secondary">{e.category}</Text><Text type="supporting">{inr(e.amount)} ({pct(e.share)})</Text></HStack>))}</VStack>
              </VStack></Card>
            </Grid>
          )}
        </VStack>
      </Section>
      <Section padding={6} id="how-it-works">
        <Grid columns={{ minWidth: 280, max: 3 }} gap={4} align="start">
          <Card padding={4}><VStack gap={2}><Text type="supporting" color="secondary">01</Text><Heading level={3}>Pick a calculator</Heading><Text type="body" color="secondary">Choose tax, SIP, loan, retirement, or budget. Each tool is tuned for Indian INR decisions.</Text></VStack></Card>
          <Card padding={4}><VStack gap={2}><Text type="supporting" color="secondary">02</Text><Heading level={3}>Adjust real inputs</Heading><Text type="body" color="secondary">Move values and see results update instantly. Assumptions stay visible, not buried.</Text></VStack></Card>
          <Card padding={4}><VStack gap={2}><Text type="supporting" color="secondary">03</Text><Heading level={3}>Export and decide</Heading><Text type="body" color="secondary">Download a CSV report for your records. Use the numbers as an estimate before you act.</Text></VStack></Card>
        </Grid>
      </Section>

      <Section padding={6} id="tax-brackets">
        <VStack gap={4}>
          <VStack gap={1}><Text type="supporting" color="secondary">TAX BRACKETS</Text><Heading level={2}>Income tax slabs (India)</Heading><Text type="body" color="secondary">Simplified view for resident individuals. Verify on the official Income Tax Department site before filing.</Text></VStack>
          <Grid columns={{ minWidth: 300, max: 2 }} gap={4} align="start">
            <Card padding={4}><VStack gap={3}><Heading level={3}>New regime (FY 2025-26 / AY 2026-27)</Heading><Text type="supporting" color="secondary">Default regime u/s 115BAC. Standard deduction ?75,000 (salaried) reflected in defaults.</Text>
              <InfoRow label="?0 - ?4,00,000" value="0%" />
              <InfoRow label="?4,00,001 - ?8,00,000" value="5%" />
              <InfoRow label="?8,00,001 - ?12,00,000" value="10%" />
              <InfoRow label="?12,00,001 - ?16,00,000" value="15%" />
              <InfoRow label="?16,00,001 - ?20,00,000" value="20%" />
              <InfoRow label="?20,00,001 - ?24,00,000" value="25%" />
              <InfoRow label="Above ?24,00,000" value="30%" />
              <Divider />
              <SourceNote>Rebate u/s 87A: resident individual with taxable income up to ?12,00,000 pays no tax under new regime (marginal relief may apply). Cess 4%.</SourceNote>
            </VStack></Card>
            <Card padding={4}><VStack gap={3}><Heading level={3}>Old regime (FY 2024-25 / FY 2025-26)</Heading><Text type="supporting" color="secondary">Allows deductions/exemptions (80C, 80D, HRA etc.) subject to rules. Standard deduction ?50,000 (salaried).</Text>
              <InfoRow label="?0 - ?2,50,000" value="0%" />
              <InfoRow label="?2,50,001 - ?5,00,000" value="5%" />
              <InfoRow label="?5,00,001 - ?10,00,000" value="20%" />
              <InfoRow label="Above ?10,00,000" value="30%" />
              <Divider />
              <SourceNote>Rebate u/s 87A: taxable income up to ?5,00,000 (max ?12,500). Surcharge/marginal relief not fully modelled. Senior citizen slabs differ.</SourceNote>
            </VStack></Card>
          </Grid>
        </VStack>
      </Section>

      <Section padding={6} id="deductions">
        <VStack gap={4}>
          <VStack gap={1}><Text type="supporting" color="secondary">DEDUCTIONS GUIDE</Text><Heading level={2}>Common deductions (old regime)</Heading><Text type="body" color="secondary">Availability depends on regime, eligibility, and proof. This is a simplified guide, not tax advice.</Text></VStack>
          <Grid columns={{ minWidth: 260, max: 3 }} gap={4} align="start">
            <Card padding={4}><VStack gap={2}><Heading level={4}>Section 80C</Heading><Text type="body" color="secondary">Up to ?1,50,000. Includes PPF, ELSS, EPF, life insurance premium, tuition fees, principal on home loan (conditions apply).</Text></VStack></Card>
            <Card padding={4}><VStack gap={2}><Heading level={4}>Section 80D</Heading><Text type="body" color="secondary">Health insurance premium. Limits vary by age (self/family/parents) and senior citizen status. Calculator uses a simplified cap.</Text></VStack></Card>
            <Card padding={4}><VStack gap={2}><Heading level={4}>NPS 80CCD(1B)</Heading><Text type="body" color="secondary">Additional ?50,000 for NPS contribution (over 80C) in old regime, subject to conditions.</Text></VStack></Card>
            <Card padding={4}><VStack gap={2}><Heading level={4}>HRA exemption</Heading><Text type="body" color="secondary">Depends on salary, rent paid, HRA received, and city (metro/non-metro). Enter exempt amount if known; not auto-calculated here.</Text></VStack></Card>
            <Card padding={4}><VStack gap={2}><Heading level={4}>Standard deduction</Heading><Text type="body" color="secondary">Available to salaried/pensioners. ?75,000 in new regime (FY 2024-25 onwards) / ?50,000 in old regime (common values).</Text></VStack></Card>
            <Card padding={4}><VStack gap={2}><Heading level={4}>New regime note</Heading><Text type="body" color="secondary">Most deductions/exemptions are not available in the new regime. Choose based on your actual numbers - use the comparison above.</Text></VStack></Card>
          </Grid>
        </VStack>
      </Section>

      <Section padding={6} id="methodology">
        <VStack gap={4}>
          <VStack gap={1}><Text type="supporting" color="secondary">METHODOLOGY</Text><Heading level={2}>How ArthSutra calculates</Heading><Text type="body" color="secondary">Transparent formulas and assumptions. Every result is an estimate.</Text></VStack>
          <Grid columns={{ minWidth: 280, max: 2 }} gap={4} align="start">
            <Card padding={4}><VStack gap={2}><Heading level={4}>Income tax</Heading><Text type="body" color="secondary">Slab tax is computed by brackets, then 87A rebate (if eligible), surcharge (simplified), and 4% cess.</Text><code className="formula-code">taxable = gross - standardDeduction - allowedDeductions(old regime)</code><code className="formula-code">totalTax = max(0, slabTax - rebate87A + surcharge) * 1.04</code></VStack></Card>
            <Card padding={4}><VStack gap={2}><Heading level={4}>SIP</Heading><Text type="body" color="secondary">Monthly compounding with optional annual step-up and lump sum. Returns are assumed, not guaranteed.</Text><code className="formula-code">balance = balance * (1 + r/12) + monthlyContribution</code><code className="formula-code">lumpSumFV = lumpSum * (1 + r/12)^(12*years)</code></VStack></Card>
            <Card padding={4}><VStack gap={2}><Heading level={4}>Loan EMI</Heading><Text type="body" color="secondary">Amortization splits each EMI into interest and principal. Prepayment simulation applies an extra monthly amount.</Text><code className="formula-code">EMI = P*r*(1+r)^n / ((1+r)^n - 1), r = annual/12, n = months</code></VStack></Card>
            <Card padding={4}><VStack gap={2}><Heading level={4}>Retirement</Heading><Text type="body" color="secondary">Inflation-adjusted expense and corpus projection using constant assumptions.</Text><code className="formula-code">futureExpense = todayExpense * (1 + inflation)^years</code><code className="formula-code">projectedCorpus = FV(currentCorpus) + FV(monthlySIP)</code></VStack></Card>
            <Card padding={4}><VStack gap={2}><Heading level={4}>Budget</Heading><Text type="body" color="secondary">Negative/empty values are handled safely; charts show valid categories only.</Text><code className="formula-code">savings = totalIncome - totalExpense</code><code className="formula-code">savingsRate = (savings / totalIncome) * 100</code></VStack></Card>
            <Card padding={4}><VStack gap={2}><Heading level={4}>Privacy & limits</Heading><Text type="body" color="secondary">Calculations run in your browser. No financial inputs are sent to a server by this app. Not financial/tax/legal advice. Rules can change; verify before filing or investing.</Text></VStack></Card>
          </Grid>
        </VStack>
      </Section>

      <Section padding={6} id="open-source">
        <Card padding={4}><VStack gap={3}>
          <Text type="supporting" color="secondary">OPEN SOURCE</Text>
          <Heading level={2}>Built in the open.</Heading>
          <Text type="body" color="secondary">ArthSutra is an open project. Review the code, assumptions, and calculations.</Text>
          <HStack gap={2} wrap="wrap">
            <Button label="View on GitHub" variant="primary" onClick={() => { if (typeof window !== "undefined") window.open("https://github.com/samarth2030/arthsutra-part1", "_blank", "noopener,noreferrer"); }} />
            <Button label="Back to calculator" variant="secondary" onClick={() => scrollToId("calculator")} />
          </HStack>
        </VStack></Card>
      </Section>

      <Section padding={4}>
        <Card padding={4}><VStack gap={2}>
          <Text type="supporting" color="secondary">TRANSPARENCY</Text>
          <Heading level={3}>Assumptions & disclaimer</Heading>
          <Text type="body" color="secondary">ArthSutra provides simplified estimates for India (INR, en-IN). Tax rules are simplified and may not cover every surcharge/marginal-relief/capital-gains case or personal eligibility. Investment, loan, and retirement projections are mathematical models with user-supplied assumptions and do not guarantee outcomes. Not financial, tax, or legal advice. Calculations run locally in your browser.</Text>
        </VStack></Card>
      </Section>

      <SiteFooter />
    </VStack>
  );
}













