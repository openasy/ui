import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Banknote,
  ChartColumn,
  CheckCheck,
  FileDown,
  FileText,
  ListPlus,
  PencilLine,
  Play,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Undo2,
  Users,
  Wallet,
} from "lucide-react";
import { ProductApp, type PageMap } from "../ProductFrame";
import { FileSettingsPage } from "../shared/FileSettings";
import { PageHeader } from "../../components/PageHeader";
import { Button, IconButton } from "../../components/Button";
import { Callout } from "../../components/Callout";
import { KpiCard, KpiGrid } from "../../components/Kpi";
import { Panel } from "../../components/Panel";
import { SelectField, TextField } from "../../components/Controls";
import { SegmentedControl } from "../../components/SegmentedControl";
import { Tabs } from "../../components/Tabs";
import { DataTable, type Column } from "../../components/DataTable";
import { StatusBadge } from "../../components/Badge";
import { Dialog } from "../../components/Dialog";
import { EmptyState } from "../../components/EmptyState";
import { BarList } from "../../charts/BarList";
import { useBrand } from "../../components/BrandProvider";
import type { Locale } from "../../lib/i18n";
import type { Tone } from "../../tokens/levels";

// Payroll takes each month from HR (people, salaries, joiners and leavers, leave), Time (approved hours and overtime)
// and Expenses (approved claims paid back with pay), and calculates pay by the rules and rates of the year set in
// payroll.yaml: gross to net with every line, compared with last month. Finance checks and submits a run, someone else
// approves it and it is locked; a locked month is corrected in the next run. Each person reads their own payslip as a
// PDF; finance takes the bank file and the files for the accountant or payroll provider. Payroll does not file with SGK
// or the tax office itself. The amounts below come from Payroll's own calculation with the 2026 sample rules.

