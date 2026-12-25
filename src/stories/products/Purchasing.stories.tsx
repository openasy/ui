import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ArrowLeft,
  Building2,
  ChartColumn,
  CheckCheck,
  ClipboardList,
  FileDown,
  FileText,
  Inbox,
  PackageCheck,
  PiggyBank,
  Plus,
  Receipt,
  Scale,
  Send,
  ShoppingCart,
  Trophy,
  Undo2,
  Upload,
  Wallet,
  X,
} from "lucide-react";
import { ProductApp, type PageMap } from "../ProductFrame";
import { FileSettingsPage } from "../shared/FileSettings";
import { PageHeader } from "../../components/PageHeader";
import { Button } from "../../components/Button";
import { Callout } from "../../components/Callout";
import { KpiCard, KpiGrid } from "../../components/Kpi";
import { Panel } from "../../components/Panel";
import { Checkbox, SelectField, TextField } from "../../components/Controls";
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

// Purchasing starts with a request: what, how many, why and for which budget. purchasing.yaml says who approves by
// amount, department and category; a request over its budget's remaining amount needs finance too. An approved request
// becomes an order to a supplier, sent as a link to its PDF by email, after asking a few suppliers for quotes when the
// buyer wants to compare. What arrives is counted, in part or in full, and the supplier's invoice is matched against the
// order and what was received before it goes on the payment list. Payments are made from the bank; Purchasing prepares
// the list. Received goods are offered to Inventory and hardware to Assets, which read them when they are installed.