const meta = {
  title: "Products/Payroll",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/* ------------------------------------------------------------------ words */

const EN = {
  runs: "Pay runs",
  lines: "One-off lines",
  reports: "Reports",
  mine: "My payslips",
  runsDescription:
    "Each month's pay, from HR, Time and Expenses, by the rules in payroll.yaml. A run is approved by someone else and locked; a locked month is corrected in the next run.",
  start: "Start a run",
  startDetail: "Payroll reads the month's people and pay from HR, approved hours from Time and expenses to pay back, and calculates every payslip.",
  startAndCalculate: "Start and calculate",
  month: "Month",
  state: "State",
  people: "People",
  vsLast: "Vs last month",
  checks: "Checks",
  toFix: "{n} to fix",
  toCheck: "{n} to check",
  noRuns: "No pay runs yet",
  noRunsDetail: "Start this month's run: Payroll reads the month from HR, Time and Expenses and calculates it. Nothing is paid until it is approved.",
  loadFailed: "Could not load this. Try again in a moment.",
  draft: "Draft",
  submitted: "Waiting for approval",
  approved: "Approved",
  paid: "Paid",
  payDay: "Pay day {day}",
  calculatedBy: "calculated by {by}, {when}",
  calculate: "Calculate again",
  submit: "Submit for approval",
  approve: "Approve",
  sendBack: "Send back",
  markPaid: "Mark paid",
  remove: "Remove",
  submittedNote: "Submitted. Someone else approves it.",
  approvedNote: "Approved and locked. Payslips are shown to each person, and the bank file is ready.",
  calculatedNote: "Calculated: {n} people.",
  paidNote: "Marked paid. Expenses is told PAY-2026-003 is paid.",
  sentBackNote: "Sent back to draft: {reason}",
  fourEyes: "Someone else approves this run",
  fourEyesDetail: "You submitted it; another member with the editor role approves it (approval.four_eyes in payroll.yaml).",
  hoursPending: "Hours waiting in Time",
  hoursPendingDetail: "Merve Çelik has 4 hours waiting for approval; they are not paid this month.",
  gross: "Gross",
  net: "Net",
  paidOut: "Paid out",
  employerCost: "Employer's cost",
  sgkDue: "To SGK",
  taxDue: "To the tax office",
  vsMonth: "{change} vs {month}",
  lastMonthN: "{n} last month",
  tabPeople: "People",
  tabChanges: "Changes",
  tabTotals: "Totals",
  tabFiles: "Files",
  tabHistory: "History",
  show: "Show",
  all: "All {n}",
  check: "To check",
  moves: "Joined or left",
  peopleTable: "People in this run",
  person: "Person",
  department: "Department",
  days: "Days",
  deductions: "Deductions and taxes",
  new: "new",
  joined: "Joined",
  left: "Left",
  netChanged: "Net changed more than usual",
  overtime: "Overtime",
  unpaid: "Unpaid leave",
  bank: "New bank account",
  oneOff: "One-off lines",
  expensesBack: "Expenses paid back",
  nobody: "Nobody.",
  daysN: "{n} days",
  thisMonth: "This month",
  lastMonth: "Last month",
  pay: "Pay",
  employer: "Employer",
  sgkEmployee: "SGK, employees' share",
  unemploymentEmployee: "Unemployment insurance, employees' share",
  incomeTax: "Income tax",
  stampTax: "Stamp tax",
  employerSgk: "SGK, employer's share",
  employerDiscount: "Treasury discount",
  employerUnemployment: "Unemployment insurance, employer's share",
  exemptions: "Income and stamp tax not paid under the minimum wage exemption: {amount}.",
  noFiling: "Payroll does not file with SGK or the tax office",
  noFilingDetail: "These files go to your accountant or payroll provider, who file the Muhtasar ve Prim Hizmet Beyannamesi.",
  afterApproval: "Most files are made once the run is approved",
  afterApprovalDetail: "The summary is there now, to check the run.",
  theBank: "The bank",
  bankDetail: "Net pay and expenses paid back, to each person's IBAN.",
  bankCsv: "Payment list (CSV)",
  bankXml: "Credit transfers (ISO 20022 pain.001)",
  accountant: "Your accountant or provider",
  accountantDetail: "Separated by ; with a decimal comma, as Excel in Turkish reads it.",
  summary: "Payroll summary, every line",
  muhsgk: "Muhtasar ve prim hizmet data",
  journal: "Journal for the books",
  download: "Download",
  downloaded: "Downloaded {file}.",
  noIban: "Left out of the bank file, with no IBAN in HR: {names}.",
  history: "History",
  payslip: "Payslip",
  earnings: "Earnings",
  paidBack: "Paid back",
  paidToAccount: "Paid to the account",
  paidByEmployer: "Paid by the employer",
  notFromPay: "Not taken from pay.",
  quantity: "Days or hours",
  base: "Base",
  rate: "Rate",
  amount: "Amount",
  pdf: "Payslip as PDF",
  bases: "Bases",
  sgkBase: "SGK base",
  taxBase: "Income tax base",
  cumulative: "Income tax base this year",
  bracket: "Tax bracket",
  from: "Calculated from",
  fromDetail: "What HR, Time and Expenses gave for the month.",
  hours: "{n} h",
  agreedNet: "Agreed net {amount}",
  correct: "Correct this month",
  correctTitle: "Correct {name}'s {month}",
  correctDetail: "The month is locked. A correction goes into the next run, taxed as pay.",
  correctDirection: "The correction",
  payMore: "Pay more",
  payLess: "Pay less",
  grossAmount: "Gross amount",
  why: "Why",
  addToNext: "Add to the next run",
  correctionAdded: "The correction goes into {month}.",
  mineDescription: "Your pay, month by month, line by line. Only you and finance see it.",
  noPayslips: "No payslips yet",
  noPayslipsDetail: "Your payslip shows here once the month's run is approved.",
  linesDescription: "Bonuses, advances taken back, severance and corrections, each for a month's run. They go in when the run is next calculated.",
  addLine: "Add a line",
  addLineDetail: "It goes into the run of the month, when that run is next calculated.",
  add: "Add",
  item: "Item",
  run: "Run",
  note: "Note",
  waitingRun: "Waiting for its run",
  inLocked: "In a locked run",
  addedBy: "Added by",
  corrects: "Corrects {month}",
  lineAdded: "{item} for {name} goes into {month}.",
  reportsDescription: "The year's pay from approved and paid runs: by month, by department and by person.",
  byMonth: "Employer's cost by month",
  byDepartment: "Employer's cost by department",
  eachYear: "Each person's year",
  months: "Months",
  cancel: "Cancel",
  rulesUnchecked: "The rules of 2026 are not checked",
  rulesUncheckedDetail:
    "Check every rate against the year's announcements and set rules.2026.checked: true in the file; until then this run cannot be approved.",
  hrFailed: "HR could not be read",
  hrFailedDetail: "People and pay could not be read from HR: HR answered 503. The payslips stay as they were calculated at 09:12.",
  integrations: "Integrations",
  integrationsDescription: "What Payroll reads from the other products. Links are set in payroll.yaml.",
  working: "Working",
  hrLink: "The month's people, their pay, leave and bank accounts.",
  timeLink: "Approved hours and overtime.",
  expensesLink: "Approved expenses to pay back with pay, and marking them paid.",
  timeCall: "What Payroll asks Time",
  timeCallDetail: "Time answers this for a month with each person's approved hours.",
} as const;
type Key = keyof typeof EN;

const TR: Record<Key, string> = {
  runs: "Bordrolar",
  lines: "Tek seferlik kalemler",
  reports: "Raporlar",
  mine: "Bordrolarım",
  runsDescription:
    "Her ayın ücretleri, HR, Time ve Expenses'tan, payroll.yaml'daki kurallarla. Bordroyu başka biri onaylar ve kilitlenir; kilitli bir ay sonraki bordroda düzeltilir.",
  start: "Bordro başlat",
  startDetail: "Payroll ayın kişilerini ve ücretlerini HR'dan, onaylı saatleri Time'dan, ödenecek masrafları Expenses'tan okur ve her bordroyu hesaplar.",
  startAndCalculate: "Başlat ve hesapla",
  month: "Ay",
  state: "Durum",
  people: "Kişi",
  vsLast: "Geçen aya göre",
  checks: "Kontroller",
  toFix: "{n} düzeltilecek",
  toCheck: "{n} kontrol edilecek",
  noRuns: "Henüz bordro yok",
  noRunsDetail: "Bu ayın bordrosunu başlatın: Payroll ayı HR, Time ve Expenses'tan okur ve hesaplar. Onaylanana kadar hiçbir şey ödenmez.",
  loadFailed: "Yüklenemedi. Biraz sonra yeniden deneyin.",
  draft: "Taslak",
  submitted: "Onay bekliyor",
  approved: "Onaylandı",
  paid: "Ödendi",
  payDay: "Ödeme günü {day}",
  calculatedBy: "{by} hesapladı, {when}",
  calculate: "Yeniden hesapla",
  submit: "Onaya gönder",
  approve: "Onayla",
  sendBack: "Geri gönder",
  markPaid: "Ödendi olarak işaretle",
  remove: "Sil",
  submittedNote: "Gönderildi. Başka biri onaylar.",
  approvedNote: "Onaylandı ve kilitlendi. Bordrolar her kişiye gösteriliyor, banka dosyası hazır.",
  calculatedNote: "Hesaplandı: {n} kişi.",
  paidNote: "Ödendi olarak işaretlendi. Expenses'a PAY-2026-003 grubunun ödendiği bildirildi.",
  sentBackNote: "Taslağa geri gönderildi: {reason}",
  fourEyes: "Bu bordroyu başka biri onaylar",
  fourEyesDetail: "Siz gönderdiniz; editör rolü olan başka bir üye onaylar (payroll.yaml'da approval.four_eyes).",
  hoursPending: "Time'da bekleyen saatler",
  hoursPendingDetail: "Merve Çelik'in onay bekleyen 4 saati var; bu ay ödenmez.",
  gross: "Brüt",
  net: "Net",
  paidOut: "Ödenen",
  employerCost: "İşverene maliyet",
  sgkDue: "SGK'ya",
  taxDue: "Vergi dairesine",
  vsMonth: "{month} ayına göre {change}",
  lastMonthN: "geçen ay {n}",
  tabPeople: "Kişiler",
  tabChanges: "Değişiklikler",
  tabTotals: "Toplamlar",
  tabFiles: "Dosyalar",
  tabHistory: "Geçmiş",
  show: "Göster",
  all: "Tümü, {n}",
  check: "Kontrol edilecek",
  moves: "Giren ya da çıkan",
  peopleTable: "Bu bordrodaki kişiler",
  person: "Kişi",
  department: "Departman",
  days: "Gün",
  deductions: "Kesintiler ve vergiler",
  new: "yeni",
  joined: "İşe girenler",
  left: "İşten çıkanlar",
  netChanged: "Neti her zamankinden çok değişenler",
  overtime: "Fazla mesai",
  unpaid: "Ücretsiz izin",
  bank: "Yeni banka hesabı",
  oneOff: "Tek seferlik kalemler",
  expensesBack: "Ödenen masraflar",
  nobody: "Kimse yok.",
  daysN: "{n} gün",
  thisMonth: "Bu ay",
  lastMonth: "Geçen ay",
  pay: "Ücretler",
  employer: "İşveren",
  sgkEmployee: "SGK işçi payı",
  unemploymentEmployee: "İşsizlik sigortası işçi payı",
  incomeTax: "Gelir vergisi",
  stampTax: "Damga vergisi",
  employerSgk: "SGK işveren payı",
  employerDiscount: "Hazine indirimi",
  employerUnemployment: "İşsizlik sigortası işveren payı",
  exemptions: "Asgari ücret istisnasıyla ödenmeyen gelir ve damga vergisi: {amount}.",
  noFiling: "Payroll SGK'ya ya da vergi dairesine beyanname vermez",
  noFilingDetail: "Bu dosyalar Muhtasar ve Prim Hizmet Beyannamesi'ni veren muhasebecinize ya da bordro sağlayıcınıza gider.",
  afterApproval: "Dosyaların çoğu bordro onaylanınca hazırlanır",
  afterApprovalDetail: "Bordroyu kontrol etmek için icmal şimdiden hazır.",
  theBank: "Banka",
  bankDetail: "Net ücret ve ödenen masraflar, her kişinin IBAN'ına.",
  bankCsv: "Ödeme listesi (CSV)",
  bankXml: "Havaleler (ISO 20022 pain.001)",
  accountant: "Muhasebeciniz ya da sağlayıcınız",
  accountantDetail: "Türkçe Excel'in okuduğu gibi ; ile ayrılmış, ondalık virgüllü.",
  summary: "Bordro icmali, her satır",
  muhsgk: "Muhtasar ve prim hizmet verileri",
  journal: "Muhasebe fişi",
  download: "İndir",
  downloaded: "{file} indirildi.",
  noIban: "HR'da IBAN'ı olmadığı için banka dosyasına girmeyenler: {names}.",
  history: "Geçmiş",
  payslip: "Bordro",
  earnings: "Kazançlar",
  paidBack: "Geri ödenen",
  paidToAccount: "Hesaba ödenen",
  paidByEmployer: "İşverenin ödediği",
  notFromPay: "Ücretten kesilmez.",
  quantity: "Gün ya da saat",
  base: "Matrah",
  rate: "Oran",
  amount: "Tutar",
  pdf: "Bordro PDF",
  bases: "Matrahlar",
  sgkBase: "SGK matrahı",
  taxBase: "Gelir vergisi matrahı",
  cumulative: "Kümülatif vergi matrahı",
  bracket: "Vergi dilimi",
  from: "Hesaplandığı veriler",
  fromDetail: "HR, Time ve Expenses'ın bu ay için verdikleri.",
  hours: "{n} sa",
  agreedNet: "Anlaşılan net {amount}",
  correct: "Bu ayı düzelt",
  correctTitle: "{name} için {month} düzeltmesi",
  correctDetail: "Ay kilitli. Düzeltme sonraki bordroya girer ve ücret gibi vergilendirilir.",
  correctDirection: "Düzeltme",
  payMore: "Daha fazla öde",
  payLess: "Daha az öde",
  grossAmount: "Brüt tutar",
  why: "Neden",
  addToNext: "Sonraki bordroya ekle",
  correctionAdded: "Düzeltme {month} bordrosuna girer.",
  mineDescription: "Ücretiniz, ay ay, satır satır. Yalnızca siz ve finans görür.",
  noPayslips: "Henüz bordro yok",
  noPayslipsDetail: "Bordronuz ayın bordrosu onaylanınca burada görünür.",
  linesDescription: "Primler, geri alınan avanslar, kıdem tazminatı ve düzeltmeler, her biri bir ayın bordrosu için. Bordro yeniden hesaplanınca girerler.",
  addLine: "Kalem ekle",
  addLineDetail: "Ayın bordrosu yeniden hesaplanınca bordroya girer.",
  add: "Ekle",
  item: "Kalem",
  run: "Bordro",
  note: "Not",
  waitingRun: "Bordrosunu bekliyor",
  inLocked: "Kilitli bir bordroda",
  addedBy: "Ekleyen",
  corrects: "{month} düzeltmesi",
  lineAdded: "{name} için {item} {month} bordrosuna girer.",
  reportsDescription: "Onaylanan ve ödenen bordrolardan yılın ücretleri: aya, departmana ve kişiye göre.",
  byMonth: "Aylara göre işverene maliyet",
  byDepartment: "Departmanlara göre işverene maliyet",
  eachYear: "Her kişinin yılı",
  months: "Ay",
  cancel: "Vazgeç",
  rulesUnchecked: "2026 kuralları kontrol edilmedi",
  rulesUncheckedDetail: "Her oranı yılın duyurularına göre kontrol edin ve dosyada rules.2026.checked: true yazın; o zamana kadar bu bordro onaylanamaz.",
  hrFailed: "HR okunamadı",
  hrFailedDetail: "Kişiler ve ücretler HR'dan okunamadı: HR 503 yanıtı verdi. Bordrolar 09:12'de hesaplandığı gibi duruyor.",
  integrations: "Bağlantılar",
  integrationsDescription: "Payroll'un diğer ürünlerden okudukları. Bağlantılar payroll.yaml'da ayarlanır.",
  working: "Çalışıyor",
  hrLink: "Ayın kişileri, ücretleri, izinleri ve banka hesapları.",
  timeLink: "Onaylı saatler ve fazla mesai.",
  expensesLink: "Ücretle birlikte ödenecek onaylı masraflar ve ödendi olarak işaretlenmeleri.",
  timeCall: "Payroll'un Time'a sorduğu",
  timeCallDetail: "Time bir ay için her kişinin onaylı saatleriyle bunu yanıtlar.",
};

const DE: Record<Key, string> = {
  runs: "Abrechnungen",
  lines: "Einmalige Posten",
  reports: "Berichte",
  mine: "Meine Abrechnungen",
  runsDescription:
    "Die Löhne jedes Monats aus HR, Time und Expenses, nach den Regeln in payroll.yaml. Eine Abrechnung genehmigt jemand anderes, dann ist sie gesperrt; ein gesperrter Monat wird in der nächsten Abrechnung korrigiert.",
  start: "Abrechnung beginnen",
  startDetail:
    "Payroll liest die Personen und Löhne des Monats aus HR, die genehmigten Stunden aus Time und die zu erstattenden Auslagen aus Expenses und berechnet jede Abrechnung.",
  startAndCalculate: "Beginnen und berechnen",
  month: "Monat",
  state: "Status",
  people: "Personen",
  vsLast: "Zum Vormonat",
  checks: "Prüfungen",
  toFix: "{n} zu beheben",
  toCheck: "{n} zu prüfen",
  noRuns: "Noch keine Abrechnungen",
  noRunsDetail:
    "Beginnen Sie die Abrechnung dieses Monats: Payroll liest den Monat aus HR, Time und Expenses und berechnet ihn. Nichts wird bezahlt, bevor sie genehmigt ist.",
  loadFailed: "Konnte nicht geladen werden. Versuchen Sie es gleich noch einmal.",
  draft: "Entwurf",
  submitted: "Wartet auf Genehmigung",
  approved: "Genehmigt",
  paid: "Bezahlt",
  payDay: "Zahltag {day}",
  calculatedBy: "berechnet von {by}, {when}",
  calculate: "Neu berechnen",
  submit: "Zur Genehmigung senden",
  approve: "Genehmigen",
  sendBack: "Zurückschicken",
  markPaid: "Als bezahlt markieren",
  remove: "Entfernen",
  submittedNote: "Gesendet. Jemand anderes genehmigt sie.",
  approvedNote: "Genehmigt und gesperrt. Jede Person sieht ihre Abrechnung, und die Bankdatei ist bereit.",
  calculatedNote: "Berechnet: {n} Personen.",
  paidNote: "Als bezahlt markiert. Expenses erfährt, dass PAY-2026-003 bezahlt ist.",
  sentBackNote: "Als Entwurf zurückgeschickt: {reason}",
  fourEyes: "Diese Abrechnung genehmigt jemand anderes",
  fourEyesDetail: "Sie haben sie gesendet; ein anderes Mitglied mit der Rolle Bearbeiter genehmigt sie (approval.four_eyes in payroll.yaml).",
  hoursPending: "Offene Stunden in Time",
  hoursPendingDetail: "Merve Çelik hat 4 Stunden, die auf Genehmigung warten; sie werden diesen Monat nicht bezahlt.",
  gross: "Brutto",
  net: "Netto",
  paidOut: "Ausgezahlt",
  employerCost: "Kosten des Arbeitgebers",
  sgkDue: "An die SGK",
  taxDue: "An das Finanzamt",
  vsMonth: "{change} zu {month}",
  lastMonthN: "{n} im Vormonat",
  tabPeople: "Personen",
  tabChanges: "Änderungen",
  tabTotals: "Summen",
  tabFiles: "Dateien",
  tabHistory: "Verlauf",
  show: "Zeigen",
  all: "Alle {n}",
  check: "Zu prüfen",
  moves: "Eintritte und Austritte",
  peopleTable: "Personen in dieser Abrechnung",
  person: "Person",
  department: "Abteilung",
  days: "Tage",
  deductions: "Abzüge und Steuern",
  new: "neu",
  joined: "Eingetreten",
  left: "Ausgetreten",
  netChanged: "Netto stärker geändert als sonst",
  overtime: "Überstunden",
  unpaid: "Unbezahlter Urlaub",
  bank: "Neues Bankkonto",
  oneOff: "Einmalige Posten",
  expensesBack: "Erstattete Auslagen",
  nobody: "Niemand.",
  daysN: "{n} Tage",
  thisMonth: "Dieser Monat",
  lastMonth: "Vormonat",
  pay: "Löhne",
  employer: "Arbeitgeber",
  sgkEmployee: "SGK, Arbeitnehmeranteil",
  unemploymentEmployee: "Arbeitslosenversicherung, Arbeitnehmeranteil",
  incomeTax: "Einkommensteuer",
  stampTax: "Stempelsteuer",
  employerSgk: "SGK, Arbeitgeberanteil",
  employerDiscount: "Nachlass des Schatzamts",
  employerUnemployment: "Arbeitslosenversicherung, Arbeitgeberanteil",
  exemptions: "Einkommen- und Stempelsteuer, die wegen des Mindestlohnfreibetrags nicht gezahlt wird: {amount}.",
  noFiling: "Payroll meldet nichts an die SGK oder das Finanzamt",
  noFilingDetail: "Diese Dateien gehen an Ihren Steuerberater oder Lohnabrechnungsdienst, der die Muhtasar ve Prim Hizmet Beyannamesi abgibt.",
  afterApproval: "Die meisten Dateien entstehen, wenn die Abrechnung genehmigt ist",
  afterApprovalDetail: "Die Übersicht ist schon jetzt da, um die Abrechnung zu prüfen.",
  theBank: "Die Bank",
  bankDetail: "Nettolohn und erstattete Auslagen an die IBAN jeder Person.",
  bankCsv: "Zahlungsliste (CSV)",
  bankXml: "Überweisungen (ISO 20022 pain.001)",
  accountant: "Ihr Steuerberater oder Dienstleister",
  accountantDetail: "Mit ; getrennt und Dezimalkomma, wie Excel auf Türkisch es liest.",
  summary: "Lohnjournal, jede Zeile",
  muhsgk: "Daten für Muhtasar ve Prim Hizmet",
  journal: "Buchungssatz für die Bücher",
  download: "Herunterladen",
  downloaded: "{file} heruntergeladen.",
  noIban: "Ohne IBAN in HR nicht in der Bankdatei: {names}.",
  history: "Verlauf",
  payslip: "Gehaltsabrechnung",
  earnings: "Bezüge",
  paidBack: "Erstattet",
  paidToAccount: "Aufs Konto gezahlt",
  paidByEmployer: "Vom Arbeitgeber gezahlt",
  notFromPay: "Wird nicht vom Lohn abgezogen.",
  quantity: "Tage oder Stunden",
  base: "Grundlage",
  rate: "Satz",
  amount: "Betrag",
  pdf: "Abrechnung als PDF",
  bases: "Grundlagen",
  sgkBase: "SGK-Bemessungsgrundlage",
  taxBase: "Steuerbemessungsgrundlage",
  cumulative: "Steuerbemessungsgrundlage im Jahr",
  bracket: "Steuerstufe",
  from: "Berechnet aus",
  fromDetail: "Was HR, Time und Expenses für den Monat geliefert haben.",
  hours: "{n} Std.",
  agreedNet: "Vereinbartes Netto {amount}",
  correct: "Diesen Monat korrigieren",
  correctTitle: "{month} von {name} korrigieren",
  correctDetail: "Der Monat ist gesperrt. Eine Korrektur kommt in die nächste Abrechnung und wird wie Lohn versteuert.",
  correctDirection: "Die Korrektur",
  payMore: "Mehr zahlen",
  payLess: "Weniger zahlen",
  grossAmount: "Bruttobetrag",
  why: "Warum",
  addToNext: "Zur nächsten Abrechnung hinzufügen",
  correctionAdded: "Die Korrektur kommt in {month}.",
  mineDescription: "Ihr Lohn, Monat für Monat, Zeile für Zeile. Nur Sie und Finanzen sehen ihn.",
  noPayslips: "Noch keine Abrechnungen",
  noPayslipsDetail: "Ihre Abrechnung erscheint hier, sobald die Abrechnung des Monats genehmigt ist.",
  linesDescription:
    "Prämien, zurückgeforderte Vorschüsse, Abfindungen und Korrekturen, jeweils für die Abrechnung eines Monats. Sie kommen hinein, wenn die Abrechnung neu berechnet wird.",
  addLine: "Posten hinzufügen",
  addLineDetail: "Er kommt in die Abrechnung des Monats, wenn sie neu berechnet wird.",
  add: "Hinzufügen",
  item: "Posten",
  run: "Abrechnung",
  note: "Notiz",
  waitingRun: "Wartet auf die Abrechnung",
  inLocked: "In einer gesperrten Abrechnung",
  addedBy: "Hinzugefügt von",
  corrects: "Korrigiert {month}",
  lineAdded: "{item} für {name} kommt in {month}.",
  reportsDescription: "Die Löhne des Jahres aus genehmigten und bezahlten Abrechnungen: nach Monat, Abteilung und Person.",
  byMonth: "Kosten des Arbeitgebers nach Monat",
  byDepartment: "Kosten des Arbeitgebers nach Abteilung",
  eachYear: "Das Jahr jeder Person",
  months: "Monate",
  cancel: "Abbrechen",
  rulesUnchecked: "Die Regeln für 2026 sind nicht geprüft",
  rulesUncheckedDetail:
    "Prüfen Sie jeden Satz anhand der Bekanntmachungen des Jahres und setzen Sie rules.2026.checked: true in der Datei; bis dahin kann diese Abrechnung nicht genehmigt werden.",
  hrFailed: "HR konnte nicht gelesen werden",
  hrFailedDetail: "Personen und Löhne konnten nicht aus HR gelesen werden: HR antwortete 503. Die Abrechnungen bleiben, wie sie um 09:12 berechnet wurden.",
  integrations: "Verbindungen",
  integrationsDescription: "Was Payroll aus den anderen Produkten liest. Verbindungen stehen in payroll.yaml.",
  working: "Funktioniert",
  hrLink: "Die Personen des Monats, ihr Lohn, Urlaub und ihre Bankkonten.",
  timeLink: "Genehmigte Stunden und Überstunden.",
  expensesLink: "Genehmigte Auslagen, die mit dem Lohn erstattet werden, und ihre Markierung als bezahlt.",
  timeCall: "Was Payroll Time fragt",
  timeCallDetail: "Time beantwortet dies für einen Monat mit den genehmigten Stunden jeder Person.",
};

const WORDS: Record<Locale, Record<Key, string>> = { en: EN, tr: TR, de: DE };

/** The story's words in the language picked in the toolbar, with {placeholders} filled. */
function useW() {
  const { locale } = useBrand();
  const w = WORDS[locale] ?? EN;
  const t = (k: Key, v: Record<string, string | number> = {}) => w[k].replace(/\{(\w+)\}/g, (_, x: string) => String(v[x] ?? ""));
  return { t, locale };
}
type W = ReturnType<typeof useW>;

/** Payslip lines' names, as Payroll writes them in each language. */
const LINE_NAMES: Record<Locale, Record<string, string>> = {
  en: {
    base: "Salary",
    baseHours: "Pay for hours worked",
    "overtime:overtime": "Overtime",
    "overtime:holiday": "Work on a public holiday",
    leave_payout: "Unused annual leave paid out",
    sgk_employee: "SGK, employee's share",
    unemployment_employee: "Unemployment insurance, employee's share",
    income_tax: "Income tax",
    income_tax_exemption: "Minimum wage exemption, income tax",
    stamp_tax: "Stamp tax",
    stamp_tax_exemption: "Minimum wage exemption, stamp tax",
    expenses: "Expenses paid back",
    employer_sgk: "SGK, employer's share",
    employer_discount: "Treasury discount",
    employer_unemployment: "Unemployment insurance, employer's share",
  },
  tr: {
    base: "Maaş",
    baseHours: "Çalışılan saatlerin ücreti",
    "overtime:overtime": "Fazla çalışma",
    "overtime:holiday": "Resmî tatilde çalışma",
    leave_payout: "Kullanılmayan yıllık izin ücreti",
    sgk_employee: "SGK işçi payı",
    unemployment_employee: "İşsizlik sigortası işçi payı",
    income_tax: "Gelir vergisi",
    income_tax_exemption: "Asgari ücret gelir vergisi istisnası",
    stamp_tax: "Damga vergisi",
    stamp_tax_exemption: "Asgari ücret damga vergisi istisnası",
    expenses: "Ödenen masraflar",
    employer_sgk: "SGK işveren payı",
    employer_discount: "Hazine indirimi",
    employer_unemployment: "İşsizlik sigortası işveren payı",
  },
  de: {
    base: "Gehalt",
    baseHours: "Lohn für geleistete Stunden",
    "overtime:overtime": "Überstunden",
    "overtime:holiday": "Arbeit an einem Feiertag",
    leave_payout: "Ausgezahlter Resturlaub",
    sgk_employee: "SGK, Arbeitnehmeranteil",
    unemployment_employee: "Arbeitslosenversicherung, Arbeitnehmeranteil",
    income_tax: "Einkommensteuer",
    income_tax_exemption: "Mindestlohnfreibetrag, Einkommensteuer",
    stamp_tax: "Stempelsteuer",
    stamp_tax_exemption: "Mindestlohnfreibetrag, Stempelsteuer",
    expenses: "Erstattete Auslagen",
    employer_sgk: "SGK, Arbeitgeberanteil",
    employer_discount: "Nachlass des Schatzamts",
    employer_unemployment: "Arbeitslosenversicherung, Arbeitgeberanteil",
  },
};

const FLAG_NAMES: Record<Locale, Record<string, string>> = {
  en: {
    joiner: "Joined",
    leaver: "Left",
    "no-iban": "No IBAN",
    "iban-changed": "New bank account",
    "hours-pending": "Hours waiting",
    "net-changed": "Net changed",
    "unpaid-leave": "Unpaid leave",
    overtime: "Overtime",
    expenses: "Expenses",
    adjustment: "One-off line",
  },
  tr: {
    joiner: "İşe girdi",
    leaver: "İşten çıktı",
    "no-iban": "IBAN yok",
    "iban-changed": "Yeni banka hesabı",
    "hours-pending": "Bekleyen saatler",
    "net-changed": "Net değişti",
    "unpaid-leave": "Ücretsiz izin",
    overtime: "Fazla mesai",
    expenses: "Masraflar",
    adjustment: "Tek seferlik kalem",
  },
  de: {
    joiner: "Eingetreten",
    leaver: "Ausgetreten",
    "no-iban": "Keine IBAN",
    "iban-changed": "Neues Bankkonto",
    "hours-pending": "Stunden offen",
    "net-changed": "Netto geändert",
    "unpaid-leave": "Unbezahlter Urlaub",
    overtime: "Überstunden",
    expenses: "Auslagen",
    adjustment: "Einmaliger Posten",
  },
};
const FLAG_LEVEL: Record<string, Tone> = {
  joiner: "neutral",
  leaver: "neutral",
  "no-iban": "warning",
  "iban-changed": "warning",
  "hours-pending": "warning",
  "net-changed": "warning",
  "unpaid-leave": "neutral",
  overtime: "neutral",
  expenses: "neutral",
  adjustment: "neutral",
};

/* ------------------------------------------------------------------ data */

/** A payslip line: code, kuruş, base, rate (ten-thousandths of a percent), days or hundredths of hours, unit, name, note. */
type RawLine = [string, number, number | null, number | null, number | null, string | null, string | null, string | number | null];
interface Person {
  id: string;
  name: string;
  num: string;
  dept: string;
  flags: string[];
  nov: { d: number; g: number; n: number; p: number; c: number; sb: number; tb: number; cb: number; br: number; l: RawLine[] };
  oct: { g: number; n: number; p: number; l: Array<[string, number]> } | null;
}

// November 2026 and October, as Payroll calculates them with the 2026 sample rules.
const PEOPLE: Person[] = [
  {
    id: "e-emily",
    name: "Emily Clark",
    num: "1007",
    dept: "Sales",
    flags: [],
    nov: {
      d: 30,
      g: 12000000,
      n: 7941500,
      p: 7941500,
      c: 14250000,
      sb: 12000000,
      tb: 10200000,
      cb: 112200000,
      br: 270000,
      l: [
        ["base", 12000000, 12000000, null, 30, "days", null, null],
        ["sgk_employee", -1680000, 12000000, 140000, null, null, null, null],
        ["unemployment_employee", -120000, 12000000, 10000, null, null, null, null],
        ["income_tax", -2754000, 10200000, null, null, null, null, null],
        ["income_tax_exemption", 561510, 2807550, null, null, null, null, null],
        ["stamp_tax", -91080, 12000000, 7590, null, null, null, null],
        ["stamp_tax_exemption", 25070, 3303000, 7590, null, null, null, null],
        ["employer_sgk", 2610000, 12000000, 217500, null, null, null, null],
        ["employer_discount", -600000, 12000000, 50000, null, null, null, null],
        ["employer_unemployment", 240000, 12000000, 20000, null, null, null, null],
      ],
    },
    oct: {
      g: 12000000,
      n: 7941500,
      p: 7941500,
      l: [
        ["base", 12000000],
        ["sgk_employee", -1680000],
        ["unemployment_employee", -120000],
        ["income_tax", -2754000],
        ["income_tax_exemption", 561510],
        ["stamp_tax", -91080],
        ["stamp_tax_exemption", 25070],
        ["employer_sgk", 2610000],
        ["employer_discount", -600000],
        ["employer_unemployment", 240000],
      ],
    },
  },
  {
    id: "e-ali",
    name: "Ali Demir",
    num: "1042",
    dept: "Sales",
    flags: ["overtime", "expenses"],
    nov: {
      d: 30,
      g: 8868333,
      n: 6022070,
      p: 6086070,
      c: 10531145,
      sb: 8868333,
      tb: 7538083,
      cb: 79788083,
      br: 270000,
      l: [
        ["base", 8500000, 8500000, null, 30, "days", null, null],
        ["overtime:overtime", 368333, 37778, 1500000, 650, "hours", null, null],
        ["sgk_employee", -1241567, 8868333, 140000, null, null, null, null],
        ["unemployment_employee", -88683, 8868333, 10000, null, null, null, null],
        ["income_tax", -2035282, 7538083, null, null, null, null, null],
        ["income_tax_exemption", 561510, 2807550, null, null, null, null, null],
        ["stamp_tax", -67311, 8868333, 7590, null, null, null, null],
        ["stamp_tax_exemption", 25070, 3303000, 7590, null, null, null, null],
        ["expenses", 64000, null, null, null, null, null, null],
        ["employer_sgk", 1928862, 8868333, 217500, null, null, null, null],
        ["employer_discount", -443417, 8868333, 50000, null, null, null, null],
        ["employer_unemployment", 177367, 8868333, 20000, null, null, null, null],
      ],
    },
    oct: {
      g: 8500000,
      n: 5796315,
      p: 5796315,
      l: [
        ["base", 8500000],
        ["sgk_employee", -1190000],
        ["unemployment_employee", -85000],
        ["income_tax", -1950750],
        ["income_tax_exemption", 561510],
        ["stamp_tax", -64515],
        ["stamp_tax_exemption", 25070],
        ["employer_sgk", 1848750],
        ["employer_discount", -425000],
        ["employer_unemployment", 170000],
      ],
    },
  },
  {
    id: "e-selin",
    name: "Selin Aydın",
    num: "1088",
    dept: "Sales",
    flags: ["iban-changed"],
    nov: {
      d: 30,
      g: 7200000,
      n: 4999532,
      p: 4999532,
      c: 8550000,
      sb: 7200000,
      tb: 6120000,
      cb: 67320000,
      br: 270000,
      l: [
        ["base", 7200000, 7200000, null, 30, "days", null, null],
        ["sgk_employee", -1008000, 7200000, 140000, null, null, null, null],
        ["unemployment_employee", -72000, 7200000, 10000, null, null, null, null],
        ["income_tax", -1652400, 6120000, null, null, null, null, null],
        ["income_tax_exemption", 561510, 2807550, null, null, null, null, null],
        ["stamp_tax", -54648, 7200000, 7590, null, null, null, null],
        ["stamp_tax_exemption", 25070, 3303000, 7590, null, null, null, null],
        ["employer_sgk", 1566000, 7200000, 217500, null, null, null, null],
        ["employer_discount", -360000, 7200000, 50000, null, null, null, null],
        ["employer_unemployment", 144000, 7200000, 20000, null, null, null, null],
      ],
    },
    oct: {
      g: 7200000,
      n: 4999532,
      p: 4999532,
      l: [
        ["base", 7200000],
        ["sgk_employee", -1008000],
        ["unemployment_employee", -72000],
        ["income_tax", -1652400],
        ["income_tax_exemption", 561510],
        ["stamp_tax", -54648],
        ["stamp_tax_exemption", 25070],
        ["employer_sgk", 1566000],
        ["employer_discount", -360000],
        ["employer_unemployment", 144000],
      ],
    },
  },
  {
    id: "e-kerem",
    name: "Kerem Öz",
    num: "0912",
    dept: "Engineering",
    flags: ["adjustment", "net-changed"],
    nov: {
      d: 30,
      g: 17500000,
      n: 11312505,
      p: 11312505,
      c: 20781250,
      sb: 17500000,
      tb: 14875000,
      cb: 142375000,
      br: 270000,
      l: [
        ["base", 15000000, 15000000, null, 30, "days", null, null],
        ["item:bonus", 2500000, null, null, null, null, "Bonus", "Q3 target"],
        ["sgk_employee", -2450000, 17500000, 140000, null, null, null, null],
        ["unemployment_employee", -175000, 17500000, 10000, null, null, null, null],
        ["income_tax", -4016250, 14875000, null, null, null, null, null],
        ["income_tax_exemption", 561510, 2807550, null, null, null, null, null],
        ["stamp_tax", -132825, 17500000, 7590, null, null, null, null],
        ["stamp_tax_exemption", 25070, 3303000, 7590, null, null, null, null],
        ["employer_sgk", 3806250, 17500000, 217500, null, null, null, null],
        ["employer_discount", -875000, 17500000, 50000, null, null, null, null],
        ["employer_unemployment", 350000, 17500000, 20000, null, null, null, null],
      ],
    },
    oct: {
      g: 15000000,
      n: 9780230,
      p: 9780230,
      l: [
        ["base", 15000000],
        ["sgk_employee", -2100000],
        ["unemployment_employee", -150000],
        ["income_tax", -3442500],
        ["income_tax_exemption", 561510],
        ["stamp_tax", -113850],
        ["stamp_tax_exemption", 25070],
        ["employer_sgk", 3262500],
        ["employer_discount", -750000],
        ["employer_unemployment", 300000],
      ],
    },
  },
  {
    id: "e-merve",
    name: "Merve Çelik",
    num: "1201",
    dept: "Engineering",
    flags: ["overtime", "hours-pending"],
    nov: {
      d: 30,
      g: 5130000,
      n: 3730808,
      p: 3730808,
      c: 6091875,
      sb: 5130000,
      tb: 4360500,
      cb: 45245500,
      br: 270000,
      l: [
        ["base", 4810000, 40000, null, 12025, "hours", null, null],
        ["overtime:holiday", 320000, 40000, 1000000, 800, "hours", null, null],
        ["sgk_employee", -718200, 5130000, 140000, null, null, null, null],
        ["unemployment_employee", -51300, 5130000, 10000, null, null, null, null],
        ["income_tax", -1177335, 4360500, null, null, null, null, null],
        ["income_tax_exemption", 561510, 2807550, null, null, null, null, null],
        ["stamp_tax", -38937, 5130000, 7590, null, null, null, null],
        ["stamp_tax_exemption", 25070, 3303000, 7590, null, null, null, null],
        ["employer_sgk", 1115775, 5130000, 217500, null, null, null, null],
        ["employer_discount", -256500, 5130000, 50000, null, null, null, null],
        ["employer_unemployment", 102600, 5130000, 20000, null, null, null, null],
      ],
    },
    oct: {
      g: 6720000,
      n: 4705335,
      p: 4705335,
      l: [
        ["base", 6720000],
        ["sgk_employee", -940800],
        ["unemployment_employee", -67200],
        ["income_tax", -1542240],
        ["income_tax_exemption", 561510],
        ["stamp_tax", -51005],
        ["stamp_tax_exemption", 25070],
        ["employer_sgk", 1461600],
        ["employer_discount", -336000],
        ["employer_unemployment", 134400],
      ],
    },
  },
  {
    id: "e-deniz",
    name: "Deniz Kaya",
    num: "1100",
    dept: "Engineering",
    flags: ["joiner", "no-iban"],
    nov: {
      d: 21,
      g: 2887491,
      n: 2450000,
      p: 2450000,
      c: 3428895,
      sb: 2887491,
      tb: 2454367,
      cb: 2454367,
      br: 150000,
      l: [
        ["base", 2887491, 3500000, null, 21, "days", null, 2450000],
        ["sgk_employee", -404249, 2887491, 140000, null, null, null, null],
        ["unemployment_employee", -28875, 2887491, 10000, null, null, null, null],
        ["income_tax", -368155, 2454367, null, null, null, null, null],
        ["income_tax_exemption", 368155, 1965285, null, null, null, null, null],
        ["stamp_tax", -21916, 2887491, 7590, null, null, null, null],
        ["stamp_tax_exemption", 17549, 2312100, 7590, null, null, null, null],
        ["employer_sgk", 628029, 2887491, 217500, null, null, null, null],
        ["employer_discount", -144375, 2887491, 50000, null, null, null, null],
        ["employer_unemployment", 57750, 2887491, 20000, null, null, null, null],
      ],
    },
    oct: null,
  },
  {
    id: "e-can",
    name: "Can Öz",
    num: "0950",
    dept: "Engineering",
    flags: ["leaver"],
    nov: {
      d: 20,
      g: 5000000,
      n: 3455603,
      p: 3455603,
      c: 5937500,
      sb: 5000000,
      tb: 4250000,
      cb: 55250000,
      br: 270000,
      l: [
        ["base", 4000000, 6000000, null, 20, "days", null, null],
        ["leave_payout", 1000000, 200000, null, 5, "days", null, null],
        ["sgk_employee", -700000, 5000000, 140000, null, null, null, null],
        ["unemployment_employee", -50000, 5000000, 10000, null, null, null, null],
        ["income_tax", -1147500, 4250000, null, null, null, null, null],
        ["income_tax_exemption", 374340, 1871700, null, null, null, null, null],
        ["stamp_tax", -37950, 5000000, 7590, null, null, null, null],
        ["stamp_tax_exemption", 16713, 2202000, 7590, null, null, null, null],
        ["employer_sgk", 1087500, 5000000, 217500, null, null, null, null],
        ["employer_discount", -250000, 5000000, 50000, null, null, null, null],
        ["employer_unemployment", 100000, 5000000, 20000, null, null, null, null],
      ],
    },
    oct: {
      g: 6000000,
      n: 4264040,
      p: 4264040,
      l: [
        ["base", 6000000],
        ["sgk_employee", -840000],
        ["unemployment_employee", -60000],
        ["income_tax", -1377000],
        ["income_tax_exemption", 561510],
        ["stamp_tax", -45540],
        ["stamp_tax_exemption", 25070],
        ["employer_sgk", 1305000],
        ["employer_discount", -300000],
        ["employer_unemployment", 120000],
      ],
    },
  },
  {
    id: "e-burak",
    name: "Burak Şahin",
    num: "1150",
    dept: "Customer Support",
    flags: ["unpaid-leave"],
    nov: {
      d: 27,
      g: 5220000,
      n: 3727312,
      p: 3727312,
      c: 6198750,
      sb: 5220000,
      tb: 4437000,
      cb: 53737000,
      br: 270000,
      l: [
        ["base", 5220000, 5800000, null, 27, "days", null, null],
        ["sgk_employee", -730800, 5220000, 140000, null, null, null, null],
        ["unemployment_employee", -52200, 5220000, 10000, null, null, null, null],
        ["income_tax", -1197990, 4437000, null, null, null, null, null],
        ["income_tax_exemption", 505359, 2526795, null, null, null, null, null],
        ["stamp_tax", -39620, 5220000, 7590, null, null, null, null],
        ["stamp_tax_exemption", 22563, 2972700, 7590, null, null, null, null],
        ["employer_sgk", 1135350, 5220000, 217500, null, null, null, null],
        ["employer_discount", -261000, 5220000, 50000, null, null, null, null],
        ["employer_unemployment", 104400, 5220000, 20000, null, null, null, null],
      ],
    },
    oct: {
      g: 5800000,
      n: 4141458,
      p: 4141458,
      l: [
        ["base", 5800000],
        ["sgk_employee", -812000],
        ["unemployment_employee", -58000],
        ["income_tax", -1331100],
        ["income_tax_exemption", 561510],
        ["stamp_tax", -44022],
        ["stamp_tax_exemption", 25070],
        ["employer_sgk", 1261500],
        ["employer_discount", -290000],
        ["employer_unemployment", 116000],
      ],
    },
  },
];

type RunState = "draft" | "submitted" | "approved" | "paid";
const STATE_TONE: Record<RunState, Tone> = { draft: "neutral", submitted: "warning", approved: "success", paid: "info" };

const money = (k: number, locale: string) => `${new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(k / 100)} TL`;
const rate = (r: number, locale: string) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 4 }).format(r / 1_000_000);
const monthName = (m: string, locale: string) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" });
const dayName = (d: string, locale: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const change = (now: number, was: number, locale: string) =>
  was ? new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" }).format((now - was) / was) : "";
const hoursText = (h: number, locale: string) => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(h / 100);
const lineSum = (codes: string[]) => PEOPLE.reduce((n, p) => n + p.nov.l.filter((l) => codes.includes(l[0])).reduce((m, l) => m + l[1], 0), 0);

interface Totals {
  gross: number;
  net: number;
  paid: number;
  cost: number;
  sgkEmployee: number;
  unemploymentEmployee: number;
  incomeTax: number;
  stampTax: number;
  exemptions: number;
  expenses: number;
  employerSgk: number;
  employerDiscount: number;
  employerUnemployment: number;
  sgkDue: number;
  taxDue: number;
}
const NOV: Totals = (() => {
  const t = {
    gross: PEOPLE.reduce((n, p) => n + p.nov.g, 0),
    net: PEOPLE.reduce((n, p) => n + p.nov.n, 0),
    paid: PEOPLE.reduce((n, p) => n + p.nov.p, 0),
    cost: PEOPLE.reduce((n, p) => n + p.nov.c, 0),
    sgkEmployee: -lineSum(["sgk_employee"]),
    unemploymentEmployee: -lineSum(["unemployment_employee"]),
    incomeTax: -lineSum(["income_tax", "income_tax_exemption"]),
    stampTax: -lineSum(["stamp_tax", "stamp_tax_exemption"]),
    exemptions: lineSum(["income_tax_exemption", "stamp_tax_exemption"]),
    expenses: lineSum(["expenses"]),
    employerSgk: lineSum(["employer_sgk"]),
    employerDiscount: -lineSum(["employer_discount"]),
    employerUnemployment: lineSum(["employer_unemployment"]),
    sgkDue: 0,
    taxDue: 0,
  };
  t.sgkDue = t.sgkEmployee + t.unemploymentEmployee + t.employerSgk - t.employerDiscount + t.employerUnemployment;
  t.taxDue = t.incomeTax + t.stampTax;
  return t;
})();
// October: everyone but Deniz, who joined in November. The employer's share is 21.75% less 5 points, and 2%.
const OCT: Totals = (() => {
  const was = PEOPLE.filter((p) => p.oct);
  const gross = was.reduce((n, p) => n + p.oct!.g, 0);
  const sum = (codes: string[]) => was.reduce((n, p) => n + p.oct!.l.filter((l) => codes.includes(l[0])).reduce((m, l) => m + l[1], 0), 0);
  const employerSgk = sum(["employer_sgk"]);
  const employerDiscount = -sum(["employer_discount"]);
  const employerUnemployment = sum(["employer_unemployment"]);
  const t = {
    gross,
    net: was.reduce((n, p) => n + p.oct!.n, 0),
    paid: was.reduce((n, p) => n + p.oct!.p, 0),
    cost: gross + employerSgk - employerDiscount + employerUnemployment,
    sgkEmployee: -sum(["sgk_employee"]),
    unemploymentEmployee: -sum(["unemployment_employee"]),
    incomeTax: -sum(["income_tax", "income_tax_exemption"]),
    stampTax: -sum(["stamp_tax", "stamp_tax_exemption"]),
    exemptions: sum(["income_tax_exemption", "stamp_tax_exemption"]),
    expenses: sum(["expenses"]),
    employerSgk,
    employerDiscount,
    employerUnemployment,
    sgkDue: 0,
    taxDue: 0,
  };
  t.sgkDue = t.sgkEmployee + t.unemploymentEmployee + t.employerSgk - t.employerDiscount + t.employerUnemployment;
  t.taxDue = t.incomeTax + t.stampTax;
  return t;
})();

interface RunRow {
  month: string;
  state: RunState;
  people: number;
  gross: number;
  paid: number;
  cost: number;
  prevCost: number | null;
  errors: number;
  warnings: number;
}
const scale = (t: Totals, f: number) => ({ gross: Math.round(t.gross * f), paid: Math.round(t.paid * f), cost: Math.round(t.cost * f) });
const RUNS: RunRow[] = [
  { month: "2026-11", state: "draft", people: 8, gross: NOV.gross, paid: NOV.paid, cost: NOV.cost, prevCost: OCT.cost, errors: 0, warnings: 5 },
  { month: "2026-10", state: "paid", people: 7, gross: OCT.gross, paid: OCT.paid, cost: OCT.cost, prevCost: scale(OCT, 0.985).cost, errors: 0, warnings: 0 },
  { month: "2026-09", state: "paid", people: 7, ...scale(OCT, 0.985), prevCost: scale(OCT, 0.97).cost, errors: 0, warnings: 0 },
  { month: "2026-08", state: "paid", people: 7, ...scale(OCT, 0.97), prevCost: scale(OCT, 0.97).cost, errors: 0, warnings: 0 },
  { month: "2026-07", state: "paid", people: 6, ...scale(OCT, 0.97), prevCost: scale(OCT, 0.84).cost, errors: 0, warnings: 0 },
];

type Who = "Fatma Şen" | "Emily Clark";
interface Event {
  at: string;
  by: string;
  what: string;
}

/* -------------------------------------------------------------- shared bits */

function RunBadge({ state, w }: { state: RunState; w: W }) {
  return <StatusBadge tone={STATE_TONE[state]}>{w.t(state)}</StatusBadge>;
}

function Flags({ flags, w }: { flags: string[]; w: W }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {flags.map((f) => (
        <StatusBadge key={f} tone={FLAG_LEVEL[f] ?? "neutral"}>
          {FLAG_NAMES[w.locale]?.[f] ?? f}
        </StatusBadge>
      ))}
    </span>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <div role="status" aria-label="Done" className="mb-2.5 rounded-md bg-success-soft px-3 py-2 text-sm text-fg">
      {children}
    </div>
  );
}