const meta = {
  title: "Products/Purchasing",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/* ------------------------------------------------------------------ words */

const EN = {
  requests: "Requests",
  myRequests: "My requests",
  toApprove: "To approve",
  orders: "Orders",
  receiving: "Receiving",
  quotes: "Quotes",
  suppliers: "Suppliers",
  invoices: "Invoices",
  payments: "Payments",
  budgets: "Budgets",
  reports: "Reports",
  back: "Back",
  cancel: "Cancel",
  loadFailed: "Could not load this. Try again in a moment.",
  done: "Done",
  all: "All",
  requestsDescription: "What you asked to buy, and where each request is.",
  newRequest: "New request",
  newRequestDetail: "What, how many, why and for which budget. purchasing.yaml says who approves it.",
  noRequests: "No requests yet",
  noRequestsDetail: "Ask for what you need to buy; it goes to the people who approve it.",
  number: "Number",
  title: "Title",
  requester: "Requested by",
  department: "Department",
  category: "Category",
  budget: "Budget",
  amount: "Amount",
  state: "State",
  waitingFor: "Waiting for",
  neededBy: "Needed by",
  why: "Why",
  what: "What",
  quantity: "Quantity",
  unit: "Unit",
  unitPrice: "Unit price",
  kdv: "KDV",
  lineTotal: "Total",
  lines: "Lines",
  addLine: "Add a line",
  supplier: "Supplier",
  suggestedSupplier: "Suggested supplier",
  noSuggestion: "No suggestion",
  total: "Total",
  totalNet: "Total without KDV",
  whoApproves: "Who approves",
  whoApprovesDetail: "From purchasing.yaml, for this amount, department and category.",
  saveDraft: "Save as draft",
  sendForApproval: "Send for approval",
  sent: "Sent. {name} is asked first.",
  approve: "Approve",
  reject: "Reject",
  sendBack: "Send back",
  approved: "Approved.",
  approvedNext: "Approved. {next} decides next.",
  rejected: "Rejected: {why}.",
  sentBack: "Sent back to {name}: {why}.",
  whatToChange: "What to change",
  whyRejected: "Why it is rejected",
  sendBackTitle: "Send {number} back to {name}",
  rejectTitle: "Reject {number}",
  approveDescription: "Requests that wait for you, and what you decided.",
  waitingForYou: "Waiting for you",
  decidedByYou: "Decided by you",
  nothingToApprove: "Nothing waits for you",
  nothingToApproveDetail: "When a request names you, it shows here.",
  overBudget: "Over its budget",
  overBudgetDetail: "{budget} has {left} left; this request is {amount}. Finance approves it too.",
  budgetLeft: "{left} left of {amount}",
  stepManager: "Their manager.",
  stepOver: "Over {amount}.",
  stepCategory: "For {category}.",
  stepFinance: "Finance: over the budget's remaining amount.",
  financeAny: "Finance",
  financeAnyDetail: "Any member with the editor role who has not approved it.",
  stepApproved: "Approved",
  stepWaitingNow: "Waiting now",
  stepLater: "Later",
  history: "History",
  st_draft: "Draft",
  st_pending: "Waiting for approval",
  st_approved: "Approved",
  st_rejected: "Rejected",
  st_ordered: "Ordered",
  st_cancelled: "Cancelled",
  ordersDescription: "Orders to suppliers, from approved requests.",
  readyToOrder: "Approved, not ordered yet",
  createOrder: "Create order",
  askForQuotes: "Ask for quotes",
  order: "Order",
  expected: "Expected",
  sentOn: "Sent",
  os_draft: "Draft",
  os_sent: "Sent",
  os_partial: "Partly received",
  os_received: "Received",
  os_closed: "Closed",
  os_cancelled: "Cancelled",
  late: "{n} days late",
  acknowledged: "Confirmed by the supplier",
  notAcknowledged: "Not confirmed yet",
  sendToSupplier: "Send to the supplier",
  sendDialogDetail: "Mail sends a link to the order's PDF; the supplier opens it and confirms it there.",
  sendTo: "Email",
  orderSent: "Sent to {email}. The link works for 90 days.",
  downloadPdf: "Download PDF",
  downloaded: "Downloaded {file}.",
  receive: "Receive goods",
  receiveTitle: "Receive goods on {number}",
  receiveDetail: "Count what arrived. What is left stays on the order.",
  received: "Received",
  invoiced: "Invoiced",
  ordered: "Ordered",
  left: "Left",
  receivedOn: "Received on",
  serials: "Serial numbers",
  serialsHint: "One per line; Assets takes them with the hardware.",
  receivedNote: "Received {n} lines. {left} still expected.",
  receivedAll: "Everything is received.",
  deliveries: "Deliveries",
  noDeliveries: "Nothing received yet.",
  toInventory: "To Inventory",
  toAssets: "To Assets",
  recordInvoice: "Record an invoice",
  recordInvoiceDetail: "The supplier's invoice, line by line, as it is written. It is matched against the order and what arrived.",
  invoiceNumber: "Invoice number",
  invoiceDate: "Invoice date",
  match: "Three-way match",
  matchDetail: "Ordered, received and invoiced, line by line.",
  ms_matched: "Matched",
  ms_held: "Held",
  ms_approved: "Approved by finance",
  ms_rejected: "Rejected",
  ms_paid: "Paid",
  issueQuantity: "{qty} invoiced, {received} received",
  issuePrice: "{price} invoiced, {ordered} ordered",
  issueNothing: "Nothing received yet",
  matchedNote: "{number} matches the order and the delivery. It is on the payment list for {due}.",
  heldNote: "{number} is held: {issue}.",
  approveAnyway: "Approve anyway",
  closeOrder: "Close the order",
  receivingDescription: "Orders with goods still to come, the late ones first.",
  nothingExpected: "Nothing is expected",
  nothingExpectedDetail: "Sent orders show here until everything on them is received.",
  quotesDescription: "Requests sent to a few suppliers, with their quotes side by side.",
  rfq: "Quote request",
  quotesIn: "{n} of {of} quotes in",
  due: "Due",
  compare: "Compare",
  delivery: "Delivery",
  days: "{n} days",
  validUntil: "Valid until",
  lowest: "Lowest",
  fastest: "Fastest",
  award: "Order from {name}",
  awarded: "{name}: draft order {number}.",
  addQuote: "Add a quote",
  noQuote: "No quote yet",
  suppliersDescription: "Who you buy from, with their terms, contacts and documents.",
  addSupplier: "Add a supplier",
  importCsv: "Import CSV",
  importTitle: "Import suppliers from CSV",
  importDetail: "Columns: name, tax_number, email, phone, iban, payment_terms. A supplier with the same tax number is updated.",
  imported: "{added} added, {updated} updated.",
  exportCsv: "Export CSV",
  taxNumber: "Tax number",
  terms: "Payment terms",
  termsDays: "{n} days",
  onTime: "On time",
  spend: "Spend this year",
  contacts: "Contacts",
  documents: "Documents",
  expires: "Expires {date}",
  expiresSoon: "Expires in {n} days",
  addDocument: "Add a document",
  prices: "Prices paid over time",
  lateDeliveries: "Late deliveries",
  sup_active: "Active",
  sup_blocked: "Blocked",
  invoicesDescription: "Supplier invoices, matched against their order and what arrived before they are paid.",
  noInvoices: "No invoices yet",
  paymentsDescription: "Matched invoices to pay. Payments are made from your bank; this is the list.",
  readyToPay: "Ready to pay",
  dueBy: "Due by",
  selected: "{n} selected, {amount}",
  downloadList: "Download the payment list",
  markPaid: "Mark paid",
  markedPaid: "{n} invoices marked paid on {date}.",
  iban: "IBAN",
  budgetsDescription: "Each department's budget for the year: what is spent, what orders and approved requests hold, and what is left.",
  spent: "Spent",
  committed: "Committed",
  remaining: "Remaining",
  ofBudget: "Of the budget",
  reportsDescription: "Spend by supplier, department and category, and how suppliers deliver.",
  bySupplier: "Supplier",
  byDepartment: "Department",
  byCategory: "Category",
  spendBy: "Spend by {by}",
  deliveriesBySupplier: "Deliveries by supplier",
  avgDelay: "Average delay",
  exports: "Exports",
  integrationsTitle: "Integrations",
  integrationsDescription: "What Purchasing reads from and offers to the other products. Links are set in purchasing.yaml.",
  working: "Working",
  notBuilt: "Not built yet",
  hrLink: "People, their department and manager, for who approves.",
  mailLink: "Orders go out by email through Mail's SMTP.",
  inventoryLink: "Inventory reads received goods from GET /api/v1/received?kind=stock.",
  assetsLink: "Assets reads received hardware, with serial numbers, from GET /api/v1/received?kind=asset.",
  invoicesLink: "Invoices can hand incoming e-Fatura to POST /api/v1/invoices with their ETTN.",
};
type Key = keyof typeof EN;

const TR: Record<Key, string> = {
  requests: "Talepler",
  myRequests: "Taleplerim",
  toApprove: "Onay bekleyenler",
  orders: "Siparişler",
  receiving: "Mal kabul",
  quotes: "Teklifler",
  suppliers: "Tedarikçiler",
  invoices: "Faturalar",
  payments: "Ödemeler",
  budgets: "Bütçeler",
  reports: "Raporlar",
  back: "Geri",
  cancel: "Vazgeç",
  loadFailed: "Yüklenemedi. Biraz sonra yeniden deneyin.",
  done: "Tamam",
  all: "Tümü",
  requestsDescription: "Almak istedikleriniz ve her talebin nerede olduğu.",
  newRequest: "Yeni talep",
  newRequestDetail: "Ne, kaç tane, neden ve hangi bütçeden. Kimin onaylayacağını purchasing.yaml söyler.",
  noRequests: "Henüz talep yok",
  noRequestsDetail: "Almanız gerekeni isteyin; talep onaylayacak kişilere gider.",
  number: "Numara",
  title: "Başlık",
  requester: "Talep eden",
  department: "Departman",
  category: "Kategori",
  budget: "Bütçe",
  amount: "Tutar",
  state: "Durum",
  waitingFor: "Bekleyen",
  neededBy: "Gerektiği tarih",
  why: "Neden",
  what: "Ne",
  quantity: "Miktar",
  unit: "Birim",
  unitPrice: "Birim fiyat",
  kdv: "KDV",
  lineTotal: "Toplam",
  lines: "Kalemler",
  addLine: "Kalem ekle",
  supplier: "Tedarikçi",
  suggestedSupplier: "Önerilen tedarikçi",
  noSuggestion: "Öneri yok",
  total: "Toplam",
  totalNet: "KDV hariç toplam",
  whoApproves: "Kim onaylar",
  whoApprovesDetail: "purchasing.yaml'dan, bu tutar, departman ve kategori için.",
  saveDraft: "Taslak olarak kaydet",
  sendForApproval: "Onaya gönder",
  sent: "Gönderildi. Önce {name} onaylayacak.",
  approve: "Onayla",
  reject: "Reddet",
  sendBack: "Geri gönder",
  approved: "Onaylandı.",
  approvedNext: "Onaylandı. Sırada {next} var.",
  rejected: "Reddedildi: {why}.",
  sentBack: "{name} kişisine geri gönderildi: {why}.",
  whatToChange: "Neyin değişmesi gerekiyor",
  whyRejected: "Neden reddediliyor",
  sendBackTitle: "{number} talebini {name} kişisine geri gönder",
  rejectTitle: "{number} talebini reddet",
  approveDescription: "Sizi bekleyen talepler ve verdiğiniz kararlar.",
  waitingForYou: "Sizi bekleyenler",
  decidedByYou: "Karar verdikleriniz",
  nothingToApprove: "Sizi bekleyen bir şey yok",
  nothingToApproveDetail: "Bir talepte adınız geçtiğinde burada görünür.",
  overBudget: "Bütçesini aşıyor",
  overBudgetDetail: "{budget} bütçesinde {left} kaldı; bu talep {amount}. Finans da onaylar.",
  budgetLeft: "{amount} bütçeden {left} kaldı",
  stepManager: "Yöneticisi.",
  stepOver: "{amount} üzeri.",
  stepCategory: "{category} için.",
  stepFinance: "Finans: bütçenin kalanını aşıyor.",
  financeAny: "Finans",
  financeAnyDetail: "Editör rolündeki, talebi daha önce onaylamamış herhangi bir üye.",
  stepApproved: "Onayladı",
  stepWaitingNow: "Şimdi bekliyor",
  stepLater: "Sonra",
  history: "Geçmiş",
  st_draft: "Taslak",
  st_pending: "Onay bekliyor",
  st_approved: "Onaylandı",
  st_rejected: "Reddedildi",
  st_ordered: "Sipariş verildi",
  st_cancelled: "İptal edildi",
  ordersDescription: "Onaylanan taleplerden tedarikçilere verilen siparişler.",
  readyToOrder: "Onaylandı, henüz sipariş verilmedi",
  createOrder: "Sipariş oluştur",
  askForQuotes: "Teklif iste",
  order: "Sipariş",
  expected: "Beklenen",
  sentOn: "Gönderildi",
  os_draft: "Taslak",
  os_sent: "Gönderildi",
  os_partial: "Kısmen teslim alındı",
  os_received: "Teslim alındı",
  os_closed: "Kapatıldı",
  os_cancelled: "İptal edildi",
  late: "{n} gün gecikti",
  acknowledged: "Tedarikçi onayladı",
  notAcknowledged: "Henüz onaylanmadı",
  sendToSupplier: "Tedarikçiye gönder",
  sendDialogDetail: "Mail, siparişin PDF'ine bir bağlantı gönderir; tedarikçi açar ve orada onaylar.",
  sendTo: "E-posta",
  orderSent: "{email} adresine gönderildi. Bağlantı 90 gün geçerli.",
  downloadPdf: "PDF indir",
  downloaded: "{file} indirildi.",
  receive: "Mal kabul et",
  receiveTitle: "{number} için mal kabul",
  receiveDetail: "Geleni sayın. Kalan, siparişte beklemeye devam eder.",
  received: "Teslim alınan",
  invoiced: "Faturalanan",
  ordered: "Sipariş edilen",
  left: "Kalan",
  receivedOn: "Teslim tarihi",
  serials: "Seri numaraları",
  serialsHint: "Her satıra bir tane; Assets donanımla birlikte alır.",
  receivedNote: "{n} kalem teslim alındı. {left} hâlâ bekleniyor.",
  receivedAll: "Her şey teslim alındı.",
  deliveries: "Teslimatlar",
  noDeliveries: "Henüz bir şey teslim alınmadı.",
  toInventory: "Inventory'ye",
  toAssets: "Assets'e",
  recordInvoice: "Fatura kaydet",
  recordInvoiceDetail: "Tedarikçinin faturası, yazıldığı gibi kalem kalem. Sipariş ve teslimatla eşleştirilir.",
  invoiceNumber: "Fatura numarası",
  invoiceDate: "Fatura tarihi",
  match: "Üçlü eşleştirme",
  matchDetail: "Sipariş edilen, teslim alınan ve faturalanan, kalem kalem.",
  ms_matched: "Eşleşti",
  ms_held: "Bekletiliyor",
  ms_approved: "Finans onayladı",
  ms_rejected: "Reddedildi",
  ms_paid: "Ödendi",
  issueQuantity: "{qty} faturalandı, {received} teslim alındı",
  issuePrice: "{price} faturalandı, {ordered} sipariş edildi",
  issueNothing: "Henüz bir şey teslim alınmadı",
  matchedNote: "{number} sipariş ve teslimatla eşleşiyor. {due} ödeme listesinde.",
  heldNote: "{number} bekletiliyor: {issue}.",
  approveAnyway: "Yine de onayla",
  closeOrder: "Siparişi kapat",
  receivingDescription: "Gelecek malı olan siparişler, önce gecikenler.",
  nothingExpected: "Beklenen bir şey yok",
  nothingExpectedDetail: "Gönderilen siparişler, hepsi teslim alınana kadar burada görünür.",
  quotesDescription: "Birkaç tedarikçiye gönderilen talepler ve teklifleri yan yana.",
  rfq: "Teklif talebi",
  quotesIn: "{of} tekliften {n} tanesi geldi",
  due: "Son tarih",
  compare: "Karşılaştır",
  delivery: "Teslim",
  days: "{n} gün",
  validUntil: "Geçerlilik",
  lowest: "En düşük",
  fastest: "En hızlı",
  award: "{name} firmasından sipariş ver",
  awarded: "{name}: taslak sipariş {number}.",
  addQuote: "Teklif ekle",
  noQuote: "Henüz teklif yok",
  suppliersDescription: "Kimden aldığınız; koşulları, kişileri ve belgeleriyle.",
  addSupplier: "Tedarikçi ekle",
  importCsv: "CSV içe aktar",
  importTitle: "Tedarikçileri CSV'den içe aktar",
  importDetail: "Sütunlar: name, tax_number, email, phone, iban, payment_terms. Aynı vergi numaralı tedarikçi güncellenir.",
  imported: "{added} eklendi, {updated} güncellendi.",
  exportCsv: "CSV dışa aktar",
  taxNumber: "Vergi numarası",
  terms: "Ödeme vadesi",
  termsDays: "{n} gün",
  onTime: "Zamanında",
  spend: "Bu yıl harcanan",
  contacts: "Kişiler",
  documents: "Belgeler",
  expires: "{date} tarihinde sona eriyor",
  expiresSoon: "{n} gün içinde sona eriyor",
  addDocument: "Belge ekle",
  prices: "Zaman içinde ödenen fiyatlar",
  lateDeliveries: "Geciken teslimatlar",
  sup_active: "Aktif",
  sup_blocked: "Engellendi",
  invoicesDescription: "Tedarikçi faturaları, ödenmeden önce siparişleri ve gelenle eşleştirilir.",
  noInvoices: "Henüz fatura yok",
  paymentsDescription: "Ödenecek, eşleşmiş faturalar. Ödemeler bankanızdan yapılır; bu, listesidir.",
  readyToPay: "Ödemeye hazır",
  dueBy: "Vadesi",
  selected: "{n} seçili, {amount}",
  downloadList: "Ödeme listesini indir",
  markPaid: "Ödendi olarak işaretle",
  markedPaid: "{n} fatura {date} tarihinde ödendi olarak işaretlendi.",
  iban: "IBAN",
  budgetsDescription: "Her departmanın yıllık bütçesi: harcanan, siparişlerin ve onaylı taleplerin ayırdığı ve kalan.",
  spent: "Harcanan",
  committed: "Ayrılan",
  remaining: "Kalan",
  ofBudget: "Bütçeden",
  reportsDescription: "Tedarikçi, departman ve kategoriye göre harcama, ve tedarikçilerin teslimatı.",
  bySupplier: "Tedarikçi",
  byDepartment: "Departman",
  byCategory: "Kategori",
  spendBy: "{by} bazında harcama",
  deliveriesBySupplier: "Tedarikçiye göre teslimatlar",
  avgDelay: "Ortalama gecikme",
  exports: "Dışa aktarımlar",
  integrationsTitle: "Bağlantılar",
  integrationsDescription: "Purchasing'in diğer ürünlerden okudukları ve onlara sundukları. Bağlantılar purchasing.yaml'da.",
  working: "Çalışıyor",
  notBuilt: "Henüz yapılmadı",
  hrLink: "Kişiler, departmanları ve yöneticileri: kimin onaylayacağı için.",
  mailLink: "Siparişler Mail'in SMTP'si ile e-postayla gider.",
  inventoryLink: "Inventory, teslim alınan malı GET /api/v1/received?kind=stock ile okur.",
  assetsLink: "Assets, teslim alınan donanımı seri numaralarıyla GET /api/v1/received?kind=asset ile okur.",
  invoicesLink: "Invoices, gelen e-Faturaları ETTN'leriyle POST /api/v1/invoices'a verebilir.",
};

const DE: Record<Key, string> = {
  requests: "Anforderungen",
  myRequests: "Meine Anforderungen",
  toApprove: "Zu genehmigen",
  orders: "Bestellungen",
  receiving: "Wareneingang",
  quotes: "Angebote",
  suppliers: "Lieferanten",
  invoices: "Rechnungen",
  payments: "Zahlungen",
  budgets: "Budgets",
  reports: "Berichte",
  back: "Zurück",
  cancel: "Abbrechen",
  loadFailed: "Konnte nicht geladen werden. Versuchen Sie es gleich noch einmal.",
  done: "Erledigt",
  all: "Alle",
  requestsDescription: "Was Sie kaufen wollten und wo jede Anforderung steht.",
  newRequest: "Neue Anforderung",
  newRequestDetail: "Was, wie viele, warum und aus welchem Budget. purchasing.yaml legt fest, wer genehmigt.",
  noRequests: "Noch keine Anforderungen",
  noRequestsDetail: "Fordern Sie an, was Sie kaufen müssen; die Anforderung geht an die Genehmigenden.",
  number: "Nummer",
  title: "Titel",
  requester: "Angefordert von",
  department: "Abteilung",
  category: "Kategorie",
  budget: "Budget",
  amount: "Betrag",
  state: "Status",
  waitingFor: "Wartet auf",
  neededBy: "Benötigt bis",
  why: "Warum",
  what: "Was",
  quantity: "Menge",
  unit: "Einheit",
  unitPrice: "Einzelpreis",
  kdv: "MwSt.",
  lineTotal: "Summe",
  lines: "Positionen",
  addLine: "Position hinzufügen",
  supplier: "Lieferant",
  suggestedSupplier: "Vorgeschlagener Lieferant",
  noSuggestion: "Kein Vorschlag",
  total: "Gesamt",
  totalNet: "Gesamt ohne MwSt.",
  whoApproves: "Wer genehmigt",
  whoApprovesDetail: "Aus purchasing.yaml, für diesen Betrag, diese Abteilung und Kategorie.",
  saveDraft: "Als Entwurf speichern",
  sendForApproval: "Zur Genehmigung senden",
  sent: "Gesendet. Zuerst wird {name} gefragt.",
  approve: "Genehmigen",
  reject: "Ablehnen",
  sendBack: "Zurücksenden",
  approved: "Genehmigt.",
  approvedNext: "Genehmigt. Als Nächstes entscheidet {next}.",
  rejected: "Abgelehnt: {why}.",
  sentBack: "An {name} zurückgesendet: {why}.",
  whatToChange: "Was geändert werden soll",
  whyRejected: "Warum sie abgelehnt wird",
  sendBackTitle: "{number} an {name} zurücksenden",
  rejectTitle: "{number} ablehnen",
  approveDescription: "Anforderungen, die auf Sie warten, und was Sie entschieden haben.",
  waitingForYou: "Wartet auf Sie",
  decidedByYou: "Von Ihnen entschieden",
  nothingToApprove: "Nichts wartet auf Sie",
  nothingToApproveDetail: "Wenn eine Anforderung Sie nennt, erscheint sie hier.",
  overBudget: "Über dem Budget",
  overBudgetDetail: "{budget} hat noch {left}; diese Anforderung beträgt {amount}. Die Finanzabteilung genehmigt mit.",
  budgetLeft: "{left} von {amount} übrig",
  stepManager: "Die Führungskraft.",
  stepOver: "Über {amount}.",
  stepCategory: "Für {category}.",
  stepFinance: "Finanzen: über dem Restbudget.",
  financeAny: "Finanzen",
  financeAnyDetail: "Jedes Mitglied mit der Rolle Editor, das sie noch nicht genehmigt hat.",
  stepApproved: "Genehmigt",
  stepWaitingNow: "Wartet jetzt",
  stepLater: "Später",
  history: "Verlauf",
  st_draft: "Entwurf",
  st_pending: "Wartet auf Genehmigung",
  st_approved: "Genehmigt",
  st_rejected: "Abgelehnt",
  st_ordered: "Bestellt",
  st_cancelled: "Storniert",
  ordersDescription: "Bestellungen bei Lieferanten, aus genehmigten Anforderungen.",
  readyToOrder: "Genehmigt, noch nicht bestellt",
  createOrder: "Bestellung anlegen",
  askForQuotes: "Angebote einholen",
  order: "Bestellung",
  expected: "Erwartet",
  sentOn: "Gesendet",
  os_draft: "Entwurf",
  os_sent: "Gesendet",
  os_partial: "Teilweise erhalten",
  os_received: "Erhalten",
  os_closed: "Abgeschlossen",
  os_cancelled: "Storniert",
  late: "{n} Tage verspätet",
  acknowledged: "Vom Lieferanten bestätigt",
  notAcknowledged: "Noch nicht bestätigt",
  sendToSupplier: "An den Lieferanten senden",
  sendDialogDetail: "Mail sendet einen Link zum PDF der Bestellung; der Lieferant öffnet und bestätigt sie dort.",
  sendTo: "E-Mail",
  orderSent: "An {email} gesendet. Der Link gilt 90 Tage.",
  downloadPdf: "PDF herunterladen",
  downloaded: "{file} heruntergeladen.",
  receive: "Ware erfassen",
  receiveTitle: "Wareneingang zu {number}",
  receiveDetail: "Zählen Sie, was angekommen ist. Der Rest bleibt auf der Bestellung.",
  received: "Erhalten",
  invoiced: "Berechnet",
  ordered: "Bestellt",
  left: "Offen",
  receivedOn: "Erhalten am",
  serials: "Seriennummern",
  serialsHint: "Eine pro Zeile; Assets übernimmt sie mit der Hardware.",
  receivedNote: "{n} Positionen erhalten. {left} wird noch erwartet.",
  receivedAll: "Alles ist erhalten.",
  deliveries: "Lieferungen",
  noDeliveries: "Noch nichts erhalten.",
  toInventory: "An Inventory",
  toAssets: "An Assets",
  recordInvoice: "Rechnung erfassen",
  recordInvoiceDetail: "Die Rechnung des Lieferanten, Position für Position, wie sie geschrieben ist. Sie wird mit Bestellung und Lieferung abgeglichen.",
  invoiceNumber: "Rechnungsnummer",
  invoiceDate: "Rechnungsdatum",
  match: "Dreifacher Abgleich",
  matchDetail: "Bestellt, erhalten und berechnet, Position für Position.",
  ms_matched: "Abgeglichen",
  ms_held: "Angehalten",
  ms_approved: "Von Finanzen genehmigt",
  ms_rejected: "Abgelehnt",
  ms_paid: "Bezahlt",
  issueQuantity: "{qty} berechnet, {received} erhalten",
  issuePrice: "{price} berechnet, {ordered} bestellt",
  issueNothing: "Noch nichts erhalten",
  matchedNote: "{number} passt zu Bestellung und Lieferung. Sie steht für {due} auf der Zahlungsliste.",
  heldNote: "{number} ist angehalten: {issue}.",
  approveAnyway: "Trotzdem genehmigen",
  closeOrder: "Bestellung abschließen",
  receivingDescription: "Bestellungen mit noch ausstehender Ware, die verspäteten zuerst.",
  nothingExpected: "Nichts wird erwartet",
  nothingExpectedDetail: "Gesendete Bestellungen erscheinen hier, bis alles erhalten ist.",
  quotesDescription: "Anfragen an einige Lieferanten, mit ihren Angeboten nebeneinander.",
  rfq: "Angebotsanfrage",
  quotesIn: "{n} von {of} Angeboten da",
  due: "Frist",
  compare: "Vergleichen",
  delivery: "Lieferung",
  days: "{n} Tage",
  validUntil: "Gültig bis",
  lowest: "Günstigstes",
  fastest: "Schnellstes",
  award: "Bei {name} bestellen",
  awarded: "{name}: Bestellentwurf {number}.",
  addQuote: "Angebot hinzufügen",
  noQuote: "Noch kein Angebot",
  suppliersDescription: "Bei wem Sie kaufen, mit Konditionen, Kontakten und Dokumenten.",
  addSupplier: "Lieferant hinzufügen",
  importCsv: "CSV importieren",
  importTitle: "Lieferanten aus CSV importieren",
  importDetail: "Spalten: name, tax_number, email, phone, iban, payment_terms. Ein Lieferant mit derselben Steuernummer wird aktualisiert.",
  imported: "{added} hinzugefügt, {updated} aktualisiert.",
  exportCsv: "CSV exportieren",
  taxNumber: "Steuernummer",
  terms: "Zahlungsziel",
  termsDays: "{n} Tage",
  onTime: "Pünktlich",
  spend: "Ausgaben dieses Jahr",
  contacts: "Kontakte",
  documents: "Dokumente",
  expires: "Läuft am {date} ab",
  expiresSoon: "Läuft in {n} Tagen ab",
  addDocument: "Dokument hinzufügen",
  prices: "Gezahlte Preise im Zeitverlauf",
  lateDeliveries: "Verspätete Lieferungen",
  sup_active: "Aktiv",
  sup_blocked: "Gesperrt",
  invoicesDescription: "Lieferantenrechnungen, vor der Zahlung mit Bestellung und Wareneingang abgeglichen.",
  noInvoices: "Noch keine Rechnungen",
  paymentsDescription: "Abgeglichene Rechnungen zum Bezahlen. Gezahlt wird über Ihre Bank; dies ist die Liste.",
  readyToPay: "Zahlungsbereit",
  dueBy: "Fällig bis",
  selected: "{n} ausgewählt, {amount}",
  downloadList: "Zahlungsliste herunterladen",
  markPaid: "Als bezahlt markieren",
  markedPaid: "{n} Rechnungen am {date} als bezahlt markiert.",
  iban: "IBAN",
  budgetsDescription: "Das Jahresbudget jeder Abteilung: ausgegeben, durch Bestellungen und genehmigte Anforderungen gebunden, und übrig.",
  spent: "Ausgegeben",
  committed: "Gebunden",
  remaining: "Übrig",
  ofBudget: "Vom Budget",
  reportsDescription: "Ausgaben nach Lieferant, Abteilung und Kategorie, und wie Lieferanten liefern.",
  bySupplier: "Lieferant",
  byDepartment: "Abteilung",
  byCategory: "Kategorie",
  spendBy: "Ausgaben nach {by}",
  deliveriesBySupplier: "Lieferungen nach Lieferant",
  avgDelay: "Mittlere Verspätung",
  exports: "Exporte",
  integrationsTitle: "Verbindungen",
  integrationsDescription: "Was Purchasing aus anderen Produkten liest und ihnen anbietet. Verbindungen stehen in purchasing.yaml.",
  working: "Funktioniert",
  notBuilt: "Noch nicht gebaut",
  hrLink: "Personen, ihre Abteilung und Führungskraft, für die Genehmigung.",
  mailLink: "Bestellungen gehen per E-Mail über das SMTP von Mail hinaus.",
  inventoryLink: "Inventory liest erhaltene Ware über GET /api/v1/received?kind=stock.",
  assetsLink: "Assets liest erhaltene Hardware mit Seriennummern über GET /api/v1/received?kind=asset.",
  invoicesLink: "Invoices kann eingehende e-Fatura mit ihrer ETTN an POST /api/v1/invoices geben.",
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

/** Departments and categories as the file names them, in each language. */
const NAMES: Record<Locale, Record<string, string>> = {
  en: {
    it: "IT",
    sales: "Sales",
    facilities: "Facilities",
    finance: "Finance",
    hardware: "Hardware",
    office: "Office supplies",
    software: "Software",
    network: "Network",
    furniture: "Furniture",
    services: "Services",
    pcs: "pcs",
    box: "box",
    month: "month",
    licence: "licence",
  },
  tr: {
    it: "BT",
    sales: "Satış",
    facilities: "İdari işler",
    finance: "Finans",
    hardware: "Donanım",
    office: "Ofis malzemesi",
    software: "Yazılım",
    network: "Ağ",
    furniture: "Mobilya",
    services: "Hizmetler",
    pcs: "adet",
    box: "kutu",
    month: "ay",
    licence: "lisans",
  },
  de: {
    it: "IT",
    sales: "Vertrieb",
    facilities: "Gebäudemanagement",
    finance: "Finanzen",
    hardware: "Hardware",
    office: "Büromaterial",
    software: "Software",
    network: "Netzwerk",
    furniture: "Möbel",
    services: "Dienstleistungen",
    pcs: "Stk.",
    box: "Karton",
    month: "Monat",
    licence: "Lizenz",
  },
};
const nameOf = (id: string, l: Locale) => NAMES[l]?.[id] ?? NAMES.en[id] ?? id;

/* ------------------------------------------------------------------ data */

// Amounts are kuruş, as the API gives them; quantities are whole units here.
const money = (k: number, locale: string) => `${new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(k / 100)} TL`;
const dayName = (d: string, locale: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const pct = (n: number, locale: string) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(n);

const ME = "Emily Clark";
const TODAY = "2026-11-16";

interface Line {
  id: string;
  what: string;
  qty: number;
  unit: "pcs" | "box" | "month" | "licence";
  price: number;
  kdv: number;
  /** Hardware goes to Assets, stock to Inventory. */
  to?: "assets" | "inventory";
  received?: number;
  invoiced?: number;
}
const net = (lines: Line[]) => lines.reduce((n, l) => n + l.qty * l.price, 0);
const gross = (lines: Line[]) => lines.reduce((n, l) => n + Math.round(l.qty * l.price * (1 + l.kdv / 100)), 0);

type RequestState = "draft" | "pending" | "approved" | "rejected" | "ordered" | "cancelled";
type StepState = "approved" | "pending" | "waiting";
interface Step {
  who: string;
  why: { key: "stepManager" | "stepOver" | "stepCategory" | "stepFinance"; amount?: number; category?: string };
  state: StepState;
}
interface Request {
  id: string;
  number: string;
  title: string;
  requester: string;
  dept: string;
  category: string;
  budget: string;
  state: RequestState;
  neededBy: string;
  why: string;
  supplier?: string;
  lines: Line[];
  steps: Step[];
  order?: string;
  rfq?: string;
}

const BUDGETS = [
  { id: "it-2026", dept: "it", amount: 120_000_000, spent: 64_000_000, committed: 18_000_000 },
  { id: "sales-2026", dept: "sales", amount: 30_000_000, spent: 11_250_000, committed: 1_245_000 },
  { id: "facilities-2026", dept: "facilities", amount: 50_000_000, spent: 31_200_000, committed: 9_600_000 },
  { id: "finance-2026", dept: "finance", amount: 15_000_000, spent: 6_720_000, committed: 0 },
];
const budgetOf = (dept: string) => BUDGETS.find((b) => b.dept === dept)!;
const leftOf = (b: (typeof BUDGETS)[number]) => b.amount - b.spent - b.committed;

const REQUESTS: Request[] = [
  {
    id: "pr42",
    number: "PR-2026-0042",
    title: "Ten laptops for the new engineers",
    requester: "Kerem Öz",
    dept: "it",
    category: "hardware",
    budget: "it-2026",
    state: "pending",
    neededBy: "2026-12-01",
    why: "Five engineers join on 1 December and five in January.",
    supplier: "s1",
    lines: [{ id: "l1", what: "Laptop, 14 in, 32 GB", qty: 10, unit: "pcs", price: 4_500_000, kdv: 20, to: "assets" }],
    steps: [
      { who: "Murat Aksoy", why: { key: "stepManager" }, state: "approved" },
      { who: ME, why: { key: "stepOver", amount: 25_000_000 }, state: "pending" },
      { who: "finance", why: { key: "stepFinance" }, state: "waiting" },
    ],
  },
  {
    id: "pr43",
    number: "PR-2026-0043",
    title: "Standing desks for Sales",
    requester: "Ali Demir",
    dept: "sales",
    category: "furniture",
    budget: "sales-2026",
    state: "pending",
    neededBy: "2026-12-15",
    why: "Six desks for the new room on the second floor.",
    lines: [{ id: "l1", what: "Standing desk, 160 cm", qty: 6, unit: "pcs", price: 1_450_000, kdv: 20, to: "assets" }],
    steps: [
      { who: "Murat Aksoy", why: { key: "stepManager" }, state: "approved" },
      { who: ME, why: { key: "stepOver", amount: 5_000_000 }, state: "pending" },
    ],
  },
  {
    id: "pr44",
    number: "PR-2026-0044",
    title: "Toner for the third floor printers",
    requester: ME,
    dept: "finance",
    category: "office",
    budget: "finance-2026",
    state: "draft",
    neededBy: "2026-11-30",
    why: "Both printers are low.",
    lines: [{ id: "l1", what: "Toner, black", qty: 4, unit: "pcs", price: 320_000, kdv: 20, to: "inventory" }],
    steps: [{ who: "Murat Aksoy", why: { key: "stepManager" }, state: "waiting" }],
  },
  {
    id: "pr41",
    number: "PR-2026-0041",
    title: "Office supplies for November",
    requester: "Ali Demir",
    dept: "sales",
    category: "office",
    budget: "sales-2026",
    state: "ordered",
    neededBy: "2026-11-20",
    why: "Monthly supplies.",
    order: "po31",
    lines: [{ id: "l1", what: "Office supplies, November", qty: 1, unit: "box", price: 935_000, kdv: 20, to: "inventory" }],
    steps: [{ who: ME, why: { key: "stepManager" }, state: "approved" }],
  },
  {
    id: "pr40",
    number: "PR-2026-0040",
    title: "Two switches for the second floor",
    requester: "Merve Çelik",
    dept: "it",
    category: "network",
    budget: "it-2026",
    state: "approved",
    neededBy: "2026-12-10",
    why: "The old ones drop the link under load.",
    rfq: "rfq7",
    lines: [{ id: "l1", what: "Switch, 48 port PoE", qty: 2, unit: "pcs", price: 4_300_000, kdv: 20, to: "assets" }],
    steps: [
      { who: "Kerem Öz", why: { key: "stepManager" }, state: "approved" },
      { who: "Fatma Şen", why: { key: "stepOver", amount: 5_000_000 }, state: "approved" },
    ],
  },
  {
    id: "pr39",
    number: "PR-2026-0039",
    title: "Monitors for the design team",
    requester: "Deniz Kaya",
    dept: "it",
    category: "hardware",
    budget: "it-2026",
    state: "approved",
    neededBy: "2026-12-05",
    why: "Five 27 in monitors, colour checked.",
    supplier: "s1",
    lines: [{ id: "l1", what: "Monitor, 27 in, 4K", qty: 5, unit: "pcs", price: 980_000, kdv: 20, to: "assets" }],
    steps: [
      { who: "Kerem Öz", why: { key: "stepManager" }, state: "approved" },
      { who: ME, why: { key: "stepOver", amount: 5_000_000 }, state: "approved" },
    ],
  },
  {
    id: "pr38",
    number: "PR-2026-0038",
    title: "Accounting software renewal",
    requester: ME,
    dept: "finance",
    category: "software",
    budget: "finance-2026",
    state: "ordered",
    neededBy: "2026-11-01",
    why: "The yearly licence ends on 31 October.",
    order: "po29",
    lines: [{ id: "l1", what: "Accounting suite, yearly", qty: 1, unit: "licence", price: 3_600_000, kdv: 20 }],
    steps: [{ who: "Murat Aksoy", why: { key: "stepManager" }, state: "approved" }],
  },
];

interface Supplier {
  id: string;
  name: string;
  tax: string;
  email: string;
  phone: string;
  iban: string;
  terms: number;
  status: "active" | "blocked";
  categories: string[];
  onTime: number;
  late: number;
  spend: number;
  contacts: Array<{ name: string; role: string; email: string }>;
  documents: Array<{ name: string; expires?: string }>;
}

const SUPPLIERS: Supplier[] = [
  {
    id: "s1",
    name: "Bilişim Teknoloji A.Ş.",
    tax: "1234567890",
    email: "satis@bilisim.example",
    phone: "+90 212 555 01 10",
    iban: "TR33 0006 1005 1978 6457 8413 26",
    terms: 30,
    status: "active",
    categories: ["hardware", "software"],
    onTime: 0.92,
    late: 1,
    spend: 41_800_000,
    contacts: [
      { name: "Murat Yılmaz", role: "Sales", email: "murat@bilisim.example" },
      { name: "Elif Arslan", role: "Accounts", email: "muhasebe@bilisim.example" },
    ],
    documents: [{ name: "Framework agreement 2026", expires: "2026-12-31" }, { name: "Tax certificate (vergi levhası)" }],
  },
  {
    id: "s2",
    name: "Ofis Dünyası Ltd. Şti.",
    tax: "2345678901",
    email: "siparis@ofisdunyasi.example",
    phone: "+90 312 555 22 40",
    iban: "TR42 0001 0000 0000 0000 0000 01",
    terms: 15,
    status: "active",
    categories: ["office"],
    onTime: 1,
    late: 0,
    spend: 6_480_000,
    contacts: [{ name: "Ayşe Koç", role: "Orders", email: "siparis@ofisdunyasi.example" }],
    documents: [{ name: "Tax certificate (vergi levhası)" }],
  },
  {
    id: "s3",
    name: "Delta Ağ Sistemleri A.Ş.",
    tax: "3456789012",
    email: "teklif@deltaag.example",
    phone: "+90 216 555 31 31",
    iban: "TR13 0006 2000 0000 0000 0000 02",
    terms: 45,
    status: "active",
    categories: ["network"],
    onTime: 0.6,
    late: 2,
    spend: 12_900_000,
    contacts: [{ name: "Can Öztürk", role: "Account manager", email: "can@deltaag.example" }],
    documents: [{ name: "Support contract", expires: "2026-12-04" }],
  },
  {
    id: "s4",
    name: "Kuzey Temizlik Hizmetleri",
    tax: "4567890123",
    email: "info@kuzeytemizlik.example",
    phone: "+90 212 555 44 90",
    iban: "TR70 0001 2000 0000 0000 0000 03",
    terms: 30,
    status: "active",
    categories: ["services"],
    onTime: 1,
    late: 0,
    spend: 9_600_000,
    contacts: [{ name: "Hasan Kuzey", role: "Owner", email: "info@kuzeytemizlik.example" }],
    documents: [{ name: "Service agreement", expires: "2027-03-31" }],
  },
  {
    id: "s5",
    name: "Netsa Teknoloji",
    tax: "5678901234",
    email: "satis@netsa.example",
    phone: "+90 232 555 77 00",
    iban: "TR79 0004 6000 0000 0000 0000 04",
    terms: 30,
    status: "blocked",
    categories: ["network"],
    onTime: 0.5,
    late: 3,
    spend: 0,
    contacts: [],
    documents: [],
  },
];
const supplierOf = (id: string) => SUPPLIERS.find((s) => s.id === id)!;

type OrderState = "draft" | "sent" | "partial" | "received" | "closed" | "cancelled";
interface Delivery {
  number: string;
  on: string;
  by: string;
  lines: Array<{ what: string; qty: number; to?: "assets" | "inventory" }>;
}
type InvoiceState = "matched" | "held" | "approved" | "rejected" | "paid";
interface Issue {
  key: "issueQuantity" | "issuePrice" | "issueNothing";
  line?: string;
  qty?: number;
  received?: number;
  price?: number;
  ordered?: number;
}
interface Invoice {
  id: string;
  number: string;
  order: string;
  supplier: string;
  date: string;
  due: string;
  net: number;
  kdv: number;
  state: InvoiceState;
  issues: Issue[];
  lines: Array<{ line: string; qty: number; price: number }>;
}
interface Order {
  id: string;
  number: string;
  request: string;
  supplier: string;
  title: string;
  state: OrderState;
  sent?: string;
  expected: string;
  acknowledged?: boolean;
  lines: Line[];
  deliveries: Delivery[];
  invoices: string[];
}

const ORDERS: Order[] = [
  {
    id: "po31",
    number: "PO-2026-0031",
    request: "PR-2026-0041",
    supplier: "s2",
    title: "Office supplies for November",
    state: "partial",
    sent: "2026-11-10",
    expected: "2026-11-17",
    acknowledged: true,
    lines: [
      { id: "a", what: "Copy paper A4, 5 reams", qty: 40, unit: "box", price: 18_500, kdv: 20, to: "inventory", received: 30, invoiced: 40 },
      { id: "b", what: "Ballpoint pens, blue, 50", qty: 10, unit: "box", price: 9_000, kdv: 20, to: "inventory", received: 10, invoiced: 10 },
      { id: "c", what: "Sticky notes, 12 pads", qty: 15, unit: "box", price: 7_000, kdv: 20, to: "inventory", received: 0, invoiced: 0 },
    ],
    deliveries: [
      {
        number: "GR-2026-0058",
        on: "2026-11-14",
        by: "Ali Demir",
        lines: [
          { what: "Copy paper A4, 5 reams", qty: 30, to: "inventory" },
          { what: "Ballpoint pens, blue, 50", qty: 10, to: "inventory" },
        ],
      },
    ],
    invoices: ["i1"],
  },
  {
    id: "po30",
    number: "PO-2026-0030",
    request: "PR-2026-0036",
    supplier: "s3",
    title: "Firewall licence renewal",
    state: "sent",
    sent: "2026-11-02",
    expected: "2026-11-09",
    acknowledged: true,
    lines: [{ id: "a", what: "Firewall licence, 1 year", qty: 1, unit: "licence", price: 5_800_000, kdv: 20, received: 0, invoiced: 1 }],
    deliveries: [],
    invoices: ["i3"],
  },
  {
    id: "po29",
    number: "PO-2026-0029",
    request: "PR-2026-0038",
    supplier: "s1",
    title: "Accounting software renewal",
    state: "received",
    sent: "2026-10-27",
    expected: "2026-11-01",
    acknowledged: true,
    lines: [{ id: "a", what: "Accounting suite, yearly", qty: 1, unit: "licence", price: 3_600_000, kdv: 20, received: 1, invoiced: 1 }],
    deliveries: [{ number: "GR-2026-0055", on: "2026-10-31", by: ME, lines: [{ what: "Accounting suite, yearly", qty: 1 }] }],
    invoices: ["i2"],
  },
  {
    id: "po28",
    number: "PO-2026-0028",
    request: "PR-2026-0033",
    supplier: "s4",
    title: "Office cleaning, November",
    state: "received",
    sent: "2026-10-25",
    expected: "2026-11-30",
    acknowledged: false,
    lines: [{ id: "a", what: "Office cleaning, monthly", qty: 1, unit: "month", price: 960_000, kdv: 20, received: 1, invoiced: 1 }],
    deliveries: [{ number: "GR-2026-0057", on: "2026-11-13", by: "Fatma Şen", lines: [{ what: "Office cleaning, monthly", qty: 1 }] }],
    invoices: ["i4"],
  },
];

const INVOICES: Invoice[] = [
  {
    id: "i1",
    number: "OD-2026-1182",
    order: "po31",
    supplier: "s2",
    date: "2026-11-14",
    due: "2026-11-29",
    net: 40 * 18_500 + 10 * 9_000,
    kdv: Math.round((40 * 18_500 + 10 * 9_000) * 0.2),
    state: "held",
    issues: [{ key: "issueQuantity", line: "Copy paper A4, 5 reams", qty: 40, received: 30 }],
    lines: [
      { line: "a", qty: 40, price: 18_500 },
      { line: "b", qty: 10, price: 9_000 },
    ],
  },
  {
    id: "i2",
    number: "BT-2026-5531",
    order: "po29",
    supplier: "s1",
    date: "2026-11-05",
    due: "2026-12-05",
    net: 3_600_000,
    kdv: 720_000,
    state: "matched",
    issues: [],
    lines: [{ line: "a", qty: 1, price: 3_600_000 }],
  },
  {
    id: "i3",
    number: "DA-2026-0917",
    order: "po30",
    supplier: "s3",
    date: "2026-11-03",
    due: "2026-12-18",
    net: 5_950_000,
    kdv: 1_190_000,
    state: "held",
    issues: [{ key: "issueNothing" }, { key: "issuePrice", line: "Firewall licence, 1 year", price: 5_950_000, ordered: 5_800_000 }],
    lines: [{ line: "a", qty: 1, price: 5_950_000 }],
  },
  {
    id: "i4",
    number: "KT-2026-0412",
    order: "po28",
    supplier: "s4",
    date: "2026-11-13",
    due: "2026-12-13",
    net: 960_000,
    kdv: 192_000,
    state: "matched",
    issues: [],
    lines: [{ line: "a", qty: 1, price: 960_000 }],
  },
];

const RFQ = {
  id: "rfq7",
  number: "RFQ-2026-0007",
  request: "pr40",
  title: "Two switches for the second floor",
  due: "2026-11-20",
  invited: ["s3", "s1", "s5"],
  quotes: [
    { supplier: "s3", price: 4_150_000, days: 5, valid: "2026-12-15" },
    { supplier: "s1", price: 4_390_000, days: 3, valid: "2026-12-01" },
  ],
};

/* ------------------------------------------------------------- small parts */

type Scenario = "normal" | "empty" | "loading" | "error";

const REQUEST_TONE: Record<RequestState, Tone> = {
  draft: "neutral",
  pending: "warning",
  approved: "success",
  rejected: "danger",
  ordered: "info",
  cancelled: "neutral",
};
const ORDER_TONE: Record<OrderState, Tone> = {
  draft: "neutral",
  sent: "info",
  partial: "warning",
  received: "success",
  closed: "neutral",
  cancelled: "neutral",
};
const INVOICE_TONE: Record<InvoiceState, Tone> = { matched: "success", held: "danger", approved: "warning", rejected: "neutral", paid: "info" };

const daysLate = (o: Order) =>
  ["sent", "partial"].includes(o.state) && o.expected < TODAY ? Math.round((Date.parse(TODAY) - Date.parse(o.expected)) / 86_400_000) : 0;

function Notice({ children }: { children: ReactNode }) {
  const w = useW();
  return (
    <div role="status" aria-label={w.t("done")} className="mb-2.5 rounded-md bg-success-soft px-3 py-2 text-sm text-fg">
      {children}
    </div>
  );
}

function Download({ file, onDone, label }: { file: string; onDone: (file: string) => void; label?: string }) {
  return (
    <Button size="sm" icon={<FileDown />} onClick={() => onDone(file)}>
      {label ?? file}
    </Button>
  );
}

const stepWho = (s: Step, w: W) => (s.who === "finance" ? w.t("financeAny") : s.who);
function stepWhy(s: Step, w: W) {
  const l = w.locale;
  return w.t(s.why.key, { amount: s.why.amount ? money(s.why.amount, l) : "", category: s.why.category ? nameOf(s.why.category, l) : "" });
}

function Steps({ steps, w }: { steps: Step[]; w: W }) {
  return (
    <Panel title={w.t("whoApproves")} description={w.t("whoApprovesDetail")} aria-label={w.t("whoApproves")}>
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {steps.map((s, i) => (
          <li key={i} className="flex items-start justify-between gap-2 text-sm">
            <span className="flex flex-col">
              <span className="font-medium">{`${i + 1}. ${stepWho(s, w)}`}</span>
              <span className="text-xs text-fg-muted">{s.who === "finance" ? `${stepWhy(s, w)} ${w.t("financeAnyDetail")}` : stepWhy(s, w)}</span>
            </span>
            <StatusBadge tone={s.state === "approved" ? "success" : s.state === "pending" ? "warning" : "neutral"}>
              {w.t(s.state === "approved" ? "stepApproved" : s.state === "pending" ? "stepWaitingNow" : "stepLater")}
            </StatusBadge>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function LinesTable({ lines, w, label }: { lines: Line[]; w: W; label?: string }) {
  const l = w.locale;
  const columns: Column<Line>[] = [
    { id: "what", header: w.t("what"), cell: (x) => x.what },
    { id: "qty", header: w.t("quantity"), cell: (x) => `${x.qty} ${nameOf(x.unit, l)}`, align: "right" },
    { id: "price", header: w.t("unitPrice"), cell: (x) => money(x.price, l), align: "right", mono: true },
    { id: "kdv", header: w.t("kdv"), cell: (x) => `%${x.kdv}`, align: "right" },
    { id: "total", header: w.t("lineTotal"), cell: (x) => money(x.qty * x.price, l), align: "right", mono: true },
  ];
  return <DataTable label={label ?? w.t("lines")} columns={columns} rows={lines} getRowId={(x) => x.id} />;
}

/* -------------------------------------------------------------- requests */

function RequestBadge({ state, w }: { state: RequestState; w: W }) {
  return <StatusBadge tone={REQUEST_TONE[state]}>{w.t(`st_${state}` as Key)}</StatusBadge>;
}

function RequestsTable({ rows, label, onOpen, w }: { rows: Request[]; label: string; onOpen: (id: string) => void; w: W }) {
  const l = w.locale;
  const columns: Column<Request>[] = [
    {
      id: "title",
      header: w.t("title"),
      cell: (r) => (
        <span className="flex flex-col">
          <button type="button" className="text-left font-medium text-accent hover:underline" onClick={() => onOpen(r.id)}>
            {r.title}
          </button>
          <span className="font-mono text-2xs text-fg-muted">{r.number}</span>
        </span>
      ),
    },
    { id: "requester", header: w.t("requester"), cell: (r) => r.requester },
    { id: "dept", header: w.t("department"), cell: (r) => nameOf(r.dept, l) },
    { id: "amount", header: w.t("amount"), cell: (r) => money(net(r.lines), l), align: "right", mono: true },
    {
      id: "state",
      header: w.t("state"),
      cell: (r) => (
        <span className="inline-flex flex-wrap gap-1">
          <RequestBadge state={r.state} w={w} />
          {r.state === "pending" && net(r.lines) > leftOf(budgetOf(r.dept)) && <StatusBadge tone="danger">{w.t("overBudget")}</StatusBadge>}
        </span>
      ),
    },
    {
      id: "waiting",
      header: w.t("waitingFor"),
      cell: (r) => {
        const s = r.steps.find((x) => x.state === "pending");
        return r.state === "pending" && s ? stepWho(s, w) : "";
      },
    },
  ];
  return <DataTable label={label} columns={columns} rows={rows} getRowId={(r) => r.id} />;
}

function NewRequestDialog({ open, onOpenChange, onCreate, w }: { open: boolean; onOpenChange: (o: boolean) => void; onCreate: (r: Request) => void; w: W }) {
  const l = w.locale;
  const [title, setTitle] = useState("");
  const [dept, setDept] = useState("it");
  const [category, setCategory] = useState("hardware");
  const [what, setWhat] = useState("Docking station");
  const [qty, setQty] = useState("12");
  const [price, setPrice] = useState("6500");
  const amount = (Number(qty) || 0) * Math.round((Number(price.replace(",", ".")) || 0) * 100);
  const b = budgetOf(dept);
  const steps: Step[] = [
    { who: "Kerem Öz", why: { key: "stepManager" }, state: "waiting" },
    ...(amount > 5_000_000 ? [{ who: ME, why: { key: "stepOver" as const, amount: 5_000_000 }, state: "waiting" as const }] : []),
    ...(amount > leftOf(b) ? [{ who: "finance", why: { key: "stepFinance" as const }, state: "waiting" as const }] : []),
  ];
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={w.t("newRequest")}
      description={w.t("newRequestDetail")}
      onSubmit={(e) => {
        e.preventDefault();
        onCreate({
          id: "pr45",
          number: "PR-2026-0045",
          title: title || what,
          requester: ME,
          dept,
          category,
          budget: b.id,
          state: "pending",
          neededBy: "2026-12-01",
          why: "",
          lines: [{ id: "l1", what, qty: Number(qty) || 0, unit: "pcs", price: Math.round((Number(price.replace(",", ".")) || 0) * 100), kdv: 20 }],
          steps: steps.map((s, i) => ({ ...s, state: i === 0 ? "pending" : "waiting" })),
        });
      }}
      footer={
        <>
          <Button type="button" onClick={() => onOpenChange(false)}>
            {w.t("cancel")}
          </Button>
          <Button type="submit" variant="primary" icon={<Send />}>
            {w.t("sendForApproval")}
          </Button>
        </>
      }
    >
      <div className="grid gap-2.5 sm:grid-cols-2">
        <TextField label={w.t("title")} value={title} onChange={(e) => setTitle(e.target.value)} className="sm:col-span-2" />
        <SelectField
          label={w.t("department")}
          value={dept}
          onChange={(e) => setDept(e.target.value)}
          options={BUDGETS.map((x) => ({ value: x.dept, label: nameOf(x.dept, l) }))}
        />
        <SelectField
          label={w.t("category")}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={["hardware", "software", "network", "office", "furniture", "services"].map((c) => ({ value: c, label: nameOf(c, l) }))}
        />
        <TextField label={w.t("what")} value={what} onChange={(e) => setWhat(e.target.value)} className="sm:col-span-2" />
        <TextField label={w.t("quantity")} value={qty} onChange={(e) => setQty(e.target.value)} inputMode="decimal" />
        <TextField label={w.t("unitPrice")} value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" adornment="TL" />
      </div>
      <p className="mt-2.5 text-sm" aria-label={w.t("totalNet")}>
        {`${w.t("totalNet")}: ${money(amount, l)} · ${w.t("budgetLeft", { left: money(leftOf(b), l), amount: money(b.amount, l) })}`}
      </p>
      {amount > leftOf(b) && (
        <Callout tone="warning" title={w.t("overBudget")} className="mt-2.5">
          {w.t("overBudgetDetail", { budget: nameOf(b.dept, l), left: money(leftOf(b), l), amount: money(amount, l) })}
        </Callout>
      )}
      <div className="mt-2.5">
        <Steps steps={steps} w={w} />
      </div>
    </Dialog>
  );
}

function DecideDialog({
  r,
  kind,
  onClose,
  onDone,
  w,
}: {
  r: Request;
  kind: "reject" | "return" | null;
  onClose: () => void;
  onDone: (why: string) => void;
  w: W;
}) {
  const [why, setWhy] = useState("");
  return (
    <Dialog
      open={kind !== null}
      onOpenChange={(o) => !o && onClose()}
      title={kind === "reject" ? w.t("rejectTitle", { number: r.number }) : w.t("sendBackTitle", { number: r.number, name: r.requester })}
      onSubmit={(e) => {
        e.preventDefault();
        onDone(why);
      }}
      footer={
        <>
          <Button type="button" onClick={onClose}>
            {w.t("cancel")}
          </Button>
          <Button type="submit" variant={kind === "reject" ? "danger" : "primary"}>
            {kind === "reject" ? w.t("reject") : w.t("sendBack")}
          </Button>
        </>
      }
    >
      <TextField label={kind === "reject" ? w.t("whyRejected") : w.t("whatToChange")} value={why} onChange={(e) => setWhy(e.target.value)} />
    </Dialog>
  );
}

function RequestView({ r, onBack, onChange, mode }: { r: Request; onBack: () => void; onChange: (r: Request) => void; mode: "owner" | "approver" }) {
  const w = useW();
  const l = w.locale;
  const [note, setNote] = useState<string | null>(null);
  const [deciding, setDeciding] = useState<"reject" | "return" | null>(null);
  const b = budgetOf(r.dept);
  const amount = net(r.lines);
  const mine = r.steps.find((s) => s.state === "pending" && s.who === ME);
  return (
    <>
      <PageHeader
        title={r.title}
        meta={<RequestBadge state={r.state} w={w} />}
        description={`${r.number} · ${r.requester} · ${nameOf(r.dept, l)} · ${nameOf(r.category, l)}`}
        actions={
          <>
            <Button icon={<ArrowLeft />} onClick={onBack}>
              {w.t("back")}
            </Button>
            {mode === "owner" && r.state === "draft" && (
              <Button
                variant="primary"
                icon={<Send />}
                onClick={() => {
                  onChange({ ...r, state: "pending", steps: r.steps.map((s, i) => ({ ...s, state: i === 0 ? "pending" : "waiting" })) });
                  setNote(w.t("sent", { name: stepWho(r.steps[0]!, w) }));
                }}
              >
                {w.t("sendForApproval")}
              </Button>
            )}
            {mode === "approver" && mine && r.state === "pending" && (
              <>
                <Button icon={<Undo2 />} onClick={() => setDeciding("return")}>
                  {w.t("sendBack")}
                </Button>
                <Button icon={<X />} onClick={() => setDeciding("reject")}>
                  {w.t("reject")}
                </Button>
                <Button
                  variant="primary"
                  icon={<CheckCheck />}
                  onClick={() => {
                    const i = r.steps.indexOf(mine);
                    const steps = r.steps.map((s, j): Step => (j === i ? { ...s, state: "approved" } : j === i + 1 ? { ...s, state: "pending" } : s));
                    const next = steps[i + 1];
                    onChange({ ...r, steps, state: next ? "pending" : "approved" });
                    setNote(next ? w.t("approvedNext", { next: stepWho(next, w) }) : w.t("approved"));
                  }}
                >
                  {w.t("approve")}
                </Button>
              </>
            )}
          </>
        }
      />
      {note && <Notice>{note}</Notice>}
      {r.state === "pending" && amount > leftOf(b) && (
        <Callout tone="warning" title={w.t("overBudget")} className="mb-2.5">
          {w.t("overBudgetDetail", { budget: nameOf(b.dept, l), left: money(leftOf(b), l), amount: money(amount, l) })}
        </Callout>
      )}
      <div className="grid gap-2.5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-2.5">
          <Panel title={w.t("lines")} flush>
            <LinesTable lines={r.lines} w={w} />
          </Panel>
          <Panel title={w.t("why")}>
            <dl className="m-0 grid grid-cols-[140px_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
              <dt className="text-fg-muted">{w.t("why")}</dt>
              <dd className="m-0">{r.why}</dd>
              <dt className="text-fg-muted">{w.t("neededBy")}</dt>
              <dd className="m-0">{dayName(r.neededBy, l)}</dd>
              <dt className="text-fg-muted">{w.t("budget")}</dt>
              <dd className="m-0">{`${nameOf(b.dept, l)} 2026 · ${w.t("budgetLeft", { left: money(leftOf(b), l), amount: money(b.amount, l) })}`}</dd>
              <dt className="text-fg-muted">{w.t("suggestedSupplier")}</dt>
              <dd className="m-0">{r.supplier ? supplierOf(r.supplier).name : w.t("noSuggestion")}</dd>
              <dt className="text-fg-muted">{w.t("total")}</dt>
              <dd className="m-0 font-mono">{`${money(amount, l)} + ${w.t("kdv")} = ${money(gross(r.lines), l)}`}</dd>
            </dl>
          </Panel>
        </div>
        <Steps steps={r.steps} w={w} />
      </div>
      <DecideDialog
        r={r}
        kind={deciding}
        w={w}
        onClose={() => setDeciding(null)}
        onDone={(why) => {
          if (deciding === "reject") {
            onChange({ ...r, state: "rejected" });
            setNote(w.t("rejected", { why }));
          } else {
            onChange({ ...r, state: "draft", steps: r.steps.map((s) => ({ ...s, state: "waiting" })) });
            setNote(w.t("sentBack", { name: r.requester, why }));
          }
          setDeciding(null);
        }}
      />
    </>
  );
}

function MyRequestsPage({
  requests,
  onOpen,
  onCreate,
  scenario,
}: {
  requests: Request[];
  onOpen: (id: string) => void;
  onCreate: (r: Request) => void;
  scenario: Scenario;
}) {
  const w = useW();
  const [creating, setCreating] = useState(false);
  const mine = requests.filter((r) => r.requester === ME);
  const button = (
    <Button variant="primary" icon={<Plus />} onClick={() => setCreating(true)}>
      {w.t("newRequest")}
    </Button>
  );
  return (
    <>
      <PageHeader title={w.t("myRequests")} description={w.t("requestsDescription")} actions={button} />
      {scenario === "error" ? (
        <Callout tone="danger" title={w.t("loadFailed")} />
      ) : scenario === "empty" ? (
        <EmptyState icon={<ClipboardList />} title={w.t("noRequests")} action={button}>
          {w.t("noRequestsDetail")}
        </EmptyState>
      ) : scenario === "loading" ? (
        <DataTable label={w.t("myRequests")} columns={[{ id: "t", header: w.t("title"), cell: () => "" }]} rows={[]} getRowId={() => ""} loading />
      ) : (
        <RequestsTable rows={mine} label={w.t("myRequests")} onOpen={onOpen} w={w} />
      )}
      {creating && (
        <NewRequestDialog
          open={creating}
          onOpenChange={setCreating}
          w={w}
          onCreate={(r) => {
            setCreating(false);
            onCreate(r);
          }}
        />
      )}
    </>
  );
}

function ApprovePage({ requests, onOpen }: { requests: Request[]; onOpen: (id: string) => void }) {
  const w = useW();
  const waiting = requests.filter((r) => r.state === "pending" && r.steps.some((s) => s.state === "pending" && s.who === ME));
  const decided = requests.filter((r) => r.requester !== ME && r.steps.some((s) => s.state === "approved" && s.who === ME));
  return (
    <>
      <PageHeader title={w.t("toApprove")} description={w.t("approveDescription")} />
      <div className="flex flex-col gap-2.5">
        {waiting.length ? (
          <RequestsTable rows={waiting} label={w.t("waitingForYou")} onOpen={onOpen} w={w} />
        ) : (
          <EmptyState icon={<Inbox />} title={w.t("nothingToApprove")}>
            {w.t("nothingToApproveDetail")}
          </EmptyState>
        )}
        <Panel title={w.t("decidedByYou")} flush>
          <RequestsTable rows={decided} label={w.t("decidedByYou")} onOpen={onOpen} w={w} />
        </Panel>
      </div>
    </>
  );
}

/* ----------------------------------------------------------------- orders */

function OrderBadge({ o, w }: { o: Order; w: W }) {
  const late = daysLate(o);
  return (
    <span className="inline-flex flex-wrap gap-1">
      <StatusBadge tone={ORDER_TONE[o.state]}>{w.t(`os_${o.state}` as Key)}</StatusBadge>
      {late > 0 && <StatusBadge tone="danger">{w.t("late", { n: late })}</StatusBadge>}
    </span>
  );
}

function OrdersTable({ rows, label, onOpen, w }: { rows: Order[]; label: string; onOpen: (id: string) => void; w: W }) {
  const l = w.locale;
  const columns: Column<Order>[] = [
    {
      id: "number",
      header: w.t("order"),
      cell: (o) => (
        <span className="flex flex-col">
          <button type="button" className="text-left font-medium text-accent hover:underline" onClick={() => onOpen(o.id)}>
            {o.number}
          </button>
          <span className="text-2xs text-fg-muted">{o.title}</span>
        </span>
      ),
    },
    { id: "supplier", header: w.t("supplier"), cell: (o) => supplierOf(o.supplier).name },
    { id: "amount", header: w.t("amount"), cell: (o) => money(net(o.lines), l), align: "right", mono: true },
    { id: "expected", header: w.t("expected"), cell: (o) => dayName(o.expected, l) },
    { id: "state", header: w.t("state"), cell: (o) => <OrderBadge o={o} w={w} /> },
  ];
  return <DataTable label={label} columns={columns} rows={rows} getRowId={(o) => o.id} />;
}

function OrdersPage({
  orders,
  requests,
  onOpen,
  onCreate,
  onQuotes,
  scenario,
}: {
  orders: Order[];
  requests: Request[];
  onOpen: (id: string) => void;
  onCreate: (r: Request) => void;
  onQuotes: () => void;
  scenario: Scenario;
}) {
  const w = useW();
  const l = w.locale;
  const ready = requests.filter((r) => r.state === "approved");
  return (
    <>
      <PageHeader title={w.t("orders")} description={w.t("ordersDescription")} />
      {scenario === "error" ? (
        <Callout tone="danger" title={w.t("loadFailed")} />
      ) : (
        <div className="flex flex-col gap-2.5">
          {ready.length > 0 && (
            <Panel title={w.t("readyToOrder")} aria-label={w.t("readyToOrder")}>
              <ul className="m-0 flex list-none flex-col gap-2 p-0" aria-label={w.t("readyToOrder")}>
                {ready.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="flex flex-col">
                      <span className="font-medium">{r.title}</span>
                      <span className="text-xs text-fg-muted">{`${r.number} · ${r.requester} · ${money(net(r.lines), l)}`}</span>
                    </span>
                    {r.rfq ? (
                      <Button size="sm" icon={<Scale />} onClick={onQuotes}>
                        {w.t("compare")}
                      </Button>
                    ) : (
                      <Button size="sm" variant="primary" icon={<ShoppingCart />} onClick={() => onCreate(r)}>
                        {w.t("createOrder")}
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          {scenario === "loading" ? (
            <DataTable label={w.t("orders")} columns={[{ id: "n", header: w.t("order"), cell: () => "" }]} rows={[]} getRowId={() => ""} loading />
          ) : (
            <OrdersTable rows={orders} label={w.t("orders")} onOpen={onOpen} w={w} />
          )}
        </div>
      )}
    </>
  );
}

function ReceiveDialog({
  o,
  open,
  onOpenChange,
  onReceive,
  w,
}: {
  o: Order;
  open: boolean;
  onOpenChange: (x: boolean) => void;
  onReceive: (qty: Record<string, number>) => void;
  w: W;
}) {
  const l = w.locale;
  const [qty, setQty] = useState<Record<string, string>>(Object.fromEntries(o.lines.map((x) => [x.id, String(x.qty - (x.received ?? 0))])));
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={w.t("receiveTitle", { number: o.number })}
      description={w.t("receiveDetail")}
      onSubmit={(e) => {
        e.preventDefault();
        onReceive(Object.fromEntries(Object.entries(qty).map(([k, v]) => [k, Number(v) || 0])));
      }}
      footer={
        <>
          <Button type="button" onClick={() => onOpenChange(false)}>
            {w.t("cancel")}
          </Button>
          <Button type="submit" variant="primary" icon={<PackageCheck />}>
            {w.t("receive")}
          </Button>
        </>
      }
    >
      <TextField label={w.t("receivedOn")} defaultValue={TODAY} type="date" />
      <ul className="mt-2.5 flex list-none flex-col gap-2 p-0">
        {o.lines
          .filter((x) => x.qty > (x.received ?? 0))
          .map((x) => (
            <li key={x.id} className="grid grid-cols-[minmax(0,1fr)_120px] items-end gap-2">
              <span className="text-sm">
                {x.what}
                <span className="block text-xs text-fg-muted">{`${w.t("left")}: ${x.qty - (x.received ?? 0)} ${nameOf(x.unit, l)}`}</span>
              </span>
              <TextField
                label={`${w.t("received")}: ${x.what}`}
                value={qty[x.id] ?? ""}
                onChange={(e) => setQty({ ...qty, [x.id]: e.target.value })}
                inputMode="decimal"
              />
            </li>
          ))}
      </ul>
      {o.lines.some((x) => x.to === "assets") && <TextField label={w.t("serials")} hint={w.t("serialsHint")} className="mt-2.5" />}
    </Dialog>
  );
}

function InvoiceDialog({
  o,
  open,
  onOpenChange,
  onRecord,
  w,
}: {
  o: Order;
  open: boolean;
  onOpenChange: (x: boolean) => void;
  onRecord: (inv: Invoice) => void;
  w: W;
}) {
  const l = w.locale;
  const [number, setNumber] = useState("");
  const [price, setPrice] = useState<Record<string, string>>(Object.fromEntries(o.lines.map((x) => [x.id, String(x.price / 100)])));
  const open_ = o.lines.filter((x) => (x.received ?? 0) > (x.invoiced ?? 0));
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={w.t("recordInvoice")}
      description={w.t("recordInvoiceDetail")}
      onSubmit={(e) => {
        e.preventDefault();
        const lines = open_.map((x) => ({ line: x.id, qty: (x.received ?? 0) - (x.invoiced ?? 0), price: Math.round(Number(price[x.id] ?? 0) * 100) }));
        const issues: Issue[] = lines.flatMap((x) => {
          const ol = o.lines.find((y) => y.id === x.line)!;
          return x.price !== ol.price ? [{ key: "issuePrice" as const, line: ol.what, price: x.price, ordered: ol.price }] : [];
        });
        const n = lines.reduce((s, x) => s + x.qty * x.price, 0);
        onRecord({
          id: "i9",
          number: number || "KT-2026-0418",
          order: o.id,
          supplier: o.supplier,
          date: TODAY,
          due: "2026-12-16",
          net: n,
          kdv: Math.round(n * 0.2),
          state: issues.length ? "held" : "matched",
          issues,
          lines,
        });
      }}
      footer={
        <>
          <Button type="button" onClick={() => onOpenChange(false)}>
            {w.t("cancel")}
          </Button>
          <Button type="submit" variant="primary" icon={<Receipt />}>
            {w.t("recordInvoice")}
          </Button>
        </>
      }
    >
      <div className="grid gap-2.5 sm:grid-cols-2">
        <TextField label={w.t("invoiceNumber")} value={number} onChange={(e) => setNumber(e.target.value)} />
        <TextField label={w.t("invoiceDate")} type="date" defaultValue={TODAY} />
      </div>
      <ul className="mt-2.5 flex list-none flex-col gap-2 p-0">
        {open_.map((x) => (
          <li key={x.id} className="grid grid-cols-[minmax(0,1fr)_140px] items-end gap-2">
            <span className="text-sm">
              {x.what}
              <span className="block text-xs text-fg-muted">{`${(x.received ?? 0) - (x.invoiced ?? 0)} ${nameOf(x.unit, l)} · ${money(x.price, l)}`}</span>
            </span>
            <TextField
              label={`${w.t("unitPrice")}: ${x.what}`}
              value={price[x.id] ?? ""}
              onChange={(e) => setPrice({ ...price, [x.id]: e.target.value })}
              adornment="TL"
            />
          </li>
        ))}
      </ul>
    </Dialog>
  );
}

function issueText(i: Issue, w: W) {
  const l = w.locale;
  const text = w.t(i.key, {
    qty: i.qty ?? "",
    received: i.received ?? "",
    price: i.price ? money(i.price, l) : "",
    ordered: i.ordered ? money(i.ordered, l) : "",
  });
  return i.line ? `${i.line}: ${text}` : text;
}

function MatchPanel({ o, inv, w, onApprove }: { o: Order; inv: Invoice; w: W; onApprove?: () => void }) {
  const l = w.locale;
  type Row = { id: string; what: string; ordered: number; received: number; invoiced: number; price: number; orderPrice: number; ok: boolean };
  const rows: Row[] = o.lines.map((x) => {
    const il = inv.lines.find((y) => y.line === x.id);
    const invoiced = il?.qty ?? 0;
    const price = il?.price ?? x.price;
    return {
      id: x.id,
      what: x.what,
      ordered: x.qty,
      received: x.received ?? 0,
      invoiced,
      price,
      orderPrice: x.price,
      ok: invoiced <= (x.received ?? 0) && price === x.price,
    };
  });
  const columns: Column<Row>[] = [
    { id: "what", header: w.t("what"), cell: (r) => r.what },
    { id: "ordered", header: w.t("ordered"), cell: (r) => r.ordered, align: "right" },
    { id: "received", header: w.t("received"), cell: (r) => r.received, align: "right" },
    { id: "invoiced", header: w.t("invoiced"), cell: (r) => r.invoiced, align: "right" },
    { id: "price", header: w.t("unitPrice"), cell: (r) => money(r.price, l), align: "right", mono: true },
    {
      id: "ok",
      header: w.t("state"),
      cell: (r) => (r.invoiced ? <StatusBadge tone={r.ok ? "success" : "danger"}>{w.t(r.ok ? "ms_matched" : "ms_held")}</StatusBadge> : ""),
    },
  ];
  return (
    <Panel
      title={`${w.t("match")}: ${inv.number}`}
      description={w.t("matchDetail")}
      aria-label={`${w.t("match")}: ${inv.number}`}
      actions={
        <span className="inline-flex gap-1">
          <StatusBadge tone={INVOICE_TONE[inv.state]}>{w.t(`ms_${inv.state}` as Key)}</StatusBadge>
          {inv.state === "held" && onApprove && (
            <Button size="xs" onClick={onApprove}>
              {w.t("approveAnyway")}
            </Button>
          )}
        </span>
      }
      flush
    >
      <DataTable label={`${w.t("match")}: ${inv.number}`} columns={columns} rows={rows} getRowId={(r) => r.id} />
      {inv.issues.length > 0 && (
        <ul className="m-0 list-none px-3 py-2 text-sm text-danger-text">
          {inv.issues.map((i, k) => (
            <li key={k}>{issueText(i, w)}</li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function OrderView({
  o,
  invoices,
  onBack,
  onChange,
  onInvoice,
}: {
  o: Order;
  invoices: Invoice[];
  onBack: () => void;
  onChange: (o: Order) => void;
  onInvoice: (i: Invoice) => void;
}) {
  const w = useW();
  const l = w.locale;
  const s = supplierOf(o.supplier);
  const [note, setNote] = useState<string | null>(null);
  const [dialog, setDialog] = useState<"send" | "receive" | "invoice" | null>(null);
  const [email, setEmail] = useState(s.email);
  const [tab, setTab] = useState<"lines" | "deliveries" | "invoices">("lines");
  const own = invoices.filter((i) => i.order === o.id);
  const columns: Column<Line>[] = [
    { id: "what", header: w.t("what"), cell: (x) => x.what },
    { id: "ordered", header: w.t("ordered"), cell: (x) => `${x.qty} ${nameOf(x.unit, l)}`, align: "right" },
    { id: "received", header: w.t("received"), cell: (x) => x.received ?? 0, align: "right" },
    { id: "invoiced", header: w.t("invoiced"), cell: (x) => x.invoiced ?? 0, align: "right" },
    { id: "price", header: w.t("unitPrice"), cell: (x) => money(x.price, l), align: "right", mono: true },
    { id: "total", header: w.t("lineTotal"), cell: (x) => money(x.qty * x.price, l), align: "right", mono: true },
    {
      id: "to",
      header: "",
      cell: (x) => (x.to ? <StatusBadge tone="neutral">{w.t(x.to === "assets" ? "toAssets" : "toInventory")}</StatusBadge> : ""),
    },
  ];
  return (
    <>
      <PageHeader
        title={o.number}
        meta={<OrderBadge o={o} w={w} />}
        description={`${o.title} · ${s.name} · ${o.request}`}
        actions={
          <>
            <Button icon={<ArrowLeft />} onClick={onBack}>
              {w.t("back")}
            </Button>
            <Download file={`${o.number}.pdf`} label={w.t("downloadPdf")} onDone={(f) => setNote(w.t("downloaded", { file: f }))} />
            {o.state === "draft" && (
              <Button variant="primary" icon={<Send />} onClick={() => setDialog("send")}>
                {w.t("sendToSupplier")}
              </Button>
            )}
            {(o.state === "sent" || o.state === "partial") && (
              <Button variant="primary" icon={<PackageCheck />} onClick={() => setDialog("receive")}>
                {w.t("receive")}
              </Button>
            )}
            {o.state !== "draft" && o.lines.some((x) => (x.received ?? 0) > (x.invoiced ?? 0)) && (
              <Button icon={<Receipt />} onClick={() => setDialog("invoice")}>
                {w.t("recordInvoice")}
              </Button>
            )}
          </>
        }
      />
      {note && <Notice>{note}</Notice>}
      <KpiGrid className="mb-2.5">
        <KpiCard label={w.t("total")} value={money(gross(o.lines), l)} footer={`${w.t("totalNet")}: ${money(net(o.lines), l)}`} />
        <KpiCard
          label={w.t("expected")}
          value={dayName(o.expected, l)}
          tone={daysLate(o) ? "danger" : undefined}
          footer={daysLate(o) ? w.t("late", { n: daysLate(o) }) : undefined}
        />
        <KpiCard
          label={w.t("sentOn")}
          value={o.sent ? dayName(o.sent, l) : "–"}
          footer={o.sent ? w.t(o.acknowledged ? "acknowledged" : "notAcknowledged") : undefined}
        />
        <KpiCard label={w.t("terms")} value={w.t("termsDays", { n: s.terms })} />
      </KpiGrid>
      <Tabs
        label={o.number}
        value={tab}
        onChange={setTab}
        items={[
          { value: "lines", label: w.t("lines") },
          { value: "deliveries", label: w.t("deliveries"), count: o.deliveries.length },
          { value: "invoices", label: w.t("invoices"), count: own.length },
        ]}
        className="mb-2.5"
      />
      {tab === "lines" && <DataTable label={w.t("lines")} columns={columns} rows={o.lines} getRowId={(x) => x.id} />}
      {tab === "deliveries" &&
        (o.deliveries.length ? (
          <div className="flex flex-col gap-2.5">
            {o.deliveries.map((d) => (
              <Panel key={d.number} title={d.number} description={`${dayName(d.on, l)} · ${d.by}`}>
                <ul className="m-0 list-none p-0 text-sm">
                  {d.lines.map((x) => (
                    <li key={x.what} className="flex justify-between gap-2">
                      <span>{x.what}</span>
                      <span className="inline-flex items-center gap-1.5">
                        {x.to && <StatusBadge tone="neutral">{w.t(x.to === "assets" ? "toAssets" : "toInventory")}</StatusBadge>}
                        <span className="font-mono">{x.qty}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </Panel>
            ))}
          </div>
        ) : (
          <EmptyState icon={<PackageCheck />} title={w.t("noDeliveries")} />
        ))}
      {tab === "invoices" &&
        (own.length ? (
          <div className="flex flex-col gap-2.5">
            {own.map((i) => (
              <MatchPanel key={i.id} o={o} inv={i} w={w} onApprove={() => onInvoice({ ...i, state: "approved" })} />
            ))}
          </div>
        ) : (
          <EmptyState icon={<Receipt />} title={w.t("noInvoices")} />
        ))}
      <Dialog
        open={dialog === "send"}
        onOpenChange={(x) => setDialog(x ? "send" : null)}
        title={w.t("sendToSupplier")}
        description={w.t("sendDialogDetail")}
        onSubmit={(e) => {
          e.preventDefault();
          onChange({ ...o, state: "sent", sent: TODAY });
          setNote(w.t("orderSent", { email }));
          setDialog(null);
        }}
        footer={
          <>
            <Button type="button" onClick={() => setDialog(null)}>
              {w.t("cancel")}
            </Button>
            <Button type="submit" variant="primary" icon={<Send />}>
              {w.t("sendToSupplier")}
            </Button>
          </>
        }
      >
        <TextField label={w.t("sendTo")} value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
      </Dialog>
      {dialog === "receive" && (
        <ReceiveDialog
          o={o}
          open
          w={w}
          onOpenChange={(x) => setDialog(x ? "receive" : null)}
          onReceive={(qty) => {
            const lines = o.lines.map((x) => ({ ...x, received: Math.min(x.qty, (x.received ?? 0) + (qty[x.id] ?? 0)) }));
            const left = lines.filter((x) => (x.received ?? 0) < x.qty);
            const got = Object.values(qty).filter((n) => n > 0).length;
            onChange({
              ...o,
              lines,
              state: left.length ? "partial" : "received",
              deliveries: [
                ...o.deliveries,
                {
                  number: "GR-2026-0059",
                  on: TODAY,
                  by: ME,
                  lines: o.lines.filter((x) => (qty[x.id] ?? 0) > 0).map((x) => ({ what: x.what, qty: qty[x.id]!, to: x.to })),
                },
              ],
            });
            setNote(left.length ? w.t("receivedNote", { n: got, left: left.map((x) => x.what).join(", ") }) : w.t("receivedAll"));
            setTab("deliveries");
            setDialog(null);
          }}
        />
      )}
      {dialog === "invoice" && (
        <InvoiceDialog
          o={o}
          open
          w={w}
          onOpenChange={(x) => setDialog(x ? "invoice" : null)}
          onRecord={(inv) => {
            onInvoice(inv);
            onChange({ ...o, lines: o.lines.map((x) => ({ ...x, invoiced: (x.invoiced ?? 0) + (inv.lines.find((y) => y.line === x.id)?.qty ?? 0) })) });
            setNote(
              inv.state === "matched"
                ? w.t("matchedNote", { number: inv.number, due: dayName(inv.due, l) })
                : w.t("heldNote", { number: inv.number, issue: inv.issues.map((i) => issueText(i, w)).join("; ") }),
            );
            setTab("invoices");
            setDialog(null);
          }}
        />
      )}
    </>
  );
}

function ReceivingPage({ orders, onOpen, scenario }: { orders: Order[]; onOpen: (id: string) => void; scenario: Scenario }) {
  const w = useW();
  const open = orders.filter((o) => o.state === "sent" || o.state === "partial").sort((a, b) => daysLate(b) - daysLate(a));
  return (
    <>
      <PageHeader title={w.t("receiving")} description={w.t("receivingDescription")} />
      {scenario === "empty" || !open.length ? (
        <EmptyState icon={<PackageCheck />} title={w.t("nothingExpected")}>
          {w.t("nothingExpectedDetail")}
        </EmptyState>
      ) : (
        <OrdersTable rows={open} label={w.t("receiving")} onOpen={onOpen} w={w} />
      )}
    </>
  );
}

/* ----------------------------------------------------------------- quotes */

function QuotesPage({ onAward }: { onAward: (supplier: string) => void }) {
  const w = useW();
  const l = w.locale;
  const r = REQUESTS.find((x) => x.id === RFQ.request)!;
  const qty = r.lines[0]!.qty;
  const low = Math.min(...RFQ.quotes.map((q) => q.price));
  const fast = Math.min(...RFQ.quotes.map((q) => q.days));
  type Row = { supplier: string; quote?: (typeof RFQ.quotes)[number] };
  const rows: Row[] = RFQ.invited.map((s) => ({ supplier: s, quote: RFQ.quotes.find((q) => q.supplier === s) }));
  const columns: Column<Row>[] = [
    {
      id: "supplier",
      header: w.t("supplier"),
      cell: (x) => (
        <span className="inline-flex flex-wrap items-center gap-1">
          {supplierOf(x.supplier).name}
          {supplierOf(x.supplier).status === "blocked" && <StatusBadge tone="danger">{w.t("sup_blocked")}</StatusBadge>}
        </span>
      ),
    },
    {
      id: "price",
      header: w.t("unitPrice"),
      cell: (x) =>
        x.quote ? (
          <span className="inline-flex items-center gap-1">
            {money(x.quote.price, l)}
            {x.quote.price === low && <StatusBadge tone="success">{w.t("lowest")}</StatusBadge>}
          </span>
        ) : (
          <span className="text-fg-muted">{w.t("noQuote")}</span>
        ),
      align: "right",
    },
    { id: "total", header: w.t("total"), cell: (x) => (x.quote ? money(x.quote.price * qty, l) : ""), align: "right", mono: true },
    {
      id: "days",
      header: w.t("delivery"),
      cell: (x) =>
        x.quote ? (
          <span className="inline-flex items-center gap-1">
            {w.t("days", { n: x.quote.days })}
            {x.quote.days === fast && <StatusBadge tone="info">{w.t("fastest")}</StatusBadge>}
          </span>
        ) : (
          ""
        ),
    },
    { id: "valid", header: w.t("validUntil"), cell: (x) => (x.quote ? dayName(x.quote.valid, l) : "") },
    {
      id: "award",
      header: "",
      cell: (x) =>
        x.quote && supplierOf(x.supplier).status === "active" ? (
          <Button size="xs" icon={<Trophy />} onClick={() => onAward(x.supplier)}>
            {w.t("award", { name: supplierOf(x.supplier).name })}
          </Button>
        ) : (
          ""
        ),
    },
  ];
  return (
    <>
      <PageHeader title={w.t("quotes")} description={w.t("quotesDescription")} />
      <Panel
        title={`${RFQ.number} · ${RFQ.title}`}
        description={`${r.number} · ${qty} ${nameOf("pcs", l)} · ${w.t("due")} ${dayName(RFQ.due, l)} · ${w.t("quotesIn", { n: RFQ.quotes.length, of: RFQ.invited.length })}`}
        actions={
          <Button size="sm" icon={<Plus />}>
            {w.t("addQuote")}
          </Button>
        }
        flush
      >
        <DataTable label={w.t("compare")} columns={columns} rows={rows} getRowId={(x) => x.supplier} />
      </Panel>
    </>
  );
}

/* -------------------------------------------------------------- suppliers */

function SupplierView({ s, onBack }: { s: Supplier; onBack: () => void }) {
  const w = useW();
  const l = w.locale;
  const prices = [
    { id: "2026-03", label: dayName("2026-03-12", l), value: 4_190_000 },
    { id: "2026-06", label: dayName("2026-06-04", l), value: 4_320_000 },
    { id: "2026-09", label: dayName("2026-09-18", l), value: 4_450_000 },
  ];
  return (
    <>
      <PageHeader
        title={s.name}
        meta={<StatusBadge tone={s.status === "active" ? "success" : "danger"}>{w.t(`sup_${s.status}` as Key)}</StatusBadge>}
        description={`${w.t("taxNumber")} ${s.tax} · ${s.email} · ${s.phone}`}
        actions={
          <Button icon={<ArrowLeft />} onClick={onBack}>
            {w.t("back")}
          </Button>
        }
      />
      <KpiGrid className="mb-2.5">
        <KpiCard label={w.t("spend")} value={money(s.spend, l)} />
        <KpiCard label={w.t("onTime")} value={pct(s.onTime, l)} tone={s.onTime < 0.8 ? "warning" : undefined} />
        <KpiCard label={w.t("lateDeliveries")} value={String(s.late)} />
        <KpiCard label={w.t("terms")} value={w.t("termsDays", { n: s.terms })} footer={`${w.t("iban")} ${s.iban}`} />
      </KpiGrid>
      <div className="grid gap-2.5 xl:grid-cols-2">
        <Panel title={w.t("contacts")}>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm" aria-label={w.t("contacts")}>
            {s.contacts.map((c) => (
              <li key={c.email} className="flex justify-between gap-2">
                <span>{`${c.name} · ${c.role}`}</span>
                <span className="text-fg-muted">{c.email}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel
          title={w.t("documents")}
          actions={
            <Button size="xs" icon={<Upload />}>
              {w.t("addDocument")}
            </Button>
          }
        >
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm" aria-label={w.t("documents")}>
            {s.documents.map((d) => {
              const left = d.expires ? Math.round((Date.parse(d.expires) - Date.parse(TODAY)) / 86_400_000) : null;
              return (
                <li key={d.name} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText aria-hidden className="size-3.5 text-fg-muted" />
                    {d.name}
                  </span>
                  {d.expires && (
                    <StatusBadge tone={left !== null && left <= 30 ? "warning" : "neutral"}>
                      {left !== null && left <= 30 ? w.t("expiresSoon", { n: left }) : w.t("expires", { date: dayName(d.expires, l) })}
                    </StatusBadge>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title={w.t("prices")} description="Laptop, 14 in, 32 GB">
          <BarList label={w.t("prices")} items={prices} format={(v) => money(v, l)} />
        </Panel>
      </div>
    </>
  );
}

function SuppliersPage({ onOpen }: { onOpen: (id: string) => void }) {
  const w = useW();
  const l = w.locale;
  const [importing, setImporting] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [rows, setRows] = useState(SUPPLIERS);
  const columns: Column<Supplier>[] = [
    {
      id: "name",
      header: w.t("supplier"),
      cell: (s) => (
        <button type="button" className="text-left font-medium text-accent hover:underline" onClick={() => onOpen(s.id)}>
          {s.name}
        </button>
      ),
    },
    { id: "tax", header: w.t("taxNumber"), cell: (s) => s.tax, mono: true },
    { id: "cats", header: w.t("category"), cell: (s) => s.categories.map((c) => nameOf(c, l)).join(", ") },
    { id: "terms", header: w.t("terms"), cell: (s) => w.t("termsDays", { n: s.terms }), align: "right" },
    { id: "ontime", header: w.t("onTime"), cell: (s) => (s.spend ? pct(s.onTime, l) : "–"), align: "right" },
    { id: "spend", header: w.t("spend"), cell: (s) => money(s.spend, l), align: "right", mono: true },
    {
      id: "status",
      header: w.t("state"),
      cell: (s) => <StatusBadge tone={s.status === "active" ? "success" : "danger"}>{w.t(`sup_${s.status}` as Key)}</StatusBadge>,
    },
  ];
  return (
    <>
      <PageHeader
        title={w.t("suppliers")}
        description={w.t("suppliersDescription")}
        actions={
          <>
            <Button icon={<FileDown />} onClick={() => setNote(w.t("downloaded", { file: "suppliers.csv" }))}>
              {w.t("exportCsv")}
            </Button>
            <Button icon={<Upload />} onClick={() => setImporting(true)}>
              {w.t("importCsv")}
            </Button>
            <Button variant="primary" icon={<Plus />}>
              {w.t("addSupplier")}
            </Button>
          </>
        }
      />
      {note && <Notice>{note}</Notice>}
      <DataTable label={w.t("suppliers")} columns={columns} rows={rows} getRowId={(s) => s.id} />
      <Dialog
        open={importing}
        onOpenChange={setImporting}
        title={w.t("importTitle")}
        description={w.t("importDetail")}
        onSubmit={(e) => {
          e.preventDefault();
          setRows([
            ...rows,
            { ...SUPPLIERS[1]!, id: "s6", name: "Ege Kırtasiye A.Ş.", tax: "6789012345", spend: 0, onTime: 1, late: 0, contacts: [], documents: [] },
            {
              ...SUPPLIERS[3]!,
              id: "s7",
              name: "Anka Mobilya",
              tax: "7890123456",
              categories: ["furniture"],
              spend: 0,
              onTime: 1,
              late: 0,
              contacts: [],
              documents: [],
            },
          ]);
          setNote(w.t("imported", { added: 2, updated: 1 }));
          setImporting(false);
        }}
        footer={
          <>
            <Button type="button" onClick={() => setImporting(false)}>
              {w.t("cancel")}
            </Button>
            <Button type="submit" variant="primary" icon={<Upload />}>
              {w.t("importCsv")}
            </Button>
          </>
        }
      >
        <pre className="m-0 overflow-x-auto rounded-md bg-canvas px-2.5 py-2 font-mono text-2xs text-fg">
          {
            "name;tax_number;email;phone;iban;payment_terms\nEge Kırtasiye A.Ş.;6789012345;satis@ege.example;;;30\nAnka Mobilya;7890123456;info@anka.example;;;45\nOfis Dünyası Ltd. Şti.;2345678901;siparis@ofisdunyasi.example;;;20"
          }
        </pre>
      </Dialog>
    </>
  );
}

/* --------------------------------------------------- invoices and payments */

function InvoicesPage({ invoices, onOrder, scenario }: { invoices: Invoice[]; onOrder: (id: string) => void; scenario: Scenario }) {
  const w = useW();
  const l = w.locale;
  const [filter, setFilter] = useState<"all" | "held">("all");
  const rows = invoices.filter((i) => filter === "all" || i.state === "held");
  const columns: Column<Invoice>[] = [
    { id: "number", header: w.t("invoiceNumber"), cell: (i) => <span className="font-mono">{i.number}</span> },
    { id: "supplier", header: w.t("supplier"), cell: (i) => supplierOf(i.supplier).name },
    {
      id: "order",
      header: w.t("order"),
      cell: (i) => (
        <button type="button" className="text-accent hover:underline" onClick={() => onOrder(i.order)}>
          {ORDERS.find((o) => o.id === i.order)!.number}
        </button>
      ),
    },
    { id: "date", header: w.t("invoiceDate"), cell: (i) => dayName(i.date, l) },
    { id: "due", header: w.t("dueBy"), cell: (i) => dayName(i.due, l) },
    { id: "total", header: w.t("total"), cell: (i) => money(i.net + i.kdv, l), align: "right", mono: true },
    {
      id: "state",
      header: w.t("state"),
      cell: (i) => (
        <span className="flex flex-col gap-0.5">
          <StatusBadge tone={INVOICE_TONE[i.state]}>{w.t(`ms_${i.state}` as Key)}</StatusBadge>
          {i.issues.map((x, k) => (
            <span key={k} className="text-2xs text-danger-text">
              {issueText(x, w)}
            </span>
          ))}
        </span>
      ),
    },
  ];
  return (
    <>
      <PageHeader title={w.t("invoices")} description={w.t("invoicesDescription")} />
      {scenario === "empty" ? (
        <EmptyState icon={<Receipt />} title={w.t("noInvoices")} />
      ) : (
        <>
          <SegmentedControl
            label={w.t("state")}
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: w.t("all") },
              { value: "held", label: w.t("ms_held") },
            ]}
            className="mb-2.5"
          />
          <DataTable label={w.t("invoices")} columns={columns} rows={rows} getRowId={(i) => i.id} />
        </>
      )}
    </>
  );
}

function PaymentsPage({ invoices }: { invoices: Invoice[] }) {
  const w = useW();
  const l = w.locale;
  const [rows, setRows] = useState(invoices.filter((i) => i.state === "matched" || i.state === "approved"));
  const [picked, setPicked] = useState<string[]>(rows.map((i) => i.id));
  const [note, setNote] = useState<string | null>(null);
  const sum = rows.filter((i) => picked.includes(i.id)).reduce((n, i) => n + i.net + i.kdv, 0);
  return (
    <>
      <PageHeader
        title={w.t("payments")}
        description={w.t("paymentsDescription")}
        actions={
          <>
            <Button icon={<FileDown />} disabled={!picked.length} onClick={() => setNote(w.t("downloaded", { file: "payments-2026-11-16.csv" }))}>
              {w.t("downloadList")}
            </Button>
            <Button
              variant="primary"
              icon={<Wallet />}
              disabled={!picked.length}
              onClick={() => {
                setNote(w.t("markedPaid", { n: picked.length, date: dayName(TODAY, l) }));
                setRows(rows.filter((i) => !picked.includes(i.id)));
                setPicked([]);
              }}
            >
              {w.t("markPaid")}
            </Button>
          </>
        }
      />
      {note && <Notice>{note}</Notice>}
      <Panel title={w.t("readyToPay")} description={w.t("selected", { n: picked.length, amount: money(sum, l) })}>
        <ul className="m-0 flex list-none flex-col gap-2 p-0" aria-label={w.t("readyToPay")}>
          {rows.map((i) => {
            const s = supplierOf(i.supplier);
            return (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-2">
                <Checkbox
                  label={`${s.name} · ${i.number}`}
                  description={`${w.t("dueBy")} ${dayName(i.due, l)} · ${w.t("iban")} ${s.iban}`}
                  checked={picked.includes(i.id)}
                  onChange={(e) => setPicked(e.target.checked ? [...picked, i.id] : picked.filter((x) => x !== i.id))}
                />
                <span className="font-mono text-sm">{money(i.net + i.kdv, l)}</span>
              </li>
            );
          })}
        </ul>
      </Panel>
    </>
  );
}

/* ------------------------------------------------------- budgets, reports */

function BudgetsPage() {
  const w = useW();
  const l = w.locale;
  type Row = (typeof BUDGETS)[number];
  const columns: Column<Row>[] = [
    { id: "dept", header: w.t("department"), cell: (b) => nameOf(b.dept, l) },
    { id: "amount", header: w.t("budget"), cell: (b) => money(b.amount, l), align: "right", mono: true },
    { id: "spent", header: w.t("spent"), cell: (b) => money(b.spent, l), align: "right", mono: true },
    { id: "committed", header: w.t("committed"), cell: (b) => money(b.committed, l), align: "right", mono: true },
    {
      id: "remaining",
      header: w.t("remaining"),
      cell: (b) => <span className={leftOf(b) < b.amount * 0.1 ? "text-danger-text" : ""}>{money(leftOf(b), l)}</span>,
      align: "right",
      mono: true,
    },
    { id: "used", header: w.t("ofBudget"), cell: (b) => pct((b.spent + b.committed) / b.amount, l), align: "right" },
  ];
  const total = BUDGETS.reduce((n, b) => n + b.amount, 0);
  const spent = BUDGETS.reduce((n, b) => n + b.spent, 0);
  const committed = BUDGETS.reduce((n, b) => n + b.committed, 0);
  return (
    <>
      <PageHeader title={w.t("budgets")} description={w.t("budgetsDescription")} />
      <KpiGrid className="mb-2.5">
        <KpiCard label={w.t("budget")} value={money(total, l)} icon={PiggyBank} />
        <KpiCard label={w.t("spent")} value={money(spent, l)} />
        <KpiCard label={w.t("committed")} value={money(committed, l)} />
        <KpiCard label={w.t("remaining")} value={money(total - spent - committed, l)} />
      </KpiGrid>
      <DataTable label={w.t("budgets")} columns={columns} rows={BUDGETS} getRowId={(b) => b.id} />
    </>
  );
}

function ReportsPage() {
  const w = useW();
  const l = w.locale;
  const [by, setBy] = useState<"supplier" | "department" | "category">("supplier");
  const [note, setNote] = useState<string | null>(null);
  const items =
    by === "supplier"
      ? SUPPLIERS.filter((s) => s.spend).map((s) => ({ id: s.id, label: s.name, value: s.spend / 100 }))
      : by === "department"
        ? BUDGETS.map((b) => ({ id: b.dept, label: nameOf(b.dept, l), value: b.spent / 100 }))
        : [
            { id: "hardware", label: nameOf("hardware", l), value: 418_000 },
            { id: "network", label: nameOf("network", l), value: 129_000 },
            { id: "services", label: nameOf("services", l), value: 96_000 },
            { id: "office", label: nameOf("office", l), value: 64_800 },
          ];
  const byName = w.t(by === "supplier" ? "bySupplier" : by === "department" ? "byDepartment" : "byCategory");
  type Row = Supplier;
  const columns: Column<Row>[] = [
    { id: "name", header: w.t("supplier"), cell: (s) => s.name },
    { id: "ontime", header: w.t("onTime"), cell: (s) => pct(s.onTime, l), align: "right" },
    { id: "late", header: w.t("lateDeliveries"), cell: (s) => s.late, align: "right" },
    { id: "delay", header: w.t("avgDelay"), cell: (s) => (s.late ? w.t("days", { n: s.late * 3 }) : "–"), align: "right" },
  ];
  return (
    <>
      <PageHeader
        title={w.t("reports")}
        description={w.t("reportsDescription")}
        actions={
          <>
            {["orders-2026.csv", "invoices-2026.csv"].map((f) => (
              <Download key={f} file={f} onDone={(x) => setNote(w.t("downloaded", { file: x }))} />
            ))}
          </>
        }
      />
      {note && <Notice>{note}</Notice>}
      <div className="grid gap-2.5 xl:grid-cols-2">
        <Panel
          title={w.t("spendBy", { by: byName })}
          actions={
            <SegmentedControl
              label={w.t("spendBy", { by: "" })}
              value={by}
              onChange={setBy}
              options={[
                { value: "supplier", label: w.t("bySupplier") },
                { value: "department", label: w.t("byDepartment") },
                { value: "category", label: w.t("byCategory") },
              ]}
            />
          }
        >
          <BarList label={w.t("spendBy", { by: byName })} items={items} format={(v) => money(v * 100, l)} />
        </Panel>
        <Panel title={w.t("deliveriesBySupplier")} flush>
          <DataTable label={w.t("deliveriesBySupplier")} columns={columns} rows={SUPPLIERS.filter((s) => s.spend)} getRowId={(s) => s.id} />
        </Panel>
      </div>
    </>
  );
}

function IntegrationsPage() {
  const w = useW();
  const links: Array<{ name: string; detail: string; state: "working" | "notBuilt"; code: string }> = [
    { name: "HR", detail: w.t("hrLink"), state: "working", code: "hr: { url: http://hr:8080, token: PURCHASING_HR_TOKEN }" },
    { name: "Mail", detail: w.t("mailLink"), state: "working", code: "mail: { host: mail, port: 587, user: purchasing, password: PURCHASING_SMTP_PASSWORD }" },
    { name: "Inventory", detail: w.t("inventoryLink"), state: "notBuilt", code: "GET /api/v1/received?kind=stock&after=0" },
    { name: "Assets", detail: w.t("assetsLink"), state: "notBuilt", code: "GET /api/v1/received?kind=asset&after=0" },
    { name: "Invoices", detail: w.t("invoicesLink"), state: "notBuilt", code: 'POST /api/v1/invoices { "order": "PO-2026-0031", "ettn": "..." }' },
  ];
  return (
    <>
      <PageHeader title={w.t("integrationsTitle")} description={w.t("integrationsDescription")} />
      <div className="grid gap-2.5 xl:grid-cols-2">
        {links.map((x) => (
          <Panel
            key={x.name}
            title={x.name}
            description={x.detail}
            aria-label={x.name}
            actions={<StatusBadge tone={x.state === "working" ? "success" : "neutral"}>{w.t(x.state)}</StatusBadge>}
          >
            <pre className="m-0 overflow-x-auto rounded-md bg-canvas px-2.5 py-2 font-mono text-2xs text-fg">{x.code}</pre>
          </Panel>
        ))}
      </div>
    </>
  );
}

const YAML = `time_zone: Europe/Istanbul
language: tr
company:
  name: Example Teknoloji A.Ş.
  tax_number: "1234567890"
  email: satinalma@example.com

currencies: [EUR, USD]
numbers: { request: PR, order: PO, rfq: RFQ, receipt: GR }

categories:
  hardware: { name: Hardware, account: "255", to: assets }
  network: { name: Network, account: "255", to: assets }
  software: { name: Software, account: "770.05" }
  office: { name: Office supplies, account: "770.03", to: inventory }
  furniture: { name: Furniture, account: "255", to: assets }
  services: { name: Services, account: "770.04" }

# Every rule that fits a request's amount (TRY, without KDV),
# department and category adds its approver, in this order.
# Nobody approves their own request; finance is any editor.
approvals:
  rules:
    - { approver: manager }
    - { approver: finance, over: 50000 }
    - { approver: cfo@example.com, over: 250000 }
    - approver: kerem@example.com
      categories: [hardware, network]
  over_budget: finance

budgets:
  it-2026: { department: it, year: 2026, amount: 1200000 }
  sales-2026: { department: sales, year: 2026, amount: 300000 }

matching: { price_tolerance: 1%, amount_tolerance: 1.00 }
orders: { link_days: 90, payment_terms: 30d }

hr: { url: http://hr:8080, token: PURCHASING_HR_TOKEN }
mail:
  host: mail
  port: 587
  security: starttls
  user: purchasing
  password: PURCHASING_SMTP_PASSWORD
  from: satinalma@example.com`;

function SettingsPage() {
  return (
    <FileSettingsPage
      product="purchasing"
      file="purchasing.yaml"
      applied="2 hours ago"
      yaml={YAML}
      groups={[
        {
          title: "Approval",
          items: [
            { label: "Rules", value: "Manager; finance over 50,000 TL; CFO over 250,000 TL; IT lead for hardware and network", path: "approvals.rules" },
            { label: "Over budget", value: "Finance approves too", path: "approvals.over_budget" },
          ],
        },
        {
          title: "Buying",
          items: [
            { label: "Categories", value: "Hardware, Network, Software, Office supplies, Furniture, Services", path: "categories" },
            { label: "Budgets", value: "4 department budgets for 2026", path: "budgets" },
            { label: "Matching", value: "Prices within 1% or 1.00 TL", path: "matching" },
            { label: "Order links", value: "90 days; terms 30 days unless the supplier has its own", path: "orders" },
          ],
        },
        {
          title: "Links",
          items: [
            { label: "HR", value: "http://hr:8080", path: "hr" },
            { label: "Mail", value: "mail:587, STARTTLS", path: "mail" },
          ],
        },
      ]}
    />
  );
}

/* ------------------------------------------------------------------- app */

const NAV = (w: W) => [
  { id: "requests", label: w.t("myRequests"), icon: ClipboardList },
  { id: "approve", label: w.t("toApprove"), icon: Inbox, count: 2 },
  { id: "orders", label: w.t("orders"), icon: ShoppingCart },
  { id: "receiving", label: w.t("receiving"), icon: PackageCheck, count: 2 },
  { id: "quotes", label: w.t("quotes"), icon: Scale },
  { id: "suppliers", label: w.t("suppliers"), icon: Building2 },
  { id: "invoices", label: w.t("invoices"), icon: Receipt, count: 2 },
  { id: "payments", label: w.t("payments"), icon: Wallet },
  { id: "budgets", label: w.t("budgets"), icon: PiggyBank },
  { id: "reports", label: w.t("reports"), icon: ChartColumn },
];

interface AppProps {
  initial: string;
  request?: string;
  order?: string;
  supplier?: string;
  scenario?: Scenario;
}

function PurchasingApp({ initial, request, order, supplier, scenario = "normal" }: AppProps) {
  const w = useW();
  const [requests, setRequests] = useState(REQUESTS);
  const [orders, setOrders] = useState(ORDERS);
  const [invoices, setInvoices] = useState(INVOICES);
  const [openRequest, setOpenRequest] = useState(request);
  const [openOrder, setOpenOrder] = useState(order);
  const [openSupplier, setOpenSupplier] = useState(supplier);
  const changeRequest = (r: Request) => setRequests((rs) => (rs.some((x) => x.id === r.id) ? rs.map((x) => (x.id === r.id ? r : x)) : [r, ...rs]));
  const changeOrder = (o: Order) => setOrders((os) => (os.some((x) => x.id === o.id) ? os.map((x) => (x.id === o.id ? o : x)) : [o, ...os]));
  const changeInvoice = (i: Invoice) => setInvoices((is) => (is.some((x) => x.id === i.id) ? is.map((x) => (x.id === i.id ? i : x)) : [i, ...is]));
  const createOrder = (r: Request, supplierId = r.supplier ?? "s1", price?: number) => {
    const o: Order = {
      id: "po32",
      number: "PO-2026-0032",
      request: r.number,
      supplier: supplierId,
      title: r.title,
      state: "draft",
      expected: "2026-11-23",
      lines: r.lines.map((x) => ({ ...x, price: price ?? x.price, received: 0, invoiced: 0 })),
      deliveries: [],
      invoices: [],
    };
    changeOrder(o);
    changeRequest({ ...r, state: "ordered", order: o.id });
    setOpenOrder(o.id);
    return o;
  };
  const [awardNote, setAwardNote] = useState<string | null>(null);
  const requestPage = (mode: "owner" | "approver", list: () => ReactNode) => () => {
    const r = requests.find((x) => x.id === openRequest);
    return r ? <RequestView r={r} mode={mode} onBack={() => setOpenRequest(undefined)} onChange={changeRequest} /> : list();
  };
  const orderPage = (list: () => ReactNode) => () => {
    const o = orders.find((x) => x.id === openOrder);
    return o ? (
      <>
        {awardNote && <Notice>{awardNote}</Notice>}
        <OrderView o={o} invoices={invoices} onBack={() => setOpenOrder(undefined)} onChange={changeOrder} onInvoice={changeInvoice} />
      </>
    ) : (
      list()
    );
  };
  const pages: PageMap = {
    requests: requestPage("owner", () => (
      <MyRequestsPage
        requests={requests}
        scenario={scenario}
        onOpen={setOpenRequest}
        onCreate={(r) => {
          changeRequest(r);
          setOpenRequest(r.id);
        }}
      />
    )),
    approve: requestPage("approver", () => <ApprovePage requests={requests} onOpen={setOpenRequest} />),
    orders: orderPage(() => (
      <OrdersPage orders={orders} requests={requests} scenario={scenario} onOpen={setOpenOrder} onCreate={(r) => createOrder(r)} onQuotes={() => {}} />
    )),
    receiving: orderPage(() => <ReceivingPage orders={orders} scenario={scenario} onOpen={setOpenOrder} />),
    quotes: orderPage(() => (
      <QuotesPage
        onAward={(s) => {
          const r = requests.find((x) => x.id === RFQ.request)!;
          const o = createOrder(r, s, RFQ.quotes.find((q) => q.supplier === s)!.price);
          setAwardNote(w.t("awarded", { number: o.number, name: supplierOf(s).name }));
        }}
      />
    )),
    suppliers: () => {
      const s = SUPPLIERS.find((x) => x.id === openSupplier);
      return s ? <SupplierView s={s} onBack={() => setOpenSupplier(undefined)} /> : <SuppliersPage onOpen={setOpenSupplier} />;
    },
    invoices: orderPage(() => <InvoicesPage invoices={invoices} scenario={scenario} onOrder={setOpenOrder} />),
    payments: () => <PaymentsPage invoices={invoices} />,
    budgets: () => <BudgetsPage />,
    reports: () => <ReportsPage />,
    integrations: () => <IntegrationsPage />,
    settings: () => <SettingsPage />,
  };
  return <ProductApp product="purchasing" nav={NAV(w)} pages={pages} initial={initial} />;
}

const app = (p: AppProps): Story => ({ render: () => <PurchasingApp {...p} /> });

const body = (el: HTMLElement) => within(el.ownerDocument.body);
const rowsOf = (t: HTMLElement) => within(t).getAllByRole("row").slice(1);

/* ----------------------------------------------------------------- stories */

export const MyRequests: Story = {
  name: "My requests",
  ...app({ initial: "requests" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(rowsOf(c.getByRole("table", { name: "My requests" }))).toHaveLength(2);
    await userEvent.click(c.getByRole("button", { name: "Toner for the third floor printers" }));
    await userEvent.click(c.getByRole("button", { name: "Send for approval" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("Sent. Murat Aksoy is asked first.");
  },
};

export const NewRequest: Story = {
  name: "New request, over its budget",
  ...app({ initial: "requests" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "New request" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "New request" }));
    await expect(dialog.getByRole("region", { name: "Who approves" })).toHaveTextContent("Kerem Öz");
    const price = dialog.getByRole("textbox", { name: "Unit price" });
    await userEvent.clear(price);
    await userEvent.type(price, "35000");
    await expect(dialog.getByText("Over its budget")).toBeInTheDocument();
    await expect(dialog.getByRole("region", { name: "Who approves" })).toHaveTextContent("Finance: over the budget's remaining amount.");
    await userEvent.click(dialog.getByRole("button", { name: "Send for approval" }));
    await expect(c.getByRole("heading", { level: 1, name: "Docking station" })).toBeInTheDocument();
  },
};

export const ToApprove: Story = {
  name: "To approve",
  ...app({ initial: "approve" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "Waiting for you" });
    await expect(rowsOf(table)).toHaveLength(2);
    await expect(within(table).getByText("Ten laptops for the new engineers").closest("tr")).toHaveTextContent("Over its budget");
  },
};

export const ApproveOverBudget: Story = {
  name: "Approve, finance next",
  ...app({ initial: "approve", request: "pr42" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Over its budget")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Approve" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("Approved. Finance decides next.");
    await expect(c.getByRole("region", { name: "Who approves" })).toHaveTextContent("3. FinanceFinance: over the budget's remaining amount.");
  },
};

export const SendBack: Story = {
  name: "Send a request back",
  ...app({ initial: "approve", request: "pr43" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Send back" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "Send PR-2026-0043 back to Ali Demir" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "What to change" }), "Ask for three desks first");
    await userEvent.click(dialog.getByRole("button", { name: "Send back" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("Sent back to Ali Demir: Ask for three desks first.");
  },
};

export const Orders: Story = {
  ...app({ initial: "orders" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(rowsOf(c.getByRole("table", { name: "Orders" }))).toHaveLength(4);
    await expect(within(c.getByRole("list", { name: "Approved, not ordered yet" })).getAllByRole("listitem")).toHaveLength(2);
    await expect(c.getByText("PO-2026-0030").closest("tr")).toHaveTextContent("7 days late");
  },
};

export const CreateAndSendOrder: Story = {
  name: "Create and send an order",
  ...app({ initial: "orders" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Create order" }));
    await expect(c.getByRole("heading", { level: 1, name: "PO-2026-0032" })).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Send to the supplier" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "Send to the supplier" }));
    await expect(dialog.getByRole("textbox", { name: "Email" })).toHaveValue("satis@bilisim.example");
    await userEvent.click(dialog.getByRole("button", { name: "Send to the supplier" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("Sent to satis@bilisim.example. The link works for 90 days.");
  },
};

export const Order: Story = {
  name: "An order, invoice held",
  ...app({ initial: "orders", order: "po31" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("table", { name: "Lines" })).toHaveTextContent("Copy paper A4");
    await userEvent.click(c.getByRole("tab", { name: /Invoices/ }));
    const match = c.getByRole("region", { name: "Three-way match: OD-2026-1182" });
    await expect(match).toHaveTextContent("Copy paper A4, 5 reams: 40 invoiced, 30 received");
    await userEvent.click(within(match).getByRole("button", { name: "Approve anyway" }));
    await expect(match).toHaveTextContent("Approved by finance");
  },
};

export const ReceivePart: Story = {
  name: "Receive goods, in part",
  ...app({ initial: "receiving", order: "po31" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Receive goods" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "Receive goods on PO-2026-0031" }));
    const notes = dialog.getByRole("textbox", { name: "Received: Sticky notes, 12 pads" });
    await userEvent.clear(notes);
    await userEvent.type(notes, "5");
    await userEvent.click(dialog.getByRole("button", { name: "Receive goods" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("Received 2 lines. Sticky notes, 12 pads still expected.");
    await expect(c.getByText("GR-2026-0059")).toBeInTheDocument();
  },
};

export const RecordInvoice: Story = {
  name: "Record an invoice, matched",
  ...app({ initial: "orders", order: "po31" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Receive goods" }));
    await userEvent.click(within(body(canvasElement).getByRole("dialog")).getByRole("button", { name: "Receive goods" }));
    await userEvent.click(c.getByRole("button", { name: "Record an invoice" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "Record an invoice" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "Invoice number" }), "OD-2026-1190");
    await userEvent.click(dialog.getByRole("button", { name: "Record an invoice" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("OD-2026-1190 matches the order and the delivery.");
  },
};

export const Receiving: Story = {
  ...app({ initial: "receiving" }),
  play: async ({ canvasElement }) => {
    const rows = rowsOf(within(canvasElement).getByRole("table", { name: "Receiving" }));
    await expect(rows).toHaveLength(2);
    await expect(rows[0]).toHaveTextContent("PO-2026-0030");
  },
};

export const Quotes: Story = {
  name: "Quotes compared",
  ...app({ initial: "quotes" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "Compare" });
    await expect(within(table).getByText("Delta Ağ Sistemleri A.Ş.").closest("tr")).toHaveTextContent("Lowest");
    await expect(within(table).getByText("Netsa Teknoloji").closest("tr")).toHaveTextContent("No quote yet");
    await userEvent.click(c.getByRole("button", { name: "Order from Delta Ağ Sistemleri A.Ş." }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("Delta Ağ Sistemleri A.Ş.: draft order PO-2026-0032.");
    await expect(c.getByRole("table", { name: "Lines" })).toHaveTextContent("41,500.00 TL");
  },
};

export const Suppliers: Story = {
  ...app({ initial: "suppliers" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Import CSV" }));
    await userEvent.click(within(body(canvasElement).getByRole("dialog", { name: "Import suppliers from CSV" })).getByRole("button", { name: "Import CSV" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("2 added, 1 updated.");
    await expect(rowsOf(c.getByRole("table", { name: "Suppliers" }))).toHaveLength(7);
  },
};

export const Supplier: Story = {
  name: "A supplier",
  ...app({ initial: "suppliers", supplier: "s3" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("list", { name: "Documents" })).toHaveTextContent("Expires in 18 days");
    await expect(c.getByText("60%")).toBeInTheDocument();
  },
};

export const Invoices: Story = {
  ...app({ initial: "invoices" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "Invoices" });
    await expect(rowsOf(table)).toHaveLength(4);
    await userEvent.click(c.getByRole("radio", { name: "Held" }));
    await expect(rowsOf(table)).toHaveLength(2);
    await expect(table).toHaveTextContent("Nothing received yet");
  },
};

export const Payments: Story = {
  ...app({ initial: "payments" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const list = c.getByRole("list", { name: "Ready to pay" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    await userEvent.click(within(list).getByRole("checkbox", { name: /Kuzey Temizlik/ }));
    await userEvent.click(c.getByRole("button", { name: "Mark paid" }));
    await expect(c.getByRole("status", { name: "Done" })).toHaveTextContent("1 invoices marked paid on Nov 16, 2026.");
    await expect(within(list).getAllByRole("listitem")).toHaveLength(1);
  },
};

export const Budgets: Story = {
  ...app({ initial: "budgets" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("table", { name: "Budgets" })).toHaveTextContent("380,000.00 TL");
  },
};

export const Reports: Story = {
  ...app({ initial: "reports" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("radio", { name: "Department" }));
    await expect(c.getByRole("list", { name: "Spend by Department" })).toHaveTextContent("Facilities");
    await expect(c.getByRole("table", { name: "Deliveries by supplier" })).toHaveTextContent("60%");
  },
};

export const Integrations: Story = {
  ...app({ initial: "integrations" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("region", { name: "Assets" })).toHaveTextContent("Not built yet");
  },
};

export const Settings: Story = {
  ...app({ initial: "settings" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText("purchasing.yaml as applied")).toHaveTextContent("over_budget: finance");
  },
};

export const Loading: Story = {
  name: "My requests, loading",
  ...app({ initial: "requests", scenario: "loading" }),
};

export const NoRequestsYet: Story = {
  name: "My requests, none yet",
  ...app({ initial: "requests", scenario: "empty" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No requests yet")).toBeInTheDocument();
  },
};

export const LoadFailed: Story = {
  name: "Orders, not loaded",
  ...app({ initial: "orders", scenario: "error" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Could not load this. Try again in a moment.")).toBeInTheDocument();
  },
};

export const NothingExpected: Story = {
  name: "Receiving, nothing expected",
  ...app({ initial: "receiving", scenario: "empty" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Nothing is expected")).toBeInTheDocument();
  },
};

export const Turkish: Story = {
  name: "Turkish: an order",
  globals: { locale: "tr" },
  ...app({ initial: "orders", order: "po31" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Kısmen teslim alındı")).toBeInTheDocument();
    await expect(c.getByRole("table", { name: "Kalemler" })).toHaveTextContent(money(18_500, "tr"));
  },
};

export const TurkishApprove: Story = {
  name: "Turkish: to approve",
  globals: { locale: "tr" },
  ...app({ initial: "approve", request: "pr42" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Bütçesini aşıyor")).toBeInTheDocument();
  },
};

export const German: Story = {
  name: "German: payments",
  globals: { locale: "de" },
  ...app({ initial: "payments" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("list", { name: "Zahlungsbereit" })).toHaveTextContent(money(4_320_000, "de"));
  },
};