function FileRow({ name, label, enabled, w, onGet }: { name: string; label: string; enabled: boolean; w: W; onGet: (name: string) => void }) {
  return (
    <li className="flex items-center justify-between gap-2 border-b border-subtle py-1.5 last:border-0">
      <span className="flex flex-col">
        <span className="text-sm">{label}</span>
        <span className="font-mono text-2xs text-fg-muted">{name}</span>
      </span>
      <Button size="xs" icon={<FileDown />} disabled={!enabled} aria-label={`${w.t("download")} ${name}`} onClick={() => onGet(name)}>
        {w.t("download")}
      </Button>
    </li>
  );
}

/* --------------------------------------------------------------- runs list */

type Scenario = "normal" | "empty" | "loading" | "error";

function RunsList({ scenario, onOpen, w }: { scenario: Scenario; onOpen: (month: string) => void; w: W }) {
  const [starting, setStarting] = useState(false);
  const [month, setMonth] = useState("2026-12");
  const l = w.locale;
  const columns: Column<RunRow>[] = [
    {
      id: "month",
      header: w.t("month"),
      cell: (r) => (
        <button type="button" className="font-medium text-accent hover:underline" onClick={() => onOpen(r.month)}>
          {monthName(r.month, l)}
        </button>
      ),
      sortValue: (r) => r.month,
    },
    { id: "state", header: w.t("state"), cell: (r) => <RunBadge state={r.state} w={w} /> },
    { id: "people", header: w.t("people"), cell: (r) => r.people, align: "right" },
    { id: "gross", header: w.t("gross"), cell: (r) => money(r.gross, l), align: "right", mono: true },
    { id: "paid", header: w.t("paidOut"), cell: (r) => money(r.paid, l), align: "right", mono: true },
    { id: "cost", header: w.t("employerCost"), cell: (r) => money(r.cost, l), align: "right", mono: true },
    { id: "change", header: w.t("vsLast"), cell: (r) => (r.prevCost ? change(r.cost, r.prevCost, l) : ""), align: "right", mono: true },
    {
      id: "checks",
      header: w.t("checks"),
      cell: (r) => (
        <span className="inline-flex gap-1">
          {r.errors > 0 && <StatusBadge tone="danger">{w.t("toFix", { n: r.errors })}</StatusBadge>}
          {r.warnings > 0 && <StatusBadge tone="warning">{w.t("toCheck", { n: r.warnings })}</StatusBadge>}
        </span>
      ),
    },
  ];
  const startButton = (
    <Button variant="primary" icon={<Play />} onClick={() => setStarting(true)}>
      {w.t("start")}
    </Button>
  );
  return (
    <>
      <PageHeader title={w.t("runs")} description={w.t("runsDescription")} actions={startButton} />
      {scenario === "error" ? (
        <Callout tone="danger" title={w.t("loadFailed")} />
      ) : scenario === "empty" ? (
        <EmptyState icon={<Banknote />} title={w.t("noRuns")} action={startButton}>
          {w.t("noRunsDetail")}
        </EmptyState>
      ) : (
        <DataTable label={w.t("runs")} columns={columns} rows={scenario === "loading" ? [] : RUNS} getRowId={(r) => r.month} loading={scenario === "loading"} />
      )}
      <Dialog
        open={starting}
        onOpenChange={setStarting}
        title={w.t("start")}
        description={w.t("startDetail")}
        onSubmit={(e) => {
          e.preventDefault();
          setStarting(false);
          onOpen(month);
        }}
        footer={
          <>
            <Button type="button" onClick={() => setStarting(false)}>
              {w.t("cancel")}
            </Button>
            <Button type="submit" variant="primary" icon={<Play />}>
              {w.t("startAndCalculate")}
            </Button>
          </>
        }
      >
        <SelectField
          label={w.t("month")}
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          options={["2026-11", "2026-12", "2027-01"].map((m) => ({ value: m, label: monthName(m, l) }))}
        />
      </Dialog>
    </>
  );
}

/* --------------------------------------------------------------------- run */

type Tab = "people" | "changes" | "totals" | "files" | "history";

interface RunOptions {
  state: RunState;
  submittedBy?: Who;
  rulesUnchecked?: boolean;
  hrFailed?: boolean;
  tab?: Tab;
}

function RunView({
  month,
  opts,
  me,
  onOpen,
  onBack,
  w,
}: {
  month: string;
  opts: RunOptions;
  me: Who;
  onOpen: (person: string) => void;
  onBack: () => void;
  w: W;
}) {
  const l = w.locale;
  const isNov = month === "2026-11";
  const [state, setState] = useState<RunState>(isNov ? opts.state : "paid");
  const [submittedBy, setSubmittedBy] = useState<Who | undefined>(opts.submittedBy);
  const [tab, setTab] = useState<Tab>(opts.tab ?? "people");
  const [filter, setFilter] = useState<"all" | "check" | "moves">("all");
  const [note, setNote] = useState<string | null>(null);
  const [returning, setReturning] = useState(false);
  const [reason, setReason] = useState("");
  const [history, setHistory] = useState<Event[]>([
    { at: "16 Nov 09:10", by: "Fatma Şen", what: "Started" },
    { at: "16 Nov 09:12", by: "Fatma Şen", what: "Calculated for 8 people" },
  ]);
  const people = isNov ? PEOPLE : PEOPLE.filter((p) => p.oct);
  const tot = isNov ? NOV : OCT;
  const was = isNov ? OCT : null;
  const locked = state === "approved" || state === "paid";
  const log = (what: string) => setHistory((h) => [...h, { at: "16 Nov 10:05", by: me, what }]);
  const rows = people.filter((p) =>
    filter === "check" ? p.flags.some((f) => FLAG_LEVEL[f] === "warning") : filter === "moves" ? p.flags.some((f) => f === "joiner" || f === "leaver") : true,
  );
  const fourEyes = state === "submitted" && submittedBy === me;
  const columns: Column<Person>[] = [
    {
      id: "name",
      header: w.t("person"),
      cell: (p) => (
        <span className="flex flex-col gap-0.5">
          <button type="button" className="text-start font-medium text-accent hover:underline" onClick={() => onOpen(p.id)}>
            {p.name}
          </button>
          {isNov && p.flags.length > 0 && <Flags flags={p.flags} w={w} />}
        </span>
      ),
      sortValue: (p) => p.name,
    },
    { id: "department", header: w.t("department"), cell: (p) => p.dept },
    { id: "days", header: w.t("days"), cell: (p) => (isNov ? p.nov.d : 30), align: "right" },
    { id: "gross", header: w.t("gross"), cell: (p) => money(isNov ? p.nov.g : p.oct!.g, l), align: "right", mono: true },
    { id: "deductions", header: w.t("deductions"), cell: (p) => money(isNov ? p.nov.g - p.nov.n : p.oct!.g - p.oct!.n, l), align: "right", mono: true },
    { id: "net", header: w.t("net"), cell: (p) => money(isNov ? p.nov.n : p.oct!.n, l), align: "right", mono: true },
    { id: "change", header: w.t("vsLast"), cell: (p) => (isNov ? (p.oct ? change(p.nov.n, p.oct.n, l) : w.t("new")) : ""), align: "right", mono: true },
    { id: "paid", header: w.t("paidOut"), cell: (p) => money(isNov ? p.nov.p : p.oct!.p, l), align: "right", mono: true },
  ];
  const delta = (now: number, before: number | undefined) =>
    before
      ? {
          label: w.t("vsMonth", { change: change(now, before, l), month: monthName("2026-10", l) }),
          direction: now > before ? ("up" as const) : ("down" as const),
          intent: "neutral" as const,
        }
      : undefined;
  const byFlag = (f: string) => people.filter((p) => isNov && p.flags.includes(f));
  const totalRows: Array<[Key, keyof Totals, -1 | 1, boolean?]> = [
    ["gross", "gross", 1, true],
    ["sgkEmployee", "sgkEmployee", -1],
    ["unemploymentEmployee", "unemploymentEmployee", -1],
    ["incomeTax", "incomeTax", -1],
    ["stampTax", "stampTax", -1],
    ["net", "net", 1, true],
    ["expensesBack", "expenses", 1],
    ["paidOut", "paid", 1, true],
  ];
  const employerRows: Array<[Key, keyof Totals, -1 | 1, boolean?]> = [
    ["employerSgk", "employerSgk", 1],
    ["employerDiscount", "employerDiscount", -1],
    ["employerUnemployment", "employerUnemployment", 1],
    ["employerCost", "cost", 1, true],
    ["sgkDue", "sgkDue", 1],
    ["taxDue", "taxDue", 1],
  ];
  const totalsTable = (label: string, list: typeof totalRows) => (
    <table aria-label={label} className="w-full border-collapse text-sm">
      <thead>
        <tr className="border-b border-line text-start text-xs text-fg-muted">
          <th scope="col" className="py-1.5 text-start font-medium">
            {label}
          </th>
          <th scope="col" className="py-1.5 text-end font-medium">
            {w.t("thisMonth")}
          </th>
          {was && (
            <th scope="col" className="py-1.5 text-end font-medium">
              {w.t("lastMonth")}
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {list.map(([k, f, sign, strong]) => (
          <tr key={k} className={`border-b border-subtle ${strong ? "font-semibold" : ""}`}>
            <td className="py-1.5">{w.t(k)}</td>
            <td className="py-1.5 text-end font-mono">{money(sign * tot[f], l)}</td>
            {was && <td className="py-1.5 text-end font-mono text-fg-muted">{money(sign * was[f], l)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
  return (
    <>
      <PageHeader
        title={monthName(month, l)}
        breadcrumbs={[{ label: w.t("runs"), href: "#" }]}
        meta={
          <span className="inline-flex gap-1">
            <RunBadge state={state} w={w} />
            {opts.rulesUnchecked && isNov && <StatusBadge tone="danger">{w.t("rulesUnchecked")}</StatusBadge>}
          </span>
        }
        description={`${w.t("payDay", { day: dayName(`${month}-25`, l) })} · ${w.t("calculatedBy", { by: "Fatma Şen", when: "16 Nov 09:12" })}`}
        actions={
          <span className="flex flex-wrap gap-1.5">
            <Button icon={<Undo2 />} onClick={onBack}>
              {w.t("runs")}
            </Button>
            {state === "draft" && (
              <>
                <Button icon={<Trash2 />} onClick={onBack}>
                  {w.t("remove")}
                </Button>
                <Button icon={<RefreshCw />} onClick={() => (setNote(w.t("calculatedNote", { n: people.length })), log("Calculated for 8 people"))}>
                  {w.t("calculate")}
                </Button>
                <Button
                  variant="primary"
                  icon={<Send />}
                  onClick={() => {
                    setState("submitted");
                    setSubmittedBy(me);
                    setNote(w.t("submittedNote"));
                    log("Submitted for approval");
                  }}
                >
                  {w.t("submit")}
                </Button>
              </>
            )}
            {state === "submitted" && (
              <>
                <Button icon={<Undo2 />} onClick={() => setReturning(true)}>
                  {w.t("sendBack")}
                </Button>
                <Button
                  variant="primary"
                  icon={<CheckCheck />}
                  disabled={fourEyes || opts.rulesUnchecked}
                  onClick={() => {
                    setState("approved");
                    setNote(w.t("approvedNote"));
                    log("Approved and locked");
                  }}
                >
                  {w.t("approve")}
                </Button>
              </>
            )}
            {state === "approved" && (
              <Button
                variant="primary"
                icon={<Banknote />}
                onClick={() => {
                  setState("paid");
                  setNote(w.t("paidNote"));
                  log("Paid on 25 Nov 2026");
                }}
              >
                {w.t("markPaid")}
              </Button>
            )}
          </span>
        }
      />
      {note && <Notice>{note}</Notice>}
      {fourEyes && (
        <Callout tone="info" title={w.t("fourEyes")} className="mb-2.5">
          {w.t("fourEyesDetail")}
        </Callout>
      )}
      {opts.hrFailed && isNov && (
        <Callout tone="danger" title={w.t("hrFailed")} className="mb-2.5">
          {w.t("hrFailedDetail")}
        </Callout>
      )}
      {opts.rulesUnchecked && isNov && (
        <Callout tone="danger" title={w.t("rulesUnchecked")} className="mb-2.5">
          {w.t("rulesUncheckedDetail")}
        </Callout>
      )}
      {isNov && !locked && (
        <Callout tone="warning" title={w.t("hoursPending")} className="mb-2.5">
          {w.t("hoursPendingDetail")}
        </Callout>
      )}
      <KpiGrid className="mb-2.5">
        <KpiCard label={w.t("people")} value={people.length} icon={Users} delta={was ? { label: w.t("lastMonthN", { n: 7 }), intent: "neutral" } : undefined} />
        <KpiCard label={w.t("gross")} value={money(tot.gross, l)} delta={delta(tot.gross, was?.gross)} />
        <KpiCard label={w.t("paidOut")} value={money(tot.paid, l)} icon={Wallet} delta={delta(tot.paid, was?.paid)} />
        <KpiCard label={w.t("employerCost")} value={money(tot.cost, l)} delta={delta(tot.cost, was?.cost)} />
        <KpiCard label={w.t("sgkDue")} value={money(tot.sgkDue, l)} />
        <KpiCard label={w.t("taxDue")} value={money(tot.taxDue, l)} />
      </KpiGrid>
      <Tabs
        label={w.t("run")}
        value={tab}
        onChange={setTab}
        className="mb-2.5"
        items={[
          { value: "people", label: w.t("tabPeople") },
          { value: "changes", label: w.t("tabChanges") },
          { value: "totals", label: w.t("tabTotals") },
          { value: "files", label: w.t("tabFiles") },
          { value: "history", label: w.t("tabHistory") },
        ]}
      />
      {tab === "people" ? (
        <>
          <div className="mb-2">
            <SegmentedControl
              label={w.t("show")}
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: w.t("all", { n: people.length }) },
                { value: "check", label: w.t("check") },
                { value: "moves", label: w.t("moves") },
              ]}
            />
          </div>
          <DataTable label={w.t("peopleTable")} columns={columns} rows={rows} getRowId={(p) => p.id} />
        </>
      ) : tab === "changes" ? (
        <div className="grid gap-2.5 xl:grid-cols-2">
          {(
            [
              ["joined", byFlag("joiner").map((p) => [p.name, w.t("daysN", { n: p.nov.d })])],
              ["left", byFlag("leaver").map((p) => [p.name, w.t("daysN", { n: p.nov.d })])],
              ["netChanged", byFlag("net-changed").map((p) => [p.name, `${money(p.oct?.n ?? 0, l)} → ${money(p.nov.n, l)}`])],
              ["overtime", byFlag("overtime").map((p) => [p.name, ""])],
              ["unpaid", byFlag("unpaid-leave").map((p) => [p.name, w.t("daysN", { n: p.nov.d })])],
              ["bank", byFlag("iban-changed").map((p) => [p.name, ""])],
              ["oneOff", byFlag("adjustment").map((p) => [p.name, ""])],
              ["expensesBack", byFlag("expenses").map((p) => [p.name, ""])],
            ] as Array<[Key, Array<[string, string]>]>
          ).map(([k, list]) => (
            <Panel key={k} title={w.t(k)} aria-label={w.t(k)} actions={<StatusBadge tone="neutral">{list.length}</StatusBadge>}>
              {list.length ? (
                <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
                  {list.map(([name, detail]) => (
                    <li key={name} className="flex justify-between gap-2">
                      <span>{name}</span>
                      {detail && <span className="text-xs text-fg-muted">{detail}</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="m-0 text-xs text-fg-muted">{w.t("nobody")}</p>
              )}
            </Panel>
          ))}
        </div>
      ) : tab === "totals" ? (
        <div className="grid gap-2.5 xl:grid-cols-2">
          <Panel title={w.t("pay")}>{totalsTable(w.t("pay"), totalRows)}</Panel>
          <Panel title={w.t("employer")}>
            {totalsTable(w.t("employer"), employerRows)}
            <p className="mb-0 mt-2 text-xs text-fg-muted">{w.t("exemptions", { amount: money(tot.exemptions, l) })}</p>
          </Panel>
        </div>
      ) : tab === "files" ? (
        <>
          <Callout tone="info" title={w.t("noFiling")} className="mb-2.5">
            {w.t("noFilingDetail")}
          </Callout>
          {!locked && (
            <Callout tone="warning" title={w.t("afterApproval")} className="mb-2.5">
              {w.t("afterApprovalDetail")}
            </Callout>
          )}
          <div className="grid gap-2.5 xl:grid-cols-2">
            <Panel title={w.t("theBank")} description={w.t("bankDetail")}>
              <ul aria-label={w.t("theBank")} className="m-0 list-none p-0">
                <FileRow
                  name={`payroll-${month}-bank.csv`}
                  label={w.t("bankCsv")}
                  enabled={locked}
                  w={w}
                  onGet={(f) => setNote(w.t("downloaded", { file: f }))}
                />
                <FileRow
                  name={`payroll-${month}-bank.xml`}
                  label={w.t("bankXml")}
                  enabled={locked}
                  w={w}
                  onGet={(f) => setNote(w.t("downloaded", { file: f }))}
                />
              </ul>
              {isNov && <p className="mb-0 mt-2 text-xs text-warning-text">{w.t("noIban", { names: "Deniz Kaya" })}</p>}
            </Panel>
            <Panel title={w.t("accountant")} description={w.t("accountantDetail")}>
              <ul aria-label={w.t("accountant")} className="m-0 list-none p-0">
                <FileRow name={`payroll-${month}-summary.csv`} label={w.t("summary")} enabled w={w} onGet={(f) => setNote(w.t("downloaded", { file: f }))} />
                <FileRow
                  name={`payroll-${month}-muhsgk.csv`}
                  label={w.t("muhsgk")}
                  enabled={locked}
                  w={w}
                  onGet={(f) => setNote(w.t("downloaded", { file: f }))}
                />
                <FileRow
                  name={`payroll-${month}-journal.csv`}
                  label={w.t("journal")}
                  enabled={locked}
                  w={w}
                  onGet={(f) => setNote(w.t("downloaded", { file: f }))}
                />
              </ul>
            </Panel>
          </div>
        </>
      ) : (
        <Panel title={w.t("history")}>
          <ol aria-label={w.t("history")} className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
            {(isNov ? history : [{ at: "25 Oct 16:40", by: "Fatma Şen", what: "Paid on 25 Oct 2026" }]).map((h, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-2">
                <span>
                  {h.what} <span className="text-fg-muted">· {h.by}</span>
                </span>
                <span className="text-xs text-fg-muted">{h.at}</span>
              </li>
            ))}
          </ol>
        </Panel>
      )}
      <Dialog
        open={returning}
        onOpenChange={setReturning}
        title={`${w.t("sendBack")}: ${monthName(month, l)}`}
        onSubmit={(e) => {
          e.preventDefault();
          setReturning(false);
          setState("draft");
          setNote(w.t("sentBackNote", { reason }));
          log(`Sent back: ${reason}`);
        }}
        footer={
          <>
            <Button type="button" onClick={() => setReturning(false)}>
              {w.t("cancel")}
            </Button>
            <Button type="submit" variant="primary" disabled={!reason.trim()}>
              {w.t("sendBack")}
            </Button>
          </>
        }
      >
        <TextField label={w.t("why")} value={reason} onChange={(e) => setReason(e.target.value)} required />
      </Dialog>
    </>
  );
}

/* ----------------------------------------------------------------- payslip */

function SlipView({ person, month, own, onBack, w }: { person: Person; month: string; own?: boolean; onBack: () => void; w: W }) {
  const l = w.locale;
  const [correcting, setCorrecting] = useState(false);
  const [more, setMore] = useState<"more" | "less">("less");
  const [amount, setAmount] = useState("");
  const [why, setWhy] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const isNov = month === "2026-11";
  // October's payslip shows its own lines; November's shows October beside it.
  const lines: RawLine[] = isNov ? person.nov.l : (person.oct?.l.map(([c, a]) => [c, a, null, null, null, null, null, null] as RawLine) ?? []);
  const prev = isNov ? person.oct : null;
  const name = (ln: RawLine) =>
    ln[0] === "base" && ln[5] === "hours" ? LINE_NAMES[l].baseHours : ln[0].startsWith("item:") ? (ln[6] ?? ln[0]) : (LINE_NAMES[l][ln[0]] ?? ln[0]);
  const kind = (code: string) =>
    code === "expenses"
      ? "payment"
      : code.startsWith("employer_")
        ? "employer"
        : ["base", "leave_payout"].includes(code) || code.startsWith("overtime:") || code.startsWith("item:")
          ? "earning"
          : "taken";
  const was = (code: string) => (prev ? prev.l.filter((x) => x[0] === code).reduce((n, x) => n + x[1], 0) : null);
  const gross = isNov ? person.nov.g : (person.oct?.g ?? 0);
  const net = isNov ? person.nov.n : (person.oct?.n ?? 0);
  const paid = isNov ? person.nov.p : (person.oct?.p ?? 0);
  // A phone shows a line's days, base and rate under its name.
  const details = (ln: RawLine) => [
    ln[4] === null ? "" : ln[5] === "hours" ? w.t("hours", { n: hoursText(ln[4], l) }) : w.t("daysN", { n: ln[4] }),
    ln[2] !== null && ln[0] !== "base" ? money(ln[2], l) : "",
    ln[3] !== null ? rate(ln[3], l) : "",
  ];
  const table = (label: string, k: string, total: [string, number, number | null] | null) => (
    <table aria-label={label} className="w-full border-collapse text-sm">
      <thead>
        <tr className="border-b border-line text-xs text-fg-muted">
          <th scope="col" className="px-2.5 py-1.5 text-start font-medium">
            {label}
          </th>
          <th scope="col" className="px-2 py-1.5 text-end font-medium max-sm:hidden">
            {w.t("quantity")}
          </th>
          <th scope="col" className="px-2 py-1.5 text-end font-medium max-sm:hidden">
            {w.t("base")}
          </th>
          <th scope="col" className="px-2 py-1.5 text-end font-medium max-sm:hidden">
            {w.t("rate")}
          </th>
          <th scope="col" className="px-2 py-1.5 text-end font-medium">
            {w.t("amount")}
          </th>
          {prev && (
            <th scope="col" className="px-2.5 py-1.5 text-end font-medium max-sm:hidden">
              {w.t("lastMonth")}
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {lines
          .filter((ln) => kind(ln[0]) === k)
          .map((ln) => (
            <tr key={ln[0]} className="border-b border-subtle">
              <td className="px-2.5 py-1.5">
                {name(ln)}
                <span className="hidden text-2xs text-fg-muted max-sm:block">{details(ln).filter(Boolean).join(" · ")}</span>
                {ln[7] !== null && (
                  <span className="block text-2xs text-fg-muted">{typeof ln[7] === "number" ? w.t("agreedNet", { amount: money(ln[7], l) }) : ln[7]}</span>
                )}
              </td>
              <td className="px-2 py-1.5 text-end max-sm:hidden">{details(ln)[0]}</td>
              <td className="px-2 py-1.5 text-end font-mono max-sm:hidden">{details(ln)[1]}</td>
              <td className="px-2 py-1.5 text-end max-sm:hidden">{details(ln)[2]}</td>
              <td className="px-2 py-1.5 text-end font-mono">{money(ln[1], l)}</td>
              {prev && (
                <td className="px-2.5 py-1.5 text-end font-mono text-fg-muted max-sm:hidden">
                  {was(ln[0]) === null || was(ln[0]) === 0 ? "" : money(was(ln[0])!, l)}
                </td>
              )}
            </tr>
          ))}
      </tbody>
      {total && (
        <tfoot>
          <tr className="font-semibold">
            <td className="px-2.5 py-1.5">{total[0]}</td>
            <td colSpan={3} className="max-sm:hidden" />
            <td className="px-2 py-1.5 text-end font-mono">{money(total[1], l)}</td>
            {prev && <td className="px-2.5 py-1.5 text-end font-mono text-fg-muted max-sm:hidden">{total[2] === null ? "" : money(total[2], l)}</td>}
          </tr>
        </tfoot>
      )}
    </table>
  );
  return (
    <>
      <PageHeader
        title={own ? monthName(month, l) : person.name}
        breadcrumbs={
          own
            ? [{ label: w.t("mine"), href: "#" }]
            : [
                { label: w.t("runs"), href: "#" },
                { label: monthName(month, l), href: "#" },
              ]
        }
        description={`${own ? person.name : monthName(month, l)} · ${person.dept} · No. ${person.num} · ${w.t("payDay", { day: dayName(`${month}-25`, l) })}`}
        meta={isNov && person.flags.length > 0 && <Flags flags={person.flags} w={w} />}
        actions={
          <Button icon={<Undo2 />} onClick={onBack}>
            {own ? w.t("mine") : monthName(month, l)}
          </Button>
        }
      />
      {note && <Notice>{note}</Notice>}
      <KpiGrid className="mb-2.5">
        <KpiCard label={w.t("gross")} value={money(gross, l)} />
        <KpiCard label={w.t("net")} value={money(net, l)} />
        <KpiCard label={w.t("paidToAccount")} value={money(paid, l)} footer={<span className="font-mono text-2xs">TR06 **** 1327</span>} />
        {isNov && <KpiCard label={w.t("employerCost")} value={money(person.nov.c, l)} />}
      </KpiGrid>
      <div className="grid gap-2.5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-2.5">
          <Panel title={w.t("earnings")} flush>
            {table(w.t("earnings"), "earning", [w.t("gross"), gross, prev?.g ?? null])}
          </Panel>
          <Panel title={w.t("deductions")} flush>
            {table(w.t("deductions"), "taken", [w.t("net"), net, prev?.n ?? null])}
          </Panel>
          {lines.some((ln) => ln[0] === "expenses") && (
            <Panel title={w.t("paidBack")} flush>
              {table(w.t("paidBack"), "payment", [w.t("paidToAccount"), paid, prev?.p ?? null])}
            </Panel>
          )}
          {isNov && (
            <Panel title={w.t("paidByEmployer")} description={w.t("notFromPay")} flush>
              {table(w.t("paidByEmployer"), "employer", [w.t("employerCost"), person.nov.c, null])}
            </Panel>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-2.5">
          <Panel title={w.t("payslip")} actions={<RunBadge state={isNov ? "approved" : "paid"} w={w} />}>
            <span className="flex flex-wrap gap-1.5">
              <Button size="sm" icon={<FileDown />} onClick={() => setNote(w.t("downloaded", { file: `payslip-${month}-${person.num}.pdf` }))}>
                {w.t("pdf")}
              </Button>
              {!own && !isNov && (
                <Button size="sm" icon={<PencilLine />} onClick={() => setCorrecting(true)}>
                  {w.t("correct")}
                </Button>
              )}
            </span>
          </Panel>
          {isNov && (
            <Panel title={w.t("bases")}>
              <dl className="m-0 grid grid-cols-[minmax(120px,40%)_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-xs">
                <dt className="text-fg-muted">{w.t("days")}</dt>
                <dd className="m-0">{person.nov.d}</dd>
                <dt className="text-fg-muted">{w.t("sgkBase")}</dt>
                <dd className="m-0 font-mono">{money(person.nov.sb, l)}</dd>
                <dt className="text-fg-muted">{w.t("taxBase")}</dt>
                <dd className="m-0 font-mono">{money(person.nov.tb, l)}</dd>
                <dt className="text-fg-muted">{w.t("cumulative")}</dt>
                <dd className="m-0 font-mono">{money(person.nov.cb, l)}</dd>
                <dt className="text-fg-muted">{w.t("bracket")}</dt>
                <dd className="m-0">{rate(person.nov.br, l)}</dd>
              </dl>
            </Panel>
          )}
          <Panel title={w.t("from")} description={w.t("fromDetail")}>
            <p className="m-0 text-xs text-fg-muted">
              HR: {person.dept}, No. {person.num}
              {person.flags.includes("overtime") ? ` · Time: ${w.t("overtime")}` : ""}
              {person.flags.includes("expenses") ? " · Expenses: PAY-2026-003, EXP-2026-0142" : ""}
            </p>
          </Panel>
        </div>
      </div>
      <Dialog
        open={correcting}
        onOpenChange={setCorrecting}
        title={w.t("correctTitle", { name: person.name, month: monthName(month, l) })}
        description={w.t("correctDetail")}
        onSubmit={(e) => {
          e.preventDefault();
          setCorrecting(false);
          setNote(w.t("correctionAdded", { month: monthName("2026-11", l) }));
        }}
        footer={
          <>
            <Button type="button" onClick={() => setCorrecting(false)}>
              {w.t("cancel")}
            </Button>
            <Button type="submit" variant="primary" disabled={!amount.trim()}>
              {w.t("addToNext")}
            </Button>
          </>
        }
      >
        <SelectField
          label={w.t("correctDirection")}
          value={more}
          onChange={(e) => setMore(e.target.value as "more" | "less")}
          options={[
            { value: "more", label: w.t("payMore") },
            { value: "less", label: w.t("payLess") },
          ]}
        />
        <TextField label={w.t("grossAmount")} value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" required />
        <TextField label={w.t("why")} value={why} onChange={(e) => setWhy(e.target.value)} />
      </Dialog>
    </>
  );
}

/* ---------------------------------------------------------------- the areas */

function RunsArea({
  scenario,
  run,
  open: initialOpen,
  person: initialPerson,
  me,
}: {
  scenario: Scenario;
  run: RunOptions;
  open?: string;
  person?: string;
  me: Who;
}) {
  const w = useW();
  const [open, setOpen] = useState<string | undefined>(initialOpen);
  const [person, setPerson] = useState<string | undefined>(initialPerson);
  const p = PEOPLE.find((x) => x.id === person);
  if (open && p) return <SlipView person={p} month={open} onBack={() => setPerson(undefined)} w={w} />;
  if (open) return <RunView month={open} opts={run} me={me} onOpen={setPerson} onBack={() => setOpen(undefined)} w={w} />;
  return <RunsList scenario={scenario} onOpen={setOpen} w={w} />;
}

function MineArea({ empty, open: initialOpen }: { empty?: boolean; open?: string }) {
  const w = useW();
  const l = w.locale;
  const [open, setOpen] = useState<string | undefined>(initialOpen);
  const emily = PEOPLE.find((p) => p.id === "e-emily")!;
  const mine = [
    { month: "2026-10", gross: emily.oct!.g, net: emily.oct!.n, paid: emily.oct!.p },
    { month: "2026-09", gross: emily.oct!.g, net: emily.oct!.n + 412_35, paid: emily.oct!.p + 412_35 },
    { month: "2026-08", gross: emily.oct!.g, net: emily.oct!.n + 412_35, paid: emily.oct!.p + 412_35 },
  ];
  if (open) return <SlipView person={emily} month={open} own onBack={() => setOpen(undefined)} w={w} />;
  const columns: Column<(typeof mine)[number]>[] = [
    {
      id: "month",
      header: w.t("month"),
      cell: (r) => (
        <button type="button" className="font-medium text-accent hover:underline" onClick={() => setOpen(r.month)}>
          {monthName(r.month, l)}
        </button>
      ),
    },
    { id: "gross", header: w.t("gross"), cell: (r) => money(r.gross, l), align: "right", mono: true },
    { id: "net", header: w.t("net"), cell: (r) => money(r.net, l), align: "right", mono: true },
    { id: "paid", header: w.t("paidToAccount"), cell: (r) => money(r.paid, l), align: "right", mono: true },
    {
      id: "pdf",
      header: "PDF",
      cell: (r) => (
        <IconButton label={`${w.t("pdf")}: ${monthName(r.month, l)}`} size="xs">
          <FileDown className="size-3.5" />
        </IconButton>
      ),
    },
  ];
  return (
    <>
      <PageHeader title={w.t("mine")} description={w.t("mineDescription")} />
      {empty ? (
        <EmptyState icon={<FileText />} title={w.t("noPayslips")}>
          {w.t("noPayslipsDetail")}
        </EmptyState>
      ) : (
        <DataTable label={w.t("mine")} columns={columns} rows={mine} getRowId={(r) => r.month} />
      )}
    </>
  );
}

interface Line {
  id: string;
  name: string;
  item: string;
  amount: number;
  month: string;
  corrects?: string;
  note?: string;
  state: "open" | "applied";
  by: string;
}
const LINES: Line[] = [
  { id: "l1", name: "Kerem Öz", item: "Bonus", amount: 25000_00, month: "2026-11", note: "Q3 target", state: "open", by: "Fatma Şen" },
  { id: "l2", name: "Burak Şahin", item: "Advance", amount: -5000_00, month: "2026-11", note: "Paid on 3 Nov", state: "open", by: "Fatma Şen" },
  {
    id: "l3",
    name: "Ali Demir",
    item: "Correction",
    amount: -1500_00,
    month: "2026-11",
    corrects: "2026-10",
    note: "Overtime counted twice",
    state: "open",
    by: "Emily Clark",
  },
  { id: "l4", name: "Selin Aydın", item: "Commission", amount: 8200_00, month: "2026-10", state: "applied", by: "Fatma Şen" },
];

function LinesArea() {
  const w = useW();
  const l = w.locale;
  const [lines, setLines] = useState(LINES);
  const [adding, setAdding] = useState(false);
  const [person, setPerson] = useState("e-emily");
  const [item, setItem] = useState("Bonus");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const columns: Column<Line>[] = [
    { id: "person", header: w.t("person"), cell: (a) => a.name },
    {
      id: "item",
      header: w.t("item"),
      cell: (a) => (
        <span className="flex flex-col">
          <span>{a.item}</span>
          {a.corrects && <span className="text-2xs text-fg-muted">{w.t("corrects", { month: monthName(a.corrects, l) })}</span>}
          {a.note && <span className="text-2xs text-fg-muted">{a.note}</span>}
        </span>
      ),
    },
    { id: "amount", header: w.t("amount"), cell: (a) => money(a.amount, l), align: "right", mono: true },
    { id: "run", header: w.t("run"), cell: (a) => monthName(a.month, l) },
    {
      id: "state",
      header: w.t("state"),
      cell: (a) => <StatusBadge tone={a.state === "open" ? "warning" : "success"}>{a.state === "open" ? w.t("waitingRun") : w.t("inLocked")}</StatusBadge>,
    },
    { id: "by", header: w.t("addedBy"), cell: (a) => a.by },
    {
      id: "remove",
      header: "",
      cell: (a) =>
        a.state === "open" && (
          <IconButton label={`${w.t("remove")}: ${a.item}, ${a.name}`} size="xs" onClick={() => setLines((x) => x.filter((y) => y.id !== a.id))}>
            <Trash2 className="size-3.5" />
          </IconButton>
        ),
    },
  ];
  return (
    <>
      <PageHeader
        title={w.t("lines")}
        description={w.t("linesDescription")}
        actions={
          <Button variant="primary" icon={<Plus />} onClick={() => setAdding(true)}>
            {w.t("addLine")}
          </Button>
        }
      />
      {note && <Notice>{note}</Notice>}
      <DataTable label={w.t("lines")} columns={columns} rows={lines} getRowId={(a) => a.id} />
      <Dialog
        open={adding}
        onOpenChange={setAdding}
        title={w.t("addLine")}
        description={w.t("addLineDetail")}
        onSubmit={(e) => {
          e.preventDefault();
          setAdding(false);
          const who = PEOPLE.find((p) => p.id === person)!;
          const kurus = Math.round(Number(amount.replace(/\./g, "").replace(",", ".")) * 100);
          setLines((x) => [
            { id: `l${x.length + 1}`, name: who.name, item, amount: item === "Advance" ? -kurus : kurus, month: "2026-11", state: "open", by: "Emily Clark" },
            ...x,
          ]);
          setNote(w.t("lineAdded", { item, name: who.name, month: monthName("2026-11", l) }));
        }}
        footer={
          <>
            <Button type="button" onClick={() => setAdding(false)}>
              {w.t("cancel")}
            </Button>
            <Button type="submit" variant="primary" disabled={!amount.trim()}>
              {w.t("add")}
            </Button>
          </>
        }
      >
        <SelectField
          label={w.t("person")}
          value={person}
          onChange={(e) => setPerson(e.target.value)}
          options={PEOPLE.map((p) => ({ value: p.id, label: `${p.name} (${p.num})` }))}
        />
        <SelectField
          label={w.t("item")}
          value={item}
          onChange={(e) => setItem(e.target.value)}
          options={["Bonus", "Commission", "Notice pay", "Severance pay", "Advance", "Garnishment"].map((x) => ({ value: x, label: x }))}
        />
        <TextField label={w.t("amount")} value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" required />
        <TextField label={w.t("note")} />
      </Dialog>
    </>
  );
}

function ReportsArea() {
  const w = useW();
  const l = w.locale;
  const months = [...RUNS].filter((r) => r.state === "paid").reverse();
  const people = PEOPLE.filter((p) => p.oct);
  const columns: Column<Person>[] = [
    { id: "name", header: w.t("person"), cell: (p) => p.name, sortValue: (p) => p.name },
    { id: "department", header: w.t("department"), cell: (p) => p.dept },
    { id: "months", header: w.t("months"), cell: () => 10, align: "right" },
    { id: "gross", header: w.t("gross"), cell: (p) => money(p.oct!.g * 10, l), align: "right", mono: true },
    { id: "net", header: w.t("net"), cell: (p) => money(p.oct!.n * 10, l), align: "right", mono: true },
    { id: "base", header: w.t("cumulative"), cell: (p) => money(p.nov.cb - p.nov.tb, l), align: "right", mono: true },
  ];
  const dept = (d: string) => people.filter((p) => p.dept === d).reduce((n, p) => n + p.oct!.g * 1.1875, 0) / 100;
  return (
    <>
      <PageHeader
        title={w.t("reports")}
        description={w.t("reportsDescription")}
        actions={
          <SelectField
            aria-label="Year"
            value="2026"
            onChange={() => {}}
            options={[
              { value: "2026", label: "2026" },
              { value: "2025", label: "2025" },
            ]}
          />
        }
      />
      <KpiGrid minWidth={170} className="mb-2.5">
        <KpiCard
          label={w.t("gross")}
          value={money(
            months.reduce((n, r) => n + r.gross, 0),
            l,
          )}
        />
        <KpiCard
          label={w.t("paidOut")}
          value={money(
            months.reduce((n, r) => n + r.paid, 0),
            l,
          )}
        />
        <KpiCard
          label={w.t("employerCost")}
          value={money(
            months.reduce((n, r) => n + r.cost, 0),
            l,
          )}
        />
      </KpiGrid>
      <div className="mb-2.5 grid gap-2.5 xl:grid-cols-2">
        <Panel title={w.t("byMonth")}>
          <BarList
            label={w.t("byMonth")}
            items={months.map((r) => ({ id: r.month, label: monthName(r.month, l), value: r.cost / 100 }))}
            format={(v) => money(Math.round(v * 100), l)}
          />
        </Panel>
        <Panel title={w.t("byDepartment")}>
          <BarList
            label={w.t("byDepartment")}
            items={["Engineering", "Sales", "Customer Support"].map((d) => ({ id: d, label: d, value: dept(d) }))}
            format={(v) => money(Math.round(v * 100), l)}
          />
        </Panel>
      </div>
      <DataTable label={w.t("eachYear")} columns={columns} rows={people} getRowId={(p) => p.id} />
    </>
  );
}

const TIME_CALL = `GET /api/v1/payroll?month=2026-11
Authorization: Bearer <a Time token with the viewer role>

{ "month": "2026-11",
  "people": [
    { "email": "ali@example.com", "employeeId": "1042",
      "hours": 172.5,
      "overtime": [{ "kind": "overtime", "hours": 6.5 }],
      "pendingHours": 4 } ] }`;

function IntegrationsArea() {
  const w = useW();
  const link = (title: string, detail: string, url: string) => (
    <Panel title={title} description={detail} aria-label={title} actions={<StatusBadge tone="success">{w.t("working")}</StatusBadge>}>
      <div className="flex flex-col gap-1 text-xs text-fg-muted">
        <span className="font-mono text-fg">{url}</span>
        <span>GET /api/v1/payroll?month=</span>
      </div>
    </Panel>
  );
  return (
    <>
      <PageHeader title={w.t("integrations")} description={w.t("integrationsDescription")} />
      <div className="grid gap-2.5 xl:grid-cols-2">
        {link("HR", w.t("hrLink"), "http://hr:8080")}
        {link("Time", w.t("timeLink"), "http://time:8080")}
        {link("Expenses", w.t("expensesLink"), "http://expenses:8080")}
        <Panel title={w.t("timeCall")} description={w.t("timeCallDetail")}>
          <pre
            aria-label={w.t("timeCall")}
            className="m-0 overflow-x-auto whitespace-pre-wrap rounded-md bg-canvas px-2.5 py-2 font-mono text-2xs leading-relaxed text-fg"
          >
            {TIME_CALL}
          </pre>
        </Panel>
      </div>
    </>
  );
}

const YAML = `language: tr
company:
  name: Example Teknoloji A.Ş.
  tax_number: "1234567890"
  iban: TR79 0004 6000 0000 0000 0000 04
pay:
  day: 25
  basis: gross
  net: [deniz@example.com]
  hours_per_month: 225
  overtime: { overtime: 150%, extra: 125%, holiday: 100% }
approval: { four_eyes: true }
bank: { format: csv, description: "Maaş {month}" }
rules:
  2026:
    checked: true
    minimum_wage: 33030.00
    sgk:
      employee: 14%
      unemployment_employee: 1%
      employer: 21.75%
      unemployment_employer: 2%
      employer_discount: 5%
      ceiling: 7.5x
    income_tax:
      brackets:
        - { upto: 190000, rate: 15% }
        - { upto: 400000, rate: 20% }
        - { upto: 1500000, rate: 27% }
        - { upto: 5300000, rate: 35% }
        - { rate: 40% }
      minimum_wage_exemption: true
    stamp_tax: { rate: 0.759%, minimum_wage_exemption: true }
hr: { url: http://hr:8080, token: PAYROLL_HR_TOKEN }
time: { url: http://time:8080, token: PAYROLL_TIME_TOKEN }
expenses:
  url: http://expenses:8080
  token: PAYROLL_EXPENSES_TOKEN`;

function SettingsArea() {
  return (
    <FileSettingsPage
      product="payroll"
      file="payroll.yaml"
      applied="yesterday"
      yaml={YAML}
      groups={[
        {
          title: "Rules of 2026",
          description: "Checked against the year's announcements.",
          items: [
            { label: "Checked", value: <StatusBadge tone="success">Yes</StatusBadge>, path: "rules.2026.checked" },
            { label: "Minimum wage, gross", value: "33,030.00 TL", path: "rules.2026.minimum_wage" },
            { label: "SGK, employee", value: "14% + 1%", path: "rules.2026.sgk.employee" },
            { label: "SGK, employer", value: "21.75% + 2%, less 5%", path: "rules.2026.sgk.employer" },
            { label: "SGK ceiling", value: "7.5 times the minimum wage", path: "rules.2026.sgk.ceiling" },
            {
              label: "Income tax",
              value: "15% up to 190,000.00 TL; 20% up to 400,000.00 TL; 27% up to 1,500,000.00 TL; 35% up to 5,300,000.00 TL; 40% above",
              path: "rules.2026.income_tax.brackets",
            },
            { label: "Stamp tax", value: "0.759%", path: "rules.2026.stamp_tax.rate" },
            { label: "Minimum wage exemption", value: "Yes", path: "rules.2026.income_tax.minimum_wage_exemption" },
          ],
        },
        {
          title: "Pay",
          items: [
            { label: "Pay day", value: "25", path: "pay.day" },
            { label: "Pay in HR", value: "Salaries in HR are gross; 1 person paid an agreed net", path: "pay.basis" },
            { label: "Overtime", value: "overtime 150%, extra 125%, holiday 100%", path: "pay.overtime" },
            { label: "One-off items", value: "Bonus, Commission, Notice pay, Severance pay, Advance, Garnishment", path: "items" },
          ],
        },
        {
          title: "Approval and files",
          items: [
            { label: "Approved by someone else", value: "Yes", path: "approval.four_eyes" },
            { label: "Bank file", value: "csv, “Maaş {month}”", path: "bank" },
            { label: "Accounts", value: "770.01 / 335, 360, 361", path: "accounts" },
          ],
        },
      ]}
    />
  );
}

/* ------------------------------------------------------------------- app */

interface AppProps {
  initial: string;
  scenario?: Scenario;
  run?: RunOptions;
  open?: string;
  person?: string;
  me?: Who;
  mine?: { empty?: boolean; open?: string };
}

function PayrollApp({ initial, scenario = "normal", run = { state: "draft" }, open, person, me = "Emily Clark", mine = {} }: AppProps) {
  const w = useW();
  const nav = [
    { id: "runs", label: w.t("runs"), icon: Banknote, count: 1 },
    { id: "lines", label: w.t("lines"), icon: ListPlus, count: 3 },
    { id: "reports", label: w.t("reports"), icon: ChartColumn },
    { id: "mine", label: w.t("mine"), icon: FileText },
  ];
  const pages: PageMap = {
    runs: () => <RunsArea scenario={scenario} run={run} open={open} person={person} me={me} />,
    lines: () => <LinesArea />,
    reports: () => <ReportsArea />,
    mine: () => <MineArea empty={mine.empty} open={mine.open} />,
    integrations: () => <IntegrationsArea />,
    settings: () => <SettingsArea />,
  };
  return <ProductApp product="payroll" nav={nav} pages={pages} initial={initial} />;
}

const app = (props: AppProps): Story => ({ render: () => <PayrollApp {...props} /> });
const body = (el: HTMLElement) => within(el.ownerDocument.body);
const rowsOf = (t: HTMLElement) => within(t).getAllByRole("row").slice(1);

/* ----------------------------------------------------------------- stories */

export const PayRuns: Story = {
  name: "Pay runs",
  ...app({ initial: "runs" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "Pay runs" });
    await expect(rowsOf(table)).toHaveLength(5);
    await expect(rowsOf(table)[0]).toHaveTextContent("5 to check");
    await userEvent.click(within(table).getByRole("button", { name: "November 2026" }));
    await expect(c.getByRole("heading", { level: 1, name: "November 2026" })).toBeInTheDocument();
  },
};

export const StartRun: Story = {
  name: "Start a run",
  ...app({ initial: "runs" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Start a run" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "Start a run" }));
    await userEvent.selectOptions(dialog.getByRole("combobox", { name: "Month" }), "2026-11");
    await userEvent.click(dialog.getByRole("button", { name: "Start and calculate" }));
    await expect(c.getByRole("heading", { level: 1, name: "November 2026" })).toBeInTheDocument();
  },
};

export const Run: Story = {
  name: "A month's run",
  ...app({ initial: "runs", open: "2026-11" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Hours waiting in Time")).toBeInTheDocument();
    const table = c.getByRole("table", { name: "People in this run" });
    await expect(rowsOf(table)).toHaveLength(8);
    await userEvent.click(c.getByRole("radio", { name: "To check" }));
    await expect(rowsOf(table)).toHaveLength(4);
    await userEvent.click(c.getByRole("radio", { name: "Joined or left" }));
    await expect(rowsOf(table)).toHaveLength(2);
    await expect(table).toHaveTextContent("Deniz Kaya");
  },
};

export const SubmitRun: Story = {
  name: "Submit for approval",
  ...app({ initial: "runs", open: "2026-11", me: "Fatma Şen" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Submit for approval" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("Submitted. Someone else approves it.");
    await expect(c.getByText("Someone else approves this run")).toBeInTheDocument();
    await expect(c.getByRole("button", { name: "Approve" })).toBeDisabled();
  },
};

export const ApproveRun: Story = {
  name: "Approve a run",
  ...app({ initial: "runs", open: "2026-11", run: { state: "submitted", submittedBy: "Fatma Şen" } }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Approve" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("Approved and locked.");
    await userEvent.click(c.getByRole("button", { name: "Mark paid" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("Expenses is told PAY-2026-003 is paid.");
  },
};

export const SendBackRun: Story = {
  name: "Send a run back",
  ...app({ initial: "runs", open: "2026-11", run: { state: "submitted", submittedBy: "Fatma Şen" } }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Send back" }));
    const dialog = within(body(canvasElement).getByRole("dialog"));
    await userEvent.type(dialog.getByRole("textbox", { name: "Why" }), "Merve's hours are not approved yet");
    await userEvent.click(dialog.getByRole("button", { name: "Send back" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("Sent back to draft: Merve's hours are not approved yet");
    await expect(c.getByRole("button", { name: "Submit for approval" })).toBeInTheDocument();
  },
};

export const Changes: Story = {
  ...app({ initial: "runs", open: "2026-11", run: { state: "draft", tab: "changes" } }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("region", { name: "Joined" })).toHaveTextContent("Deniz Kaya");
    await expect(c.getByRole("region", { name: "Left" })).toHaveTextContent("Can Öz");
    await expect(c.getByRole("region", { name: "New bank account" })).toHaveTextContent("Selin Aydın");
  },
};

export const Totals: Story = {
  ...app({ initial: "runs", open: "2026-11", run: { state: "draft", tab: "totals" } }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const pay = c.getByRole("table", { name: "Pay" });
    await expect(pay).toHaveTextContent(money(NOV.gross, "en"));
    await expect(pay).toHaveTextContent(money(OCT.gross, "en"));
    await expect(c.getByRole("table", { name: "Employer" })).toHaveTextContent(money(NOV.sgkDue, "en"));
  },
};

export const Files: Story = {
  ...app({ initial: "runs", open: "2026-10", run: { state: "paid", tab: "files" } }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Payroll does not file with SGK or the tax office")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Download payroll-2026-10-muhsgk.csv" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("Downloaded payroll-2026-10-muhsgk.csv.");
  },
};

export const FilesBeforeApproval: Story = {
  name: "Files before approval",
  ...app({ initial: "runs", open: "2026-11", run: { state: "draft", tab: "files" } }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Download payroll-2026-11-bank.csv" })).toBeDisabled();
    await expect(c.getByRole("button", { name: "Download payroll-2026-11-summary.csv" })).toBeEnabled();
    await expect(c.getByText("Left out of the bank file, with no IBAN in HR: Deniz Kaya.")).toBeInTheDocument();
  },
};

export const History: Story = app({ initial: "runs", open: "2026-11", run: { state: "draft", tab: "history" } });

export const Payslip: Story = {
  ...app({ initial: "runs", open: "2026-11", person: "e-ali" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { level: 1, name: "Ali Demir" })).toBeInTheDocument();
    const earnings = c.getByRole("table", { name: "Earnings" });
    await expect(earnings).toHaveTextContent("Overtime");
    await expect(earnings).toHaveTextContent("6.5 h");
    await expect(c.getByRole("table", { name: "Deductions and taxes" })).toHaveTextContent("Minimum wage exemption, income tax");
    await expect(c.getByRole("table", { name: "Paid back" })).toHaveTextContent("640.00 TL");
  },
};

export const AgreedNet: Story = {
  name: "Payslip, agreed net",
  ...app({ initial: "runs", open: "2026-11", person: "e-deniz" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("table", { name: "Earnings" })).toHaveTextContent("Agreed net 24,500.00 TL");
    await expect(c.getByRole("table", { name: "Deductions and taxes" })).toHaveTextContent("24,500.00 TL");
  },
};

export const CorrectLockedMonth: Story = {
  name: "Correct a locked month",
  ...app({ initial: "runs", open: "2026-10", person: "e-ali" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Correct this month" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "Correct Ali Demir's October 2026" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "Gross amount" }), "1500");
    await userEvent.click(dialog.getByRole("button", { name: "Add to the next run" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("The correction goes into November 2026.");
  },
};

export const MyPayslips: Story = {
  name: "My payslips",
  ...app({ initial: "mine" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "My payslips" });
    await expect(rowsOf(table)).toHaveLength(3);
    await userEvent.click(within(table).getByRole("button", { name: "October 2026" }));
    await expect(c.getByRole("heading", { level: 1, name: "October 2026" })).toBeInTheDocument();
    await expect(c.queryByRole("button", { name: "Correct this month" })).not.toBeInTheDocument();
  },
};

export const NoPayslipsYet: Story = {
  name: "My payslips, none yet",
  ...app({ initial: "mine", mine: { empty: true } }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No payslips yet")).toBeInTheDocument();
  },
};

export const OneOffLines: Story = {
  name: "One-off lines",
  ...app({ initial: "lines" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "One-off lines" });
    await expect(rowsOf(table)).toHaveLength(4);
    await expect(table).toHaveTextContent("Corrects October 2026");
    await userEvent.click(c.getByRole("button", { name: "Add a line" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "Add a line" }));
    await userEvent.selectOptions(dialog.getByRole("combobox", { name: "Person" }), "e-merve");
    await userEvent.type(dialog.getByRole("textbox", { name: "Amount" }), "7500");
    await userEvent.click(dialog.getByRole("button", { name: "Add" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("Bonus for Merve Çelik goes into November 2026.");
    await expect(rowsOf(table)).toHaveLength(5);
  },
};

export const Reports: Story = {
  ...app({ initial: "reports" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("list", { name: "Employer's cost by department" })).toHaveTextContent("Engineering");
    await expect(rowsOf(c.getByRole("table", { name: "Each person's year" }))).toHaveLength(7);
  },
};

export const Integrations: Story = {
  ...app({ initial: "integrations" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText("What Payroll asks Time")).toHaveTextContent('"pendingHours": 4');
  },
};

export const Settings: Story = {
  ...app({ initial: "settings" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText("payroll.yaml as applied")).toHaveTextContent("checked: true");
  },
};

export const Loading: Story = {
  name: "Pay runs, loading",
  ...app({ initial: "runs", scenario: "loading" }),
};

export const NoRunsYet: Story = {
  name: "Pay runs, none yet",
  ...app({ initial: "runs", scenario: "empty" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No pay runs yet")).toBeInTheDocument();
  },
};

export const LoadFailed: Story = {
  name: "Pay runs, not loaded",
  ...app({ initial: "runs", scenario: "error" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Could not load this. Try again in a moment.")).toBeInTheDocument();
  },
};

export const HrNotAnswering: Story = {
  name: "HR not answering",
  ...app({ initial: "runs", open: "2026-11", run: { state: "draft", hrFailed: true } }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("HR could not be read")).toBeInTheDocument();
  },
};

export const RulesNotChecked: Story = {
  name: "Rules not checked",
  ...app({ initial: "runs", open: "2026-11", run: { state: "submitted", submittedBy: "Fatma Şen", rulesUnchecked: true } }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByText("The rules of 2026 are not checked").length).toBeGreaterThan(0);
    await expect(c.getByRole("button", { name: "Approve" })).toBeDisabled();
  },
};

export const Turkish: Story = {
  name: "Turkish: a month's run",
  globals: { locale: "tr" },
  ...app({ initial: "runs", open: "2026-11" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { level: 1, name: "Kasım 2026" })).toBeInTheDocument();
    await expect(c.getByRole("table", { name: "Bu bordrodaki kişiler" })).toHaveTextContent(money(PEOPLE[0]!.nov.g, "tr"));
  },
};

export const TurkishPayslip: Story = {
  name: "Turkish: a payslip",
  globals: { locale: "tr" },
  ...app({ initial: "runs", open: "2026-11", person: "e-ali" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("table", { name: "Kesintiler ve vergiler" })).toHaveTextContent("Asgari ücret gelir vergisi istisnası");
  },
};

export const German: Story = {
  name: "German: my payslips",
  globals: { locale: "de" },
  ...app({ initial: "mine", mine: { open: "2026-10" } }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { level: 1, name: "Oktober 2026" })).toBeInTheDocument();
    await expect(c.getByRole("table", { name: "Bezüge" })).toHaveTextContent("Gehalt");
  },
};
