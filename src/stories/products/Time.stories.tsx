import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Archive,
  ArrowLeft,
  ArrowLeftRight,
  Briefcase,
  Building2,
  CalendarDays,
  ChartColumn,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileDown,
  FileUp,
  Inbox,
  Lock,
  LockOpen,
  Pencil,
  Play,
  Plus,
  ReceiptText,
  Send,
  Square,
  Trash2,
  Undo2,
  UsersRound,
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
import { FacetFilter, FilterBar } from "../../components/Filters";
import { DataTable, type Column } from "../../components/DataTable";
import { Badge, StatusBadge } from "../../components/Badge";
import { Avatar } from "../../components/Avatar";
import { Dialog } from "../../components/Dialog";
import { EmptyState } from "../../components/EmptyState";
import { useBrand } from "../../components/BrandProvider";
import { BarList } from "../../charts/BarList";
import { DonutChart } from "../../charts/DonutChart";
import type { Tone } from "../../tokens/levels";

// Time records working hours and time by project, task and customer, from a timer or a weekly sheet. Each person's week
// is sent to their manager (from HR), who approves it or sends it back; a change after approval needs approving again.
// Overtime is the work over the weekly limit in time.yaml, or over the daily limit, whichever is more; work on a public
// holiday is counted apart. Approved hours and overtime go to Payroll, which locks the month it ran; approved billable
// hours go to Invoices. Projects and customers come from CRM or are kept here, with budgets in hours or money.

const meta = {
  title: "Products/Time",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/* ------------------------------------------------------------------ words */

// The pages' words in English, Turkish and German, as the product's messages/*.json give them.
const EN = {
  navWeek: "My week",
  navApprove: "To approve",
  navTeam: "Team",
  navProjects: "Projects",
  navCustomers: "Customers",
  navReports: "Reports",
  navBilling: "Billing",
  navMonths: "Months",
  navTransfer: "Import and export",
  loading: "Loading…",
  loadFailed: "Could not load this. Try again in a moment.",
  retry: "Try again",
  back: "Back",
  cancel: "Cancel",
  save: "Save",
  stateOpen: "Open",
  stateSubmitted: "Waiting for approval",
  stateApproved: "Approved",
  stateReturned: "Sent back",
  stateReopened: "Changed after approval",
  timer: "Timer",
  timerStart: "Start",
  timerStop: "Stop",
  timerDiscard: "Throw the timer away",
  timerProject: "Project",
  timerTask: "Task",
  timerNote: "What you are doing",
  noTask: "No task",
  weekPrevious: "Previous week",
  weekNext: "Next week",
  sheet: "Week",
  projectTask: "Project and task",
  total: "Total",
  expected: "Expected",
  leaveRow: "Leave and holidays",
  holiday: "Holiday",
  billable: "Billable",
  notBillable: "Not billable",
  worked: "Worked",
  ofExpected: "of {{hours}} expected",
  share: "{{percent}}% of the hours",
  overtime: "Overtime",
  noOvertime: "None this week",
  overWeekly: "Over the weekly limit",
  overDaily: "Over the daily limit on some days",
  leave: "Leave",
  fromHr: "From HR",
  holidayWork: "{{hours}} worked on holidays",
  approver: "{{name}} approves this week.",
  submit: "Send for approval",
  withdraw: "Take back",
  sent: "Sent. {{name}} is asked to approve it.",
  returnedToYou: "Sent back to you",
  locked: "This week is in a locked month: Payroll has run it.",
  noRows: "No time this week. Start the timer, add a row, or copy last week's rows.",
  addProject: "Project",
  addTask: "Task",
  choose: "Choose a project",
  addRow: "Add a row",
  copyRows: "Copy last week's {{count}} rows",
  history: "History",
  limits: "Your limits: {{weekly}} a week, {{daily}} a day; more is overtime.",
  approveTitle: "To approve",
  approveDetail: "Weeks of the people you manage, sent for your approval. Approved weeks go to Payroll and Invoices.",
  waiting: "Waiting for you",
  decided: "Decided by you",
  last30: "Last 30 days",
  nothingWaits: "Nothing waits for you",
  nothingWaitsDetail: "Weeks your people send come here.",
  approveNoOvertime: "Approve the weeks without overtime",
  approve: "Approve",
  sendBack: "Send back",
  approved: "Approved. {{name}}'s hours go to Payroll and Invoices.",
  returnedTo: "Sent back to {{name}}: {{comment}}",
  returnTitle: "Send the week back to {{name}}",
  whatToChange: "What to change",
  overtimeHours: "{{hours}} overtime",
  notes: "Notes",
  person: "Person",
  weekCol: "Week",
  stateCol: "State",
  hours: "Hours",
  late: "Late",
  all: "All",
  department: "Department",
  teamDetail: "{{week}}: {{sent}} of {{count}} weeks sent.",
  projectsDetail: "Hours against each project's budget. Projects come from CRM's won deals or are added here.",
  newProject: "New project",
  project: "Project",
  customer: "Customer",
  kind: "Kind",
  budget: "Budget",
  used: "Used",
  billedAmount: "Billable amount",
  active: "Active",
  archived: "Archived",
  near: "Near their budget",
  over: "Over their budget",
  uninvoiced: "Not invoiced yet",
  noProjects: "No projects yet",
  noProjectsDetail: "An editor adds the first one, or link CRM in time.yaml to make one for each won deal.",
  name: "Name",
  code: "Code",
  rate: "Rate an hour (TL)",
  noBudget: "No budget",
  budgetHours: "Hours",
  budgetAmount: "Amount in TL",
  projectSaved: "{{name}} added.",
  change: "Change",
  archive: "Archive",
  ofBudget: "of {{budget}}",
  notInvoiced: "{{amount}} not invoiced yet",
  spent: "Spent",
  fromExpenses: "{{count}} expenses, from Expenses",
  byPerson: "Hours by person",
  byMonth: "Hours by month",
  tasks: "Tasks",
  task: "Task",
  members: "Members",
  membersOnly: "Only these people record time on it.",
  stateOk: "On budget",
  stateNear: "Near its budget",
  stateOver: "Over budget",
  customersDetail: "Who is billed. Customers come from CRM's companies or are added here; Invoices finds them by CRM's company, the tax number or the email.",
  newCustomer: "New customer",
  taxId: "VKN or TCKN",
  email: "Email",
  from: "From",
  addedHere: "Added here",
  invoiceReady: "Can be invoiced",
  invoiceNotReady: "Needs a tax number or email",
  reportsDetail: "Hours by project, customer, person, task or period, billable and not. Members see their own.",
  tabHours: "Hours",
  tabOvertime: "Overtime",
  thisMonth: "This month",
  lastMonth: "Last month",
  threeMonths: "Three months",
  thisYear: "This year",
  period: "Period",
  groupBy: "Group by",
  approvedHours: "{{hours}} approved",
  billableSplit: "Billable and not",
  overtimeTable: "Overtime by person and month",
  overCap: "Over the yearly cap",
  capNote: "Approved overtime by month; the yearly cap is {{hours}}. After a + is what still waits for approval.",
  year: "Year",
  billingDetail: "Approved billable hours by customer, sent to Invoices as hours at each rate, with 20% KDV.",
  month: "Month",
  ready: "Ready",
  sentCol: "Sent",
  sendAll: "Send {{amount}} to Invoices",
  send: "Send",
  sentToInvoices: "{{count}} entries sent to Invoices.",
  setCustomer: "Give the project a customer",
  byCustomer: "Billable hours by customer",
  monthsDetail: "A month is locked once Payroll has run it, by hand, or by itself after the days the file sets. Nobody's time in a locked month changes.",
  weeks: "Weeks",
  lockCol: "Lock",
  unlocked: "Open",
  lockIt: "Lock",
  unlock: "Unlock",
  lockedNow: "{{month}} is locked.",
  byPayroll: "Payroll ran it",
  byHand: "Locked by hand",
  byItself: "Locked by itself",
  nApproved: "{{count}} approved",
  nWaiting: "{{count}} waiting",
  nOpen: "{{count}} not sent",
  transferDetail: "Time as CSV for a spreadsheet, and time from another tool's CSV: Toggl Track, Clockify, Harvest, Kimai and the like.",
  export: "Export",
  exportDetail: "Every entry in the period, as Excel in Turkish reads it.",
  to: "To",
  download: "Download {{name}}",
  import: "Import",
  importDetail: "Anyone's time, by an email column. Columns are found by their headers: date, email, project, task, hours, note, billable.",
  chooseCsv: "Choose a CSV",
  check: "Check",
  importIt: "Import {{count}} entries",
  wouldAdd: "{{count}} to add, {{duplicates}} imported before, {{skipped}} with a problem.",
  imported: "Imported: {{count}} added, {{duplicates}} imported before, {{skipped}} skipped.",
  preview: "What the import does",
  integrationsDetail: "HR, CRM, Invoices and Expenses, as time.yaml links them, and what Payroll and Expenses call here.",
  working: "Working",
  notLinked: "Not linked",
  failing: "Failing",
} as const;
type Key = keyof typeof EN;

const TR: Record<Key, string> = {
  navWeek: "Haftam",
  navApprove: "Onay bekleyenler",
  navTeam: "Ekip",
  navProjects: "Projeler",
  navCustomers: "Müşteriler",
  navReports: "Raporlar",
  navBilling: "Faturalama",
  navMonths: "Aylar",
  navTransfer: "İçe ve dışa aktar",
  loading: "Yükleniyor…",
  loadFailed: "Yüklenemedi. Birazdan yeniden deneyin.",
  retry: "Yeniden dene",
  back: "Geri",
  cancel: "Vazgeç",
  save: "Kaydet",
  stateOpen: "Açık",
  stateSubmitted: "Onay bekliyor",
  stateApproved: "Onaylandı",
  stateReturned: "Geri gönderildi",
  stateReopened: "Onaydan sonra değişti",
  timer: "Zamanlayıcı",
  timerStart: "Başlat",
  timerStop: "Durdur",
  timerDiscard: "Zamanlayıcıyı sil",
  timerProject: "Proje",
  timerTask: "Görev",
  timerNote: "Ne yapıyorsunuz",
  noTask: "Görev yok",
  weekPrevious: "Önceki hafta",
  weekNext: "Sonraki hafta",
  sheet: "Hafta",
  projectTask: "Proje ve görev",
  total: "Toplam",
  expected: "Beklenen",
  leaveRow: "İzin ve tatiller",
  holiday: "Tatil",
  billable: "Faturalanır",
  notBillable: "Faturalanmaz",
  worked: "Çalışılan",
  ofExpected: "beklenen {{hours}}",
  share: "Saatlerin %{{percent}} kadarı",
  overtime: "Fazla mesai",
  noOvertime: "Bu hafta yok",
  overWeekly: "Haftalık sınırın üstünde",
  overDaily: "Bazı günler günlük sınırın üstünde",
  leave: "İzin",
  fromHr: "HR'den",
  holidayWork: "Tatilde {{hours}} çalışıldı",
  approver: "Bu haftayı {{name}} onaylar.",
  submit: "Onaya gönder",
  withdraw: "Geri al",
  sent: "Gönderildi. Onay {{name}} kişisinden istendi.",
  returnedToYou: "Size geri gönderildi",
  locked: "Bu hafta kilitli bir ayda: Payroll bu ayı işledi.",
  noRows: "Bu hafta zaman yok. Zamanlayıcıyı başlatın, bir satır ekleyin ya da geçen haftanın satırlarını kopyalayın.",
  addProject: "Proje",
  addTask: "Görev",
  choose: "Bir proje seçin",
  addRow: "Satır ekle",
  copyRows: "Geçen haftanın {{count}} satırını kopyala",
  history: "Geçmiş",
  limits: "Sınırlarınız: haftada {{weekly}}, günde {{daily}}; fazlası fazla mesaidir.",
  approveTitle: "Onay bekleyenler",
  approveDetail: "Yönettiğiniz kişilerin onayınıza gönderdiği haftalar. Onaylanan haftalar Payroll'a ve Invoices'a gider.",
  waiting: "Sizi bekleyenler",
  decided: "Karar verdikleriniz",
  last30: "Son 30 gün",
  nothingWaits: "Sizi bekleyen bir şey yok",
  nothingWaitsDetail: "Ekibinizin gönderdiği haftalar buraya gelir.",
  approveNoOvertime: "Fazla mesaisi olmayan haftaları onayla",
  approve: "Onayla",
  sendBack: "Geri gönder",
  approved: "Onaylandı. {{name}} kişisinin saatleri Payroll'a ve Invoices'a gider.",
  returnedTo: "{{name}} kişisine geri gönderildi: {{comment}}",
  returnTitle: "Haftayı {{name}} kişisine geri gönder",
  whatToChange: "Neyin değişmesi gerekiyor",
  overtimeHours: "{{hours}} fazla mesai",
  notes: "Notlar",
  person: "Kişi",
  weekCol: "Hafta",
  stateCol: "Durum",
  hours: "Saat",
  late: "Gecikti",
  all: "Tümü",
  department: "Departman",
  teamDetail: "{{week}}: {{count}} haftanın {{sent}} tanesi gönderildi.",
  projectsDetail: "Her projenin saatleri bütçesine göre. Projeler CRM'de kazanılan fırsatlardan gelir ya da burada eklenir.",
  newProject: "Yeni proje",
  project: "Proje",
  customer: "Müşteri",
  kind: "Tür",
  budget: "Bütçe",
  used: "Kullanılan",
  billedAmount: "Faturalanır tutar",
  active: "Etkin",
  archived: "Arşivde",
  near: "Bütçesine yakın",
  over: "Bütçesini aşan",
  uninvoiced: "Henüz faturalanmadı",
  noProjects: "Henüz proje yok",
  noProjectsDetail: "İlkini bir düzenleyici ekler ya da kazanılan her fırsata bir proje açması için time.yaml'da CRM'i bağlayın.",
  name: "Ad",
  code: "Kod",
  rate: "Saatlik ücret (TL)",
  noBudget: "Bütçe yok",
  budgetHours: "Saat",
  budgetAmount: "TL tutarı",
  projectSaved: "{{name}} eklendi.",
  change: "Değiştir",
  archive: "Arşivle",
  ofBudget: "{{budget}} bütçeden",
  notInvoiced: "{{amount}} henüz faturalanmadı",
  spent: "Harcanan",
  fromExpenses: "Expenses'tan {{count}} harcama",
  byPerson: "Kişiye göre saatler",
  byMonth: "Aya göre saatler",
  tasks: "Görevler",
  task: "Görev",
  members: "Üyeler",
  membersOnly: "Bu projeye yalnızca bu kişiler zaman girer.",
  stateOk: "Bütçe içinde",
  stateNear: "Bütçesine yakın",
  stateOver: "Bütçeyi aştı",
  customersDetail:
    "Kime fatura kesildiği. Müşteriler CRM'deki şirketlerden gelir ya da burada eklenir; Invoices onları CRM şirketinden, vergi numarasından ya da e-postadan bulur.",
  newCustomer: "Yeni müşteri",
  taxId: "VKN ya da TCKN",
  email: "E-posta",
  from: "Kaynak",
  addedHere: "Burada eklendi",
  invoiceReady: "Faturalanabilir",
  invoiceNotReady: "Vergi numarası ya da e-posta gerekli",
  reportsDetail: "Projeye, müşteriye, kişiye, göreve ya da döneme göre saatler, faturalanır olan ve olmayan. Üyeler kendi saatlerini görür.",
  tabHours: "Saatler",
  tabOvertime: "Fazla mesai",
  thisMonth: "Bu ay",
  lastMonth: "Geçen ay",
  threeMonths: "Üç ay",
  thisYear: "Bu yıl",
  period: "Dönem",
  groupBy: "Gruplama",
  approvedHours: "{{hours}} onaylandı",
  billableSplit: "Faturalanır olan ve olmayan",
  overtimeTable: "Kişiye ve aya göre fazla mesai",
  overCap: "Yıllık sınırın üstünde",
  capNote: "Aya göre onaylanan fazla mesai; yıllık sınır {{hours}}. + işaretinden sonrası hâlâ onay bekleyendir.",
  year: "Yıl",
  billingDetail: "Müşteriye göre onaylanmış faturalanır saatler; Invoices'a her ücretten saat olarak, %20 KDV ile gönderilir.",
  month: "Ay",
  ready: "Hazır",
  sentCol: "Gönderildi",
  sendAll: "{{amount}} tutarını Invoices'a gönder",
  send: "Gönder",
  sentToInvoices: "{{count}} kayıt Invoices'a gönderildi.",
  setCustomer: "Projeye bir müşteri verin",
  byCustomer: "Müşteriye göre faturalanır saatler",
  monthsDetail: "Bir ay Payroll işleyince, elle ya da dosyadaki gün sayısı geçince kendiliğinden kilitlenir. Kilitli bir aydaki zaman değişmez.",
  weeks: "Haftalar",
  lockCol: "Kilit",
  unlocked: "Açık",
  lockIt: "Kilitle",
  unlock: "Kilidi aç",
  lockedNow: "{{month}} kilitlendi.",
  byPayroll: "Payroll işledi",
  byHand: "Elle kilitlendi",
  byItself: "Kendiliğinden kilitlendi",
  nApproved: "{{count}} onaylandı",
  nWaiting: "{{count}} bekliyor",
  nOpen: "{{count}} gönderilmedi",
  transferDetail: "Hesap tablosu için CSV olarak zaman ve başka bir aracın CSV'sinden zaman: Toggl Track, Clockify, Harvest, Kimai ve benzerleri.",
  export: "Dışa aktar",
  exportDetail: "Dönemdeki her kayıt, Türkçe Excel'in okuduğu biçimde.",
  to: "Bitiş",
  download: "{{name}} dosyasını indir",
  import: "İçe aktar",
  importDetail: "Bir e-posta sütunuyla herkesin zamanı. Sütunlar başlıklarından bulunur: tarih, e-posta, proje, görev, saat, not, faturalanır.",
  chooseCsv: "Bir CSV seçin",
  check: "Denetle",
  importIt: "{{count}} kaydı içe aktar",
  wouldAdd: "{{count}} eklenecek, {{duplicates}} daha önce aktarılmış, {{skipped}} kayıtta sorun var.",
  imported: "İçe aktarıldı: {{count}} eklendi, {{duplicates}} daha önce aktarılmış, {{skipped}} atlandı.",
  preview: "İçe aktarmanın yapacakları",
  integrationsDetail: "time.yaml'ın bağladığı HR, CRM, Invoices ve Expenses ile Payroll'un ve Expenses'ın burada çağırdıkları.",
  working: "Çalışıyor",
  notLinked: "Bağlı değil",
  failing: "Hata veriyor",
};

const DE: Record<Key, string> = {
  navWeek: "Meine Woche",
  navApprove: "Zu genehmigen",
  navTeam: "Team",
  navProjects: "Projekte",
  navCustomers: "Kunden",
  navReports: "Berichte",
  navBilling: "Abrechnung",
  navMonths: "Monate",
  navTransfer: "Import und Export",
  loading: "Wird geladen…",
  loadFailed: "Konnte nicht geladen werden. Versuchen Sie es gleich noch einmal.",
  retry: "Erneut versuchen",
  back: "Zurück",
  cancel: "Abbrechen",
  save: "Speichern",
  stateOpen: "Offen",
  stateSubmitted: "Wartet auf Genehmigung",
  stateApproved: "Genehmigt",
  stateReturned: "Zurückgeschickt",
  stateReopened: "Nach Genehmigung geändert",
  timer: "Stoppuhr",
  timerStart: "Starten",
  timerStop: "Stoppen",
  timerDiscard: "Stoppuhr verwerfen",
  timerProject: "Projekt",
  timerTask: "Aufgabe",
  timerNote: "Woran Sie arbeiten",
  noTask: "Keine Aufgabe",
  weekPrevious: "Vorige Woche",
  weekNext: "Nächste Woche",
  sheet: "Woche",
  projectTask: "Projekt und Aufgabe",
  total: "Summe",
  expected: "Soll",
  leaveRow: "Urlaub und Feiertage",
  holiday: "Feiertag",
  billable: "Abrechenbar",
  notBillable: "Nicht abrechenbar",
  worked: "Gearbeitet",
  ofExpected: "von {{hours}} Soll",
  share: "{{percent}} % der Stunden",
  overtime: "Überstunden",
  noOvertime: "Keine in dieser Woche",
  overWeekly: "Über der Wochengrenze",
  overDaily: "An manchen Tagen über der Tagesgrenze",
  leave: "Urlaub",
  fromHr: "Aus HR",
  holidayWork: "{{hours}} an Feiertagen gearbeitet",
  approver: "{{name}} genehmigt diese Woche.",
  submit: "Zur Genehmigung einreichen",
  withdraw: "Zurückziehen",
  sent: "Eingereicht. {{name}} wird um Genehmigung gebeten.",
  returnedToYou: "An Sie zurückgeschickt",
  locked: "Diese Woche liegt in einem gesperrten Monat: Payroll hat ihn abgerechnet.",
  noRows: "Keine Zeit in dieser Woche. Starten Sie die Stoppuhr, fügen Sie eine Zeile hinzu oder kopieren Sie die Zeilen der Vorwoche.",
  addProject: "Projekt",
  addTask: "Aufgabe",
  choose: "Projekt wählen",
  addRow: "Zeile hinzufügen",
  copyRows: "Die {{count}} Zeilen der Vorwoche kopieren",
  history: "Verlauf",
  limits: "Ihre Grenzen: {{weekly}} pro Woche, {{daily}} pro Tag; mehr sind Überstunden.",
  approveTitle: "Zu genehmigen",
  approveDetail: "Wochen der Menschen, die Sie führen, zur Genehmigung eingereicht. Genehmigte Wochen gehen an Payroll und Invoices.",
  waiting: "Wartet auf Sie",
  decided: "Von Ihnen entschieden",
  last30: "Letzte 30 Tage",
  nothingWaits: "Nichts wartet auf Sie",
  nothingWaitsDetail: "Wochen, die Ihr Team einreicht, erscheinen hier.",
  approveNoOvertime: "Wochen ohne Überstunden genehmigen",
  approve: "Genehmigen",
  sendBack: "Zurückschicken",
  approved: "Genehmigt. Die Stunden von {{name}} gehen an Payroll und Invoices.",
  returnedTo: "An {{name}} zurückgeschickt: {{comment}}",
  returnTitle: "Die Woche an {{name}} zurückschicken",
  whatToChange: "Was zu ändern ist",
  overtimeHours: "{{hours}} Überstunden",
  notes: "Notizen",
  person: "Person",
  weekCol: "Woche",
  stateCol: "Status",
  hours: "Stunden",
  late: "Verspätet",
  all: "Alle",
  department: "Abteilung",
  teamDetail: "{{week}}: {{sent}} von {{count}} Wochen eingereicht.",
  projectsDetail: "Stunden im Vergleich zum Budget jedes Projekts. Projekte kommen aus gewonnenen Deals im CRM oder werden hier angelegt.",
  newProject: "Neues Projekt",
  project: "Projekt",
  customer: "Kunde",
  kind: "Art",
  budget: "Budget",
  used: "Verbraucht",
  billedAmount: "Abrechenbarer Betrag",
  active: "Aktiv",
  archived: "Archiviert",
  near: "Nahe am Budget",
  over: "Über dem Budget",
  uninvoiced: "Noch nicht berechnet",
  noProjects: "Noch keine Projekte",
  noProjectsDetail: "Ein Bearbeiter legt das erste an, oder binden Sie das CRM in time.yaml an, damit jeder gewonnene Deal ein Projekt wird.",
  name: "Name",
  code: "Kürzel",
  rate: "Stundensatz (TL)",
  noBudget: "Kein Budget",
  budgetHours: "Stunden",
  budgetAmount: "Betrag in TL",
  projectSaved: "{{name}} hinzugefügt.",
  change: "Ändern",
  archive: "Archivieren",
  ofBudget: "von {{budget}}",
  notInvoiced: "{{amount}} noch nicht berechnet",
  spent: "Ausgegeben",
  fromExpenses: "{{count}} Ausgaben, aus Expenses",
  byPerson: "Stunden nach Person",
  byMonth: "Stunden nach Monat",
  tasks: "Aufgaben",
  task: "Aufgabe",
  members: "Mitglieder",
  membersOnly: "Nur diese Personen erfassen darauf Zeit.",
  stateOk: "Im Budget",
  stateNear: "Nahe am Budget",
  stateOver: "Über dem Budget",
  customersDetail:
    "Wer berechnet wird. Kunden kommen aus den Firmen im CRM oder werden hier angelegt; Invoices findet sie über die Firma im CRM, die Steuernummer oder die E-Mail.",
  newCustomer: "Neuer Kunde",
  taxId: "VKN oder TCKN",
  email: "E-Mail",
  from: "Herkunft",
  addedHere: "Hier angelegt",
  invoiceReady: "Kann berechnet werden",
  invoiceNotReady: "Braucht eine Steuernummer oder E-Mail",
  reportsDetail: "Stunden nach Projekt, Kunde, Person, Aufgabe oder Zeitraum, abrechenbar und nicht. Mitglieder sehen ihre eigenen.",
  tabHours: "Stunden",
  tabOvertime: "Überstunden",
  thisMonth: "Dieser Monat",
  lastMonth: "Letzter Monat",
  threeMonths: "Drei Monate",
  thisYear: "Dieses Jahr",
  period: "Zeitraum",
  groupBy: "Gruppieren nach",
  approvedHours: "{{hours}} genehmigt",
  billableSplit: "Abrechenbar und nicht",
  overtimeTable: "Überstunden nach Person und Monat",
  overCap: "Über der Jahresgrenze",
  capNote: "Genehmigte Überstunden nach Monat; die Jahresgrenze ist {{hours}}. Nach einem + steht, was noch auf Genehmigung wartet.",
  year: "Jahr",
  billingDetail: "Genehmigte abrechenbare Stunden nach Kunde, an Invoices als Stunden zum jeweiligen Satz gesendet, mit 20 % KDV.",
  month: "Monat",
  ready: "Bereit",
  sentCol: "Gesendet",
  sendAll: "{{amount}} an Invoices senden",
  send: "Senden",
  sentToInvoices: "{{count}} Einträge an Invoices gesendet.",
  setCustomer: "Dem Projekt einen Kunden geben",
  byCustomer: "Abrechenbare Stunden nach Kunde",
  monthsDetail:
    "Ein Monat wird gesperrt, sobald Payroll ihn abgerechnet hat, von Hand, oder von selbst nach den Tagen, die die Datei setzt. In einem gesperrten Monat ändert sich keine Zeit.",
  weeks: "Wochen",
  lockCol: "Sperre",
  unlocked: "Offen",
  lockIt: "Sperren",
  unlock: "Entsperren",
  lockedNow: "{{month}} ist gesperrt.",
  byPayroll: "Von Payroll abgerechnet",
  byHand: "Von Hand gesperrt",
  byItself: "Von selbst gesperrt",
  nApproved: "{{count}} genehmigt",
  nWaiting: "{{count}} warten",
  nOpen: "{{count}} nicht eingereicht",
  transferDetail:
    "Zeit als CSV für eine Tabellenkalkulation, und Zeit aus der CSV eines anderen Werkzeugs: Toggl Track, Clockify, Harvest, Kimai und ähnliche.",
  export: "Export",
  exportDetail: "Jeder Eintrag im Zeitraum, so wie Excel auf Türkisch ihn liest.",
  to: "Bis",
  download: "{{name}} herunterladen",
  import: "Import",
  importDetail:
    "Die Zeit aller, über eine E-Mail-Spalte. Spalten werden an ihren Überschriften erkannt: Datum, E-Mail, Projekt, Aufgabe, Stunden, Notiz, abrechenbar.",
  chooseCsv: "CSV wählen",
  check: "Prüfen",
  importIt: "{{count}} Einträge importieren",
  wouldAdd: "{{count}} hinzuzufügen, {{duplicates}} schon importiert, {{skipped}} mit einem Problem.",
  imported: "Importiert: {{count}} hinzugefügt, {{duplicates}} schon importiert, {{skipped}} übersprungen.",
  preview: "Was der Import tut",
  integrationsDetail: "HR, CRM, Invoices und Expenses, wie time.yaml sie anbindet, und was Payroll und Expenses hier aufrufen.",
  working: "Funktioniert",
  notLinked: "Nicht angebunden",
  failing: "Schlägt fehl",
};

type W = (k: Key, vars?: Record<string, string | number>) => string;

/** The words in the language picked in the top bar, and that language's way of writing numbers and days. */
function useWords(): { w: W; locale: string } {
  const { locale } = useBrand();
  const dict: Record<Key, string> = locale === "tr" ? TR : locale === "de" ? DE : EN;
  const w: W = (k, vars = {}) => dict[k].replace(/\{\{(\w+)\}\}/g, (_, v: string) => String(vars[v] ?? ""));
  return { w, locale };
}

/* ------------------------------------------------------------------ data */

const ME = "Emily Clark";
const H = 60;
/** Minutes as timesheets write them: 450 is 7:30. */
const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
const money = (kurus: number, locale = "en") => `${(kurus / 100).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL`;
const hoursText = (m: number, locale: string) =>
  `${(m / 60).toLocaleString(locale, { maximumFractionDigits: 1 })} ${locale === "tr" ? "sa" : locale === "de" ? "Std." : "h"}`;
const dayLabel = (d: string, locale: string, o: Intl.DateTimeFormatOptions) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale, { ...o, timeZone: "UTC" });
const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const weekName = (w: string, locale: string) =>
  `${dayLabel(w, locale, { day: "numeric", month: "short" })} – ${dayLabel(addDays(w, 6), locale, { day: "numeric", month: "short", year: "numeric" })}`;
const monthName = (m: string, locale: string) => dayLabel(`${m}-15`, locale, { month: "long", year: "numeric" });

type WeekState = "open" | "submitted" | "approved" | "returned";
const STATE: Record<WeekState, { tone: Tone; key: Key }> = {
  open: { tone: "neutral", key: "stateOpen" },
  submitted: { tone: "warning", key: "stateSubmitted" },
  approved: { tone: "success", key: "stateApproved" },
  returned: { tone: "danger", key: "stateReturned" },
};

interface Project {
  id: string;
  code: string;
  name: string;
  customer: string | null;
  billable: boolean;
  source: "manual" | "crm";
  status: "active" | "archived";
  rate: number;
  budget: { minutes?: number; amount?: number };
  minutes: number;
  amount: number;
  uninvoiced: number;
  tasks: Array<{ name: string; billable: boolean; minutes: number }>;
  members: Array<{ name: string; email: string; rate: number | null }>;
  byPerson: Array<{ name: string; minutes: number }>;
  byMonth: Array<{ month: string; minutes: number }>;
  spent?: { total: number; count: number };
}

const PROJECTS: Project[] = [
  {
    id: "p1",
    code: "acme-rollout",
    name: "Acme rollout",
    customer: "Acme A.Ş.",
    billable: true,
    source: "manual",
    status: "active",
    rate: 200000,
    budget: { minutes: 400 * H },
    minutes: 312 * H,
    amount: 61200000,
    uninvoiced: 9800000,
    tasks: [
      { name: "Development", billable: true, minutes: 214 * H },
      { name: "Meetings", billable: true, minutes: 61 * H },
      { name: "Training", billable: true, minutes: 31 * H },
      { name: "Internal", billable: false, minutes: 6 * H },
    ],
    members: [
      { name: ME, email: "emily@example.com", rate: 250000 },
      { name: "Ali Demir", email: "ali@example.com", rate: null },
      { name: "Selin Aydın", email: "selin@example.com", rate: null },
    ],
    byPerson: [
      { name: "Ali Demir", minutes: 141 * H },
      { name: ME, minutes: 97 * H },
      { name: "Selin Aydın", minutes: 74 * H },
    ],
    byMonth: [
      { month: "2026-08", minutes: 38 * H },
      { month: "2026-09", minutes: 92 * H },
      { month: "2026-10", minutes: 121 * H },
      { month: "2026-11", minutes: 61 * H },
    ],
    spent: { total: 1843500, count: 9 },
  },
  {
    id: "p2",
    code: "yildiz-office-move",
    name: "Yıldız office move",
    customer: "Yıldız Mimarlık",
    billable: true,
    source: "crm",
    status: "active",
    rate: 180000,
    budget: { amount: 12000000 },
    minutes: 58 * H,
    amount: 10440000,
    uninvoiced: 2160000,
    tasks: [
      { name: "Analysis", billable: true, minutes: 36 * H },
      { name: "Meetings", billable: true, minutes: 22 * H },
    ],
    members: [],
    byPerson: [
      { name: ME, minutes: 34 * H },
      { name: "Burak Şahin", minutes: 24 * H },
    ],
    byMonth: [
      { month: "2026-10", minutes: 26 * H },
      { month: "2026-11", minutes: 32 * H },
    ],
  },
  {
    id: "p3",
    code: "kaya-support",
    name: "Kaya Eczane support",
    customer: "Kaya Eczane",
    billable: true,
    source: "manual",
    status: "active",
    rate: 150000,
    budget: { minutes: 40 * H },
    minutes: 46 * H,
    amount: 6900000,
    uninvoiced: 0,
    tasks: [{ name: "Support", billable: true, minutes: 46 * H }],
    members: [],
    byPerson: [{ name: "Mert Kaya", minutes: 46 * H }],
    byMonth: [
      { month: "2026-10", minutes: 30 * H },
      { month: "2026-11", minutes: 16 * H },
    ],
  },
  {
    id: "p4",
    code: "website",
    name: "Website relaunch",
    customer: null,
    billable: true,
    source: "manual",
    status: "active",
    rate: 150000,
    budget: {},
    minutes: 12 * H,
    amount: 1800000,
    uninvoiced: 1800000,
    tasks: [{ name: "Development", billable: true, minutes: 12 * H }],
    members: [],
    byPerson: [{ name: "Selin Aydın", minutes: 12 * H }],
    byMonth: [{ month: "2026-11", minutes: 12 * H }],
  },
  {
    id: "p5",
    code: "internal",
    name: "Internal",
    customer: null,
    billable: false,
    source: "manual",
    status: "active",
    rate: 0,
    budget: {},
    minutes: 88 * H,
    amount: 0,
    uninvoiced: 0,
    tasks: [
      { name: "Admin", billable: false, minutes: 51 * H },
      { name: "Hiring", billable: false, minutes: 37 * H },
    ],
    members: [],
    byPerson: [
      { name: ME, minutes: 40 * H },
      { name: "Ali Demir", minutes: 48 * H },
    ],
    byMonth: [{ month: "2026-11", minutes: 88 * H }],
  },
  {
    id: "p6",
    code: "avci-audit",
    name: "Avcı Lojistik audit",
    customer: "Avcı Lojistik",
    billable: true,
    source: "crm",
    status: "archived",
    rate: 200000,
    budget: { minutes: 80 * H },
    minutes: 76 * H,
    amount: 15200000,
    uninvoiced: 0,
    tasks: [{ name: "Analysis", billable: true, minutes: 76 * H }],
    members: [],
    byPerson: [{ name: "Burak Şahin", minutes: 76 * H }],
    byMonth: [{ month: "2026-09", minutes: 76 * H }],
  },
];

function budgetUse(p: Project): { used: number | null; state: "none" | "ok" | "near" | "over" } {
  const used = p.budget.minutes ? (p.minutes / p.budget.minutes) * 100 : p.budget.amount ? (p.amount / p.budget.amount) * 100 : null;
  return { used, state: used === null ? "none" : used > 100 ? "over" : used >= 80 ? "near" : "ok" };
}
const BUDGET_TONE = { none: "neutral", ok: "success", near: "warning", over: "danger" } as const;
const BUDGET_KEY = { none: "noBudget", ok: "stateOk", near: "stateNear", over: "stateOver" } as const;

interface Row {
  project: string;
  task: string | null;
  billable: boolean;
  minutes: number[];
}

interface Day {
  date: string;
  working: boolean;
  holiday?: { name: Record<"en" | "tr" | "de", string>; half: boolean };
  leave?: { minutes: number; name: Record<"en" | "tr" | "de", string> };
  locked?: boolean;
}

interface Week {
  id: string;
  person: string;
  dept: string;
  week: string;
  state: WeekState;
  reopened?: boolean;
  comment?: string;
  days: Day[];
  rows: Row[];
  notes?: Array<{ day: string; text: string }>;
  history: Array<{ at: string; text: string }>;
  approver: string | null;
  late?: boolean;
}

const DAY = 9 * H;
const days = (week: string, extra: Record<number, Partial<Day>> = {}): Day[] =>
  Array.from({ length: 7 }, (_, i) => ({ date: addDays(week, i), working: i < 5, ...extra[i] }));
const ANNUAL = { en: "Annual leave", tr: "Yıllık izin", de: "Urlaub" };
const HOLIDAYS = {
  eve: { name: { en: "Republic Day eve", tr: "Cumhuriyet Bayramı arifesi", de: "Vorabend des Tags der Republik" }, half: true },
  republic: { name: { en: "Republic Day", tr: "Cumhuriyet Bayramı", de: "Tag der Republik" }, half: false },
};

const expectedOf = (d: Day) => (!d.working ? 0 : Math.max(0, (d.holiday ? (d.holiday.half ? DAY / 2 : 0) : DAY) - (d.leave?.minutes ?? 0)));
const dayTotal = (w: Week, i: number) => w.rows.reduce((n, r) => n + (r.minutes[i] ?? 0), 0);
function totals(w: Week) {
  const worked = w.rows.reduce((n, r) => n + r.minutes.reduce((a, b) => a + b, 0), 0);
  const billable = w.rows.filter((r) => r.billable).reduce((n, r) => n + r.minutes.reduce((a, b) => a + b, 0), 0);
  const holiday = w.days.reduce((n, d, i) => n + (d.holiday ? (d.holiday.half ? Math.floor(dayTotal(w, i) / 2) : dayTotal(w, i)) : 0), 0);
  const dailyOver = w.days.reduce((n, d, i) => n + Math.max(0, dayTotal(w, i) - (d.holiday && !d.holiday.half ? dayTotal(w, i) : 0) - 11 * H), 0);
  const weeklyOver = Math.max(0, worked - holiday - 45 * H);
  const overtime = Math.max(weeklyOver, dailyOver);
  return {
    worked,
    billable,
    holiday,
    overtime,
    by: overtime === 0 ? "none" : weeklyOver >= dailyOver ? "weekly" : "daily",
    leave: w.days.reduce((n, d) => n + (d.leave?.minutes ?? 0), 0),
    expected: w.days.reduce((n, d) => n + expectedOf(d), 0),
  };
}

const MY_WEEKS: Week[] = [
  {
    id: "w-emily-1026",
    person: ME,
    dept: "Engineering",
    week: "2026-10-26",
    state: "approved",
    days: days("2026-10-26", { 2: { holiday: HOLIDAYS.eve }, 3: { holiday: HOLIDAYS.republic } }),
    rows: [
      { project: "Acme rollout", task: "Development", billable: true, minutes: [6 * H, 6 * H, 4 * H, 0, 7 * H, 0, 0] },
      { project: "Acme rollout", task: "Meetings", billable: true, minutes: [2 * H, H, 0, 0, H, 0, 0] },
      { project: "Yıldız office move", task: "Analysis", billable: true, minutes: [H, 2 * H, 30, 0, H, 0, 0] },
    ],
    history: [
      { at: "30 Oct 17:40", text: `Sent by ${ME}` },
      { at: "31 Oct 09:12", text: "Approved by Murat Aksoy" },
    ],
    approver: "Murat Aksoy",
  },
  {
    id: "w-emily-1102",
    person: ME,
    dept: "Engineering",
    week: "2026-11-02",
    state: "open",
    days: days("2026-11-02", { 4: { leave: { minutes: DAY, name: ANNUAL } } }),
    rows: [
      { project: "Acme rollout", task: "Development", billable: true, minutes: [4 * H, 5 * H, 3 * H, 4 * H, 0, 0, 0] },
      { project: "Acme rollout", task: "Meetings", billable: true, minutes: [H, H, 90, H, 0, 0, 0] },
      { project: "Yıldız office move", task: "Analysis", billable: true, minutes: [2 * H, 3 * H, 3 * H, 4 * H, 0, 0, 0] },
      { project: "Internal", task: "Hiring", billable: false, minutes: [H, 0, H, 0, 0, 0, 0] },
    ],
    history: [],
    approver: "Murat Aksoy",
  },
];

const TEAM_WEEKS: Week[] = [
  {
    id: "w-ali",
    person: "Ali Demir",
    dept: "Engineering",
    week: "2026-11-02",
    state: "submitted",
    days: days("2026-11-02"),
    rows: [
      { project: "Acme rollout", task: "Development", billable: true, minutes: [10 * H, 10 * H, 10 * H, 10 * H, 9 * H, 0, 0] },
      { project: "Internal", task: "Admin", billable: false, minutes: [0, 0, H, 0, 0, 0, 0] },
    ],
    notes: [
      { day: "2026-11-02", text: "Release 2.4 cut-over with Acme's IT" },
      { day: "2026-11-04", text: "Hotfix for the login page" },
    ],
    history: [{ at: "6 Nov 18:02", text: "Sent by Ali Demir" }],
    approver: ME,
  },
  {
    id: "w-selin",
    person: "Selin Aydın",
    dept: "Engineering",
    week: "2026-11-02",
    state: "submitted",
    days: days("2026-11-02"),
    rows: [
      { project: "Acme rollout", task: "Training", billable: true, minutes: [8 * H, 8 * H, 0, 0, 0, 0, 0] },
      { project: "Website relaunch", task: "Development", billable: true, minutes: [0, 0, 8 * H, 8 * H, 8 * H, 0, 0] },
    ],
    history: [{ at: "6 Nov 17:20", text: "Sent by Selin Aydın" }],
    approver: ME,
  },
  {
    id: "w-burak",
    person: "Burak Şahin",
    dept: "Customer Support",
    week: "2026-11-02",
    state: "submitted",
    days: days("2026-11-02", { 0: { leave: { minutes: DAY, name: ANNUAL } } }),
    rows: [{ project: "Yıldız office move", task: "Meetings", billable: true, minutes: [0, 9 * H, 9 * H, 9 * H, 9 * H, 0, 0] }],
    history: [{ at: "7 Nov 10:45", text: "Sent by Burak Şahin" }],
    approver: ME,
  },
  {
    id: "w-mert",
    person: "Mert Kaya",
    dept: "Customer Support",
    week: "2026-11-02",
    state: "open",
    late: true,
    days: days("2026-11-02"),
    rows: [{ project: "Kaya Eczane support", task: "Support", billable: true, minutes: [8 * H, 8 * H, 0, 0, 0, 0, 0] }],
    history: [],
    approver: "Kerem Öz",
  },
  {
    id: "w-merve",
    person: "Merve Çelik",
    dept: "Engineering",
    week: "2026-11-02",
    state: "approved",
    days: days("2026-11-02"),
    rows: [{ project: "Acme rollout", task: "Development", billable: true, minutes: [9 * H, 9 * H, 9 * H, 9 * H, 9 * H, 0, 0] }],
    history: [
      { at: "6 Nov 16:00", text: "Sent by Merve Çelik" },
      { at: "7 Nov 09:30", text: `Approved by ${ME}` },
    ],
    approver: ME,
  },
  {
    id: "w-hakan",
    person: "Hakan Yıldız",
    dept: "Sales",
    week: "2026-11-02",
    state: "returned",
    comment: "Thursday's workshop goes on Acme rollout, not Internal",
    days: days("2026-11-02"),
    rows: [{ project: "Internal", task: "Admin", billable: false, minutes: [9 * H, 9 * H, 9 * H, 9 * H, 9 * H, 0, 0] }],
    history: [
      { at: "6 Nov 15:00", text: "Sent by Hakan Yıldız" },
      { at: "7 Nov 11:10", text: `Sent back by ${ME}` },
    ],
    approver: ME,
  },
];

/* ---------------------------------------------------------------- parts */

const blur = (el: HTMLElement) => (el.ownerDocument.activeElement as HTMLElement | null)?.blur();
const body = (el: HTMLElement) => within(el.ownerDocument.body);
const rowsOf = (t: HTMLElement) => within(t).getAllByRole("row").slice(1);

function Status({ children, tone = "success" }: { children: ReactNode; tone?: "success" | "danger" }) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`mb-2.5 rounded-md px-3 py-2 text-sm text-fg ${tone === "danger" ? "bg-danger-soft" : "bg-success-soft"}`}
    >
      {children}
    </div>
  );
}

function WeekBadge({ week, w }: { week: Week; w: W }) {
  return <StatusBadge tone={STATE[week.state].tone}>{week.reopened && week.state === "open" ? w("stateReopened") : w(STATE[week.state].key)}</StatusBadge>;
}

function BudgetBar({ p, label }: { p: Project; label: string }) {
  const b = budgetUse(p);
  if (b.used === null) return <span className="text-xs text-fg-muted">–</span>;
  const color = b.state === "over" ? "bg-danger" : b.state === "near" ? "bg-warning" : "bg-success";
  return (
    <span className="flex min-w-24 items-center gap-2">
      <span
        role="meter"
        aria-label={label}
        aria-valuenow={Math.round(b.used)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-subtle"
      >
        <span className={`absolute inset-y-0 start-0 rounded-full ${color}`} style={{ width: `${Math.min(100, b.used)}%` }} />
      </span>
      <span className="font-mono text-2xs text-fg-muted">{Math.round(b.used)}%</span>
    </span>
  );
}

/** A cell of the sheet: hours as typed, saved when the field is left. */
function Cell({ value, label, disabled, onSave }: { value: number; label: string; disabled?: boolean; onSave: (m: number) => void }) {
  const [text, setText] = useState(value ? hm(value) : "");
  if (disabled) return <span className="block text-center font-mono text-xs text-fg">{value ? hm(value) : ""}</span>;
  return (
    <input
      aria-label={label}
      inputMode="decimal"
      value={text}
      placeholder="0:00"
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        const m = /^(\d{1,2}):([0-5]\d)$/.exec(text.trim());
        const n = m ? Number(m[1]) * 60 + Number(m[2]) : text.trim() ? Math.round(Number(text.replace(",", ".")) * 60) : 0;
        if (Number.isFinite(n)) {
          onSave(n);
          setText(n ? hm(n) : "");
        }
      }}
      className="h-7 w-full rounded border border-line bg-surface px-1 text-center font-mono text-xs text-fg"
    />
  );
}

function SheetTable({ week, editable, onCell }: { week: Week; editable: boolean; onCell?: (row: number, day: number, m: number) => void }) {
  const { w, locale } = useWords();
  const t = totals(week);
  const lang = (locale === "tr" || locale === "de" ? locale : "en") as "en";
  // A phone shows one day of the sheet at a time; a wider screen shows the whole week.
  const [shown, setShown] = useState(0);
  const off = (i: number) => (i === shown ? "" : "max-sm:hidden");
  return (
    <div className="overflow-x-auto">
      <div role="group" aria-label={w("sheet")} className="hidden grid-cols-7 gap-1 border-b border-line px-2 py-2 max-sm:grid">
        {week.days.map((d, i) => (
          <button
            key={d.date}
            type="button"
            aria-pressed={i === shown}
            onClick={() => setShown(i)}
            className={`flex flex-col items-center rounded border px-0.5 py-1 text-2xs ${i === shown ? "border-accent text-fg" : "border-line text-fg-muted"}`}
          >
            <span className="font-medium">{dayLabel(d.date, locale, { weekday: "short" })}</span>
            <span className="font-mono">{dayTotal(week, i) ? hm(dayTotal(week, i)) : "–"}</span>
          </button>
        ))}
      </div>
      <table aria-label={w("sheet")} className="w-full border-collapse text-sm sm:min-w-[720px]">
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="w-[30%] px-2 py-1.5 text-start text-2xs font-medium text-fg-muted">
              {w("projectTask")}
            </th>
            {week.days.map((d, i) => (
              <th key={d.date} scope="col" className={`${off(i)} px-1.5 py-1.5 text-center text-2xs font-medium ${d.working ? "text-fg" : "text-fg-muted"}`}>
                <span className="block">{dayLabel(d.date, locale, { weekday: "short" })}</span>
                <span className="block font-normal text-fg-muted">{dayLabel(d.date, locale, { day: "numeric", month: "short" })}</span>
                {(d.holiday || d.leave) && <span className="block truncate font-normal text-warning-text">{d.holiday?.name[lang] ?? d.leave?.name[lang]}</span>}
              </th>
            ))}
            <th scope="col" className="px-2 py-1.5 text-end text-2xs font-medium text-fg-muted">
              {w("total")}
            </th>
          </tr>
        </thead>
        <tbody>
          {week.rows.length === 0 && (
            <tr>
              <td colSpan={9} className="px-2 py-4 text-center text-xs text-fg-muted">
                {w("noRows")}
              </td>
            </tr>
          )}
          {week.rows.map((r, ri) => (
            <tr key={`${r.project}:${r.task}`} className="border-b border-line">
              <th scope="row" className="px-2 py-1 text-start font-normal">
                <span className="block truncate text-sm text-fg">{r.project}</span>
                <span className="block truncate text-2xs text-fg-muted">
                  {[r.task, r.billable ? w("billable") : w("notBillable")].filter(Boolean).join(" · ")}
                </span>
              </th>
              {week.days.map((d, di) => (
                <td key={d.date} className={`px-0.5 py-1 ${off(di)}`}>
                  <Cell
                    value={r.minutes[di] ?? 0}
                    label={`${r.project} ${r.task ?? ""} ${dayLabel(d.date, locale, { weekday: "short", day: "numeric", month: "short" })}`}
                    disabled={!editable || d.locked}
                    onSave={(m) => onCell?.(ri, di, m)}
                  />
                </td>
              ))}
              <td className="px-2 py-1 text-end font-mono text-xs text-fg">{hm(r.minutes.reduce((a, b) => a + b, 0))}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          {week.days.some((d) => d.leave || d.holiday) && (
            <tr className="border-b border-line text-fg-muted">
              <th scope="row" className="px-2 py-1 text-start text-2xs font-normal">
                {w("leaveRow")}
              </th>
              {week.days.map((d, i) => (
                <td key={d.date} className={`px-1 py-1 text-center font-mono text-2xs ${off(i)}`}>
                  {d.leave ? hm(d.leave.minutes) : d.holiday ? w("holiday") : ""}
                </td>
              ))}
              <td className="px-2 py-1 text-end font-mono text-2xs">{t.leave ? hm(t.leave) : ""}</td>
            </tr>
          )}
          <tr className="font-medium">
            <th scope="row" className="px-2 py-1.5 text-start text-xs">
              {w("total")}
            </th>
            {week.days.map((d, i) => (
              <td
                key={d.date}
                className={`${off(i)} px-1 py-1.5 text-center font-mono text-xs ${expectedOf(d) && dayTotal(week, i) > expectedOf(d) ? "text-warning-text" : "text-fg"}`}
              >
                {hm(dayTotal(week, i))}
              </td>
            ))}
            <td className="px-2 py-1.5 text-end font-mono text-xs text-fg" aria-label={w("total")}>
              {hm(t.worked)}
            </td>
          </tr>
          <tr className="text-fg-muted">
            <th scope="row" className="px-2 py-1 text-start text-2xs font-normal">
              {w("expected")}
            </th>
            {week.days.map((d, i) => (
              <td key={d.date} className={`px-1 py-1 text-center font-mono text-2xs ${off(i)}`}>
                {expectedOf(d) ? hm(expectedOf(d)) : "–"}
              </td>
            ))}
            <td className="px-2 py-1 text-end font-mono text-2xs">{hm(t.expected)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function WeekKpis({ week }: { week: Week }) {
  const { w } = useWords();
  const t = totals(week);
  return (
    <KpiGrid minWidth={160} className="mb-2.5">
      <KpiCard label={w("worked")} value={hm(t.worked)} delta={{ label: w("ofExpected", { hours: hm(t.expected) }), intent: "neutral" }} />
      <KpiCard
        label={w("billable")}
        value={hm(t.billable)}
        delta={{ label: t.worked ? w("share", { percent: Math.round((t.billable / t.worked) * 100) }) : "–", intent: "neutral" }}
      />
      <KpiCard
        label={w("overtime")}
        value={hm(t.overtime)}
        tone={t.overtime ? "warning" : undefined}
        delta={{ label: t.overtime ? (t.by === "weekly" ? w("overWeekly") : w("overDaily")) : w("noOvertime"), intent: "neutral" }}
      />
      <KpiCard
        label={w("leave")}
        value={hm(t.leave)}
        delta={{ label: t.holiday ? w("holidayWork", { hours: hm(t.holiday) }) : w("fromHr"), intent: "neutral" }}
      />
    </KpiGrid>
  );
}

function History({ week }: { week: Week }) {
  const { w } = useWords();
  if (!week.history.length) return null;
  return (
    <Panel title={w("history")} aria-label={w("history")}>
      <ol className="flex flex-col gap-1.5 text-xs">
        {week.history.map((h) => (
          <li key={h.at} className="flex gap-2">
            <span className="text-fg-muted">{h.at}</span>
            <span className="text-fg">{h.text}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

/* ----------------------------------------------------------------- my week */

function TimerPanel({ onStop }: { onStop: (project: string, task: string | null, minutes: number) => void }) {
  const { w } = useWords();
  const [running, setRunning] = useState<{ project: string; task: string | null; note: string } | null>({
    project: "Acme rollout",
    task: "Development",
    note: "Release notes for 2.4",
  });
  const [project, setProject] = useState("p1");
  const [task, setTask] = useState("");
  const [note, setNote] = useState("");
  const loggable = PROJECTS.filter((p) => p.status === "active");
  const tasks = loggable.find((p) => p.id === project)?.tasks ?? [];
  return (
    <Panel title={w("timer")} aria-label={w("timer")} className="mb-2.5">
      {running ? (
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-2xl text-fg" role="timer">
            1:12:40
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium text-fg">{[running.project, running.task].filter(Boolean).join(" · ")}</span>
            <span className="truncate text-xs text-fg-muted">{running.note}</span>
          </span>
          <Button
            variant="primary"
            icon={<Square />}
            onClick={() => {
              onStop(running.project, running.task, 75);
              setRunning(null);
            }}
          >
            {w("timerStop")}
          </Button>
          <IconButton label={w("timerDiscard")} onClick={() => setRunning(null)}>
            <Trash2 className="size-3.5" />
          </IconButton>
        </div>
      ) : (
        <form
          className="grid items-end gap-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.6fr)_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            setRunning({ project: loggable.find((p) => p.id === project)!.name, task: task || null, note });
            setNote("");
          }}
        >
          <SelectField
            label={w("timerProject")}
            value={project}
            onChange={(e) => (setProject(e.target.value), setTask(""))}
            options={loggable.map((p) => ({ value: p.id, label: p.customer ? `${p.name} (${p.customer})` : p.name }))}
          />
          <SelectField
            label={w("timerTask")}
            value={task}
            onChange={(e) => setTask(e.target.value)}
            options={[{ value: "", label: w("noTask") }, ...tasks.map((x) => ({ value: x.name, label: x.name }))]}
          />
          <TextField label={w("timerNote")} value={note} onChange={(e) => setNote(e.target.value)} />
          <Button type="submit" variant="primary" icon={<Play />}>
            {w("timerStart")}
          </Button>
        </form>
      )}
    </Panel>
  );
}

function MyWeekPage({ initial = 1, empty = false }: { initial?: number; empty?: boolean }) {
  const { w, locale } = useWords();
  const [weeks, setWeeks] = useState<Week[]>(() =>
    empty ? MY_WEEKS.map((x, i) => (i === 1 ? { ...x, rows: [], history: [], state: "open" as const } : x)) : MY_WEEKS,
  );
  const [at, setAt] = useState(initial);
  const [note, setNote] = useState<string | null>(null);
  const [pick, setPick] = useState({ project: "", task: "" });
  const week = weeks[at]!;
  const change = (next: Week) => setWeeks((ws) => ws.map((x) => (x.id === next.id ? next : x)));
  const setCell = (ri: number, di: number, m: number) =>
    change({
      ...week,
      state: week.state === "approved" ? "open" : week.state,
      reopened: week.state === "approved" || week.reopened,
      rows: week.rows.map((r, i) => (i === ri ? { ...r, minutes: r.minutes.map((v, j) => (j === di ? m : v)) } : r)),
    });
  const editable = week.state === "open" || week.state === "returned" || week.state === "approved";
  const pickProject = PROJECTS.find((p) => p.id === pick.project);
  return (
    <>
      <PageHeader
        title={w("navWeek")}
        description={weekName(week.week, locale)}
        meta={<WeekBadge week={week} w={w} />}
        actions={
          <span className="flex items-center gap-1.5">
            <IconButton label={w("weekPrevious")} disabled={at === 0} onClick={() => setAt(at - 1)}>
              <ChevronLeft className="size-3.5" />
            </IconButton>
            <IconButton label={w("weekNext")} disabled={at === weeks.length - 1} onClick={() => setAt(at + 1)}>
              <ChevronRight className="size-3.5" />
            </IconButton>
          </span>
        }
      />
      {at === weeks.length - 1 && (
        <TimerPanel
          onStop={(project, task, minutes) => {
            const i = week.rows.findIndex((r) => r.project === project && r.task === task);
            if (i >= 0) setCell(i, 3, (week.rows[i]!.minutes[3] ?? 0) + minutes);
          }}
        />
      )}
      {note && <Status>{note}</Status>}
      {week.reopened && week.state === "open" && <Callout tone="warning" title={w("stateReopened")} className="mb-2.5" />}
      <WeekKpis week={week} />
      <Panel
        title={w("sheet")}
        description={week.approver ? w("approver", { name: week.approver }) : undefined}
        flush
        className="mb-2.5"
        actions={
          week.state === "submitted" ? (
            <Button size="sm" icon={<Undo2 />} onClick={() => (change({ ...week, state: "open" }), setNote(null))}>
              {w("withdraw")}
            </Button>
          ) : (
            (week.state === "open" || week.state === "returned") &&
            week.rows.length > 0 && (
              <Button
                size="sm"
                variant="primary"
                icon={<Send />}
                onClick={() => {
                  change({ ...week, state: "submitted", reopened: false, history: [...week.history, { at: "6 Nov 17:55", text: `Sent by ${ME}` }] });
                  setNote(w("sent", { name: week.approver ?? "" }));
                }}
              >
                {w("submit")}
              </Button>
            )
          )
        }
      >
        <SheetTable week={week} editable={editable} onCell={setCell} />
        {editable && (
          <div className="flex flex-wrap items-end gap-2 border-t border-line px-3 py-2.5">
            <div className="w-56">
              <SelectField
                label={w("addProject")}
                value={pick.project}
                onChange={(e) => setPick({ project: e.target.value, task: "" })}
                options={[{ value: "", label: w("choose") }, ...PROJECTS.filter((p) => p.status === "active").map((p) => ({ value: p.id, label: p.name }))]}
              />
            </div>
            <div className="w-44">
              <SelectField
                label={w("addTask")}
                value={pick.task}
                disabled={!pickProject}
                onChange={(e) => setPick({ ...pick, task: e.target.value })}
                options={[{ value: "", label: w("noTask") }, ...(pickProject?.tasks.map((x) => ({ value: x.name, label: x.name })) ?? [])]}
              />
            </div>
            <Button
              size="sm"
              icon={<Plus />}
              disabled={!pickProject}
              onClick={() => {
                change({
                  ...week,
                  rows: [
                    ...week.rows,
                    { project: pickProject!.name, task: pick.task || null, billable: pickProject!.billable, minutes: [0, 0, 0, 0, 0, 0, 0] },
                  ],
                });
                setPick({ project: "", task: "" });
              }}
            >
              {w("addRow")}
            </Button>
            {at > 0 && week.rows.length === 0 && (
              <Button
                size="sm"
                variant="ghost"
                icon={<Copy />}
                onClick={() => change({ ...week, rows: weeks[at - 1]!.rows.map((r) => ({ ...r, minutes: [0, 0, 0, 0, 0, 0, 0] })) })}
              >
                {w("copyRows", { count: weeks[at - 1]!.rows.length })}
              </Button>
            )}
          </div>
        )}
      </Panel>
      <History week={week} />
      <p className="mt-2.5 text-xs text-fg-muted">{w("limits", { weekly: hoursText(45 * H, locale), daily: hoursText(11 * H, locale) })}</p>
    </>
  );
}

/* ---------------------------------------------------------------- approve */

function weekColumns(w: W, locale: string, onOpen: (id: string) => void, showWeek: boolean): Column<Week>[] {
  return [
    {
      id: "person",
      header: w("person"),
      sortValue: (r) => r.person,
      cell: (r) => (
        <span className="flex items-center gap-1.5">
          <Avatar name={r.person} size="sm" className="size-5" />
          <span className="flex min-w-0 flex-col">
            <button type="button" onClick={() => onOpen(r.id)} className="truncate text-start text-xs font-medium text-fg hover:underline">
              {r.person}
            </button>
            <span className="text-2xs text-fg-muted">{r.dept}</span>
          </span>
        </span>
      ),
    },
    ...(showWeek ? [{ id: "week", header: w("weekCol"), cell: (r: Week) => weekName(r.week, locale) }] : []),
    {
      id: "state",
      header: w("stateCol"),
      cell: (r) => (
        <span className="flex flex-wrap gap-1">
          <WeekBadge week={r} w={w} />
          {r.late && <Badge tone="danger">{w("late")}</Badge>}
        </span>
      ),
    },
    {
      id: "hours",
      header: w("hours"),
      align: "right",
      mono: true,
      sortValue: (r) => totals(r).worked,
      cell: (r) => (
        <span>
          {hm(totals(r).worked)} <span className="text-fg-muted">/ {hm(totals(r).expected)}</span>
        </span>
      ),
    },
    { id: "billable", header: w("billable"), align: "right", mono: true, cell: (r) => hm(totals(r).billable) },
    {
      id: "overtime",
      header: w("overtime"),
      align: "right",
      mono: true,
      cell: (r) => (totals(r).overtime ? <span className="text-warning-text">{hm(totals(r).overtime)}</span> : "–"),
    },
    { id: "leave", header: w("leave"), align: "right", mono: true, cell: (r) => (totals(r).leave ? hm(totals(r).leave) : "–") },
  ];
}

function PersonWeek({ week, onBack, onChange }: { week: Week; onBack: () => void; onChange: (w: Week) => void }) {
  const { w, locale } = useWords();
  const [returning, setReturning] = useState(false);
  const [comment, setComment] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const t = totals(week);
  const canDecide = week.state === "submitted" && week.approver === ME;
  return (
    <>
      <PageHeader
        title={week.person}
        description={weekName(week.week, locale)}
        meta={<WeekBadge week={week} w={w} />}
        actions={
          <span className="flex flex-wrap gap-1.5">
            <Button variant="ghost" icon={<ArrowLeft />} onClick={onBack}>
              {w("back")}
            </Button>
            {canDecide && (
              <>
                <Button icon={<Undo2 />} onClick={() => setReturning(true)}>
                  {w("sendBack")}
                </Button>
                <Button
                  variant="primary"
                  icon={<Check />}
                  onClick={() => {
                    onChange({ ...week, state: "approved", history: [...week.history, { at: "7 Nov 09:40", text: `Approved by ${ME}` }] });
                    setNote(w("approved", { name: week.person }));
                  }}
                >
                  {w("approve")}
                </Button>
              </>
            )}
          </span>
        }
      />
      {note && <Status>{note}</Status>}
      {t.overtime > 0 && (
        <Callout tone="warning" title={w("overtimeHours", { hours: hm(t.overtime) })} className="mb-2.5">
          {t.by === "weekly" ? w("overWeekly") : w("overDaily")}
        </Callout>
      )}
      <WeekKpis week={week} />
      <Panel title={w("sheet")} flush className="mb-2.5">
        <SheetTable week={week} editable={false} />
      </Panel>
      {week.notes && (
        <Panel title={w("notes")} aria-label={w("notes")} className="mb-2.5">
          <ul className="flex flex-col gap-1 text-xs">
            {week.notes.map((n) => (
              <li key={n.text}>
                <span className="text-fg-muted">{dayLabel(n.day, locale, { day: "numeric", month: "short" })} · </span>
                <span className="text-fg">{n.text}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <History week={week} />
      <Dialog
        open={returning}
        onOpenChange={setReturning}
        title={w("returnTitle", { name: week.person })}
        onSubmit={(e) => {
          e.preventDefault();
          onChange({ ...week, state: "returned", comment, history: [...week.history, { at: "7 Nov 09:41", text: `Sent back by ${ME}` }] });
          setNote(w("returnedTo", { name: week.person, comment }));
          setReturning(false);
        }}
        footer={
          <>
            <Button type="button" onClick={() => setReturning(false)}>
              {w("cancel")}
            </Button>
            <Button type="submit" variant="primary" disabled={!comment.trim()}>
              {w("sendBack")}
            </Button>
          </>
        }
      >
        <TextField label={w("whatToChange")} value={comment} onChange={(e) => setComment(e.target.value)} required />
      </Dialog>
    </>
  );
}

function ApprovePage({ weeks, onOpen, onApproveMany }: { weeks: Week[]; onOpen: (id: string) => void; onApproveMany: () => void }) {
  const { w, locale } = useWords();
  const waiting = weeks.filter((x) => x.state === "submitted" && x.approver === ME);
  const decided = weeks.filter((x) => (x.state === "approved" || x.state === "returned") && x.history.some((h) => h.text.endsWith(ME)));
  const cols = weekColumns(w, locale, onOpen, true);
  return (
    <>
      <PageHeader
        title={w("approveTitle")}
        description={w("approveDetail")}
        actions={
          waiting.some((x) => totals(x).overtime === 0) && (
            <Button icon={<Check />} onClick={onApproveMany}>
              {w("approveNoOvertime")}
            </Button>
          )
        }
      />
      {waiting.length === 0 ? (
        <EmptyState icon={<Inbox />} title={w("nothingWaits")} className="mb-2.5">
          {w("nothingWaitsDetail")}
        </EmptyState>
      ) : (
        <Panel title={w("waiting")} flush className="mb-2.5">
          <DataTable label={w("waiting")} columns={cols} rows={waiting} getRowId={(r) => r.id} minWidth={820} />
        </Panel>
      )}
      <Panel title={w("decided")} description={w("last30")} flush>
        <DataTable label={w("decided")} columns={cols} rows={decided} getRowId={(r) => r.id} minWidth={820} />
      </Panel>
    </>
  );
}

function TeamPage({ weeks, onOpen }: { weeks: Week[]; onOpen: (id: string) => void }) {
  const { w, locale } = useWords();
  const [state, setState] = useState<"all" | WeekState | "late">("all");
  const [depts, setDepts] = useState<string[]>([]);
  const people = [...weeks, MY_WEEKS[1]!];
  const rows = people.filter((p) => (state === "all" || (state === "late" ? p.late : p.state === state)) && (!depts.length || depts.includes(p.dept)));
  const deptNames = [...new Set(people.map((p) => p.dept))];
  return (
    <>
      <PageHeader
        title={w("navTeam")}
        description={w("teamDetail", {
          week: weekName("2026-11-02", locale),
          sent: people.filter((p) => p.state === "submitted" || p.state === "approved").length,
          count: people.length,
        })}
      />
      <div className="mb-2.5">
        <FilterBar onClear={depts.length ? () => setDepts([]) : undefined}>
          <SegmentedControl
            label={w("stateCol")}
            value={state}
            onChange={setState}
            options={[
              { value: "all", label: w("all") },
              { value: "open", label: w("stateOpen") },
              { value: "submitted", label: w("stateSubmitted") },
              { value: "approved", label: w("stateApproved") },
              { value: "late", label: w("late") },
            ]}
          />
          <FacetFilter
            label={w("department")}
            options={deptNames.map((d) => ({ value: d, count: people.filter((p) => p.dept === d).length }))}
            selected={depts}
            onChange={setDepts}
          />
        </FilterBar>
      </div>
      <Panel flush>
        <DataTable label={w("navTeam")} columns={weekColumns(w, locale, onOpen, false)} rows={rows} getRowId={(r) => r.id} minWidth={760} />
      </Panel>
    </>
  );
}

/* ---------------------------------------------------------------- projects */

function ProjectsPage({ projects, onOpen, onAdd, empty }: { projects: Project[]; onOpen: (id: string) => void; onAdd: (p: Project) => void; empty?: boolean }) {
  const { w, locale } = useWords();
  const [status, setStatus] = useState<"active" | "archived" | "all">("active");
  const [customers, setCustomers] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", customer: "", rate: "", budget: "none", amount: "" });
  const [note, setNote] = useState<string | null>(null);
  const list = empty ? [] : projects.filter((p) => status === "all" || p.status === status);
  const rows = list.filter((p) => !customers.length || (p.customer && customers.includes(p.customer)));
  const names = [...new Set(list.map((p) => p.customer).filter((x): x is string => !!x))];
  const active = projects.filter((p) => p.status === "active");
  const cols: Column<Project>[] = [
    {
      id: "name",
      header: w("project"),
      width: "28%",
      sortValue: (p) => p.name,
      cell: (p) => (
        <span className="flex min-w-0 flex-col">
          <button type="button" onClick={() => onOpen(p.id)} className="truncate text-start font-medium text-fg hover:underline">
            {p.name}
          </button>
          <span className="font-mono text-2xs text-fg-muted">{p.code}</span>
        </span>
      ),
    },
    { id: "customer", header: w("customer"), cell: (p) => p.customer ?? <span className="text-fg-muted">–</span> },
    {
      id: "kind",
      header: w("kind"),
      cell: (p) => (
        <span className="flex flex-wrap gap-1">
          <Badge tone={p.billable ? "info" : "neutral"}>{p.billable ? w("billable") : w("notBillable")}</Badge>
          {p.source === "crm" && <Badge tone="neutral">CRM</Badge>}
          {p.status === "archived" && <Badge tone="neutral">{w("archived")}</Badge>}
        </span>
      ),
    },
    { id: "hours", header: w("hours"), align: "right", mono: true, sortValue: (p) => p.minutes, cell: (p) => hm(p.minutes) },
    {
      id: "budget",
      header: w("budget"),
      cell: (p) => (p.budget.minutes ? hoursText(p.budget.minutes, locale) : p.budget.amount ? money(p.budget.amount, locale) : w("noBudget")),
    },
    { id: "used", header: w("used"), sortValue: (p) => budgetUse(p).used ?? -1, cell: (p) => <BudgetBar p={p} label={`${w("used")}: ${p.name}`} /> },
    { id: "amount", header: w("billedAmount"), align: "right", mono: true, cell: (p) => (p.billable ? money(p.amount, locale) : "–") },
  ];
  return (
    <>
      <PageHeader
        title={w("navProjects")}
        description={w("projectsDetail")}
        actions={
          <Button variant="primary" icon={<Plus />} onClick={() => setAdding(true)}>
            {w("newProject")}
          </Button>
        }
      />
      {note && <Status>{note}</Status>}
      {!empty && (
        <KpiGrid minWidth={170} className="mb-2.5">
          <KpiCard label={w("active")} value={String(active.length)} />
          <KpiCard label={w("near")} value={String(active.filter((p) => budgetUse(p).state === "near").length)} tone="warning" />
          <KpiCard label={w("over")} value={String(active.filter((p) => budgetUse(p).state === "over").length)} tone="danger" />
          <KpiCard
            label={w("uninvoiced")}
            value={money(
              active.reduce((n, p) => n + p.uninvoiced, 0),
              locale,
            )}
          />
        </KpiGrid>
      )}
      {empty ? (
        <EmptyState icon={<Briefcase />} title={w("noProjects")}>
          {w("noProjectsDetail")}
        </EmptyState>
      ) : (
        <>
          <div className="mb-2.5">
            <FilterBar onClear={customers.length ? () => setCustomers([]) : undefined}>
              <SegmentedControl
                label={w("stateCol")}
                value={status}
                onChange={setStatus}
                options={[
                  { value: "active", label: w("active") },
                  { value: "archived", label: w("archived") },
                  { value: "all", label: w("all") },
                ]}
              />
              <FacetFilter
                label={w("customer")}
                options={names.map((n) => ({ value: n, count: list.filter((p) => p.customer === n).length }))}
                selected={customers}
                onChange={setCustomers}
              />
            </FilterBar>
          </div>
          <Panel flush>
            <DataTable label={w("navProjects")} columns={cols} rows={rows} getRowId={(p) => p.id} minWidth={900} />
          </Panel>
        </>
      )}
      <Dialog
        open={adding}
        onOpenChange={setAdding}
        title={w("newProject")}
        size="lg"
        onSubmit={(e) => {
          e.preventDefault();
          const amount = Number(form.amount.replace(/\./g, "").replace(",", ".")) || 0;
          onAdd({
            id: `p${projects.length + 1}`,
            code: form.name
              .toLocaleLowerCase("tr")
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
            name: form.name,
            customer: form.customer || null,
            billable: true,
            source: "manual",
            status: "active",
            rate: Number(form.rate) * 100 || 150000,
            budget: form.budget === "hours" ? { minutes: amount * 60 } : form.budget === "amount" ? { amount: amount * 100 } : {},
            minutes: 0,
            amount: 0,
            uninvoiced: 0,
            tasks: [
              { name: "Development", billable: true, minutes: 0 },
              { name: "Meetings", billable: true, minutes: 0 },
            ],
            members: [],
            byPerson: [],
            byMonth: [],
          });
          setNote(w("projectSaved", { name: form.name }));
          setAdding(false);
        }}
        footer={
          <>
            <Button type="button" onClick={() => setAdding(false)}>
              {w("cancel")}
            </Button>
            <Button type="submit" variant="primary" disabled={!form.name.trim()}>
              {w("save")}
            </Button>
          </>
        }
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          <TextField label={w("name")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <SelectField
            label={w("customer")}
            value={form.customer}
            onChange={(e) => setForm({ ...form, customer: e.target.value })}
            options={[{ value: "", label: "–" }, ...["Acme A.Ş.", "Yıldız Mimarlık", "Kaya Eczane", "Avcı Lojistik"].map((c) => ({ value: c, label: c }))]}
          />
          <TextField label={w("rate")} value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} inputMode="decimal" />
          <SelectField
            label={w("budget")}
            value={form.budget}
            onChange={(e) => setForm({ ...form, budget: e.target.value })}
            options={[
              { value: "none", label: w("noBudget") },
              { value: "hours", label: w("budgetHours") },
              { value: "amount", label: w("budgetAmount") },
            ]}
          />
          {form.budget !== "none" && (
            <TextField
              label={form.budget === "hours" ? w("budgetHours") : w("budgetAmount")}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              inputMode="decimal"
            />
          )}
        </div>
      </Dialog>
    </>
  );
}

function ProjectView({ project: p, onBack }: { project: Project; onBack: () => void }) {
  const { w, locale } = useWords();
  const b = budgetUse(p);
  return (
    <>
      <PageHeader
        title={p.name}
        description={[p.customer, p.code].filter(Boolean).join(" · ")}
        meta={b.state !== "none" && <StatusBadge tone={BUDGET_TONE[b.state]}>{w(BUDGET_KEY[b.state])}</StatusBadge>}
        actions={
          <span className="flex flex-wrap gap-1.5">
            <Button variant="ghost" icon={<ArrowLeft />} onClick={onBack}>
              {w("back")}
            </Button>
            <Button icon={<Archive />}>{w("archive")}</Button>
            <Button variant="primary" icon={<Pencil />}>
              {w("change")}
            </Button>
          </span>
        }
      />
      <KpiGrid minWidth={170} className="mb-2.5">
        <KpiCard
          label={w("hours")}
          value={hm(p.minutes)}
          delta={{
            label: w("ofBudget", {
              budget: p.budget.minutes ? hoursText(p.budget.minutes, locale) : p.budget.amount ? money(p.budget.amount, locale) : w("noBudget"),
            }),
            intent: "neutral",
          }}
        />
        <KpiCard label={w("billable")} value={hm(p.tasks.filter((t) => t.billable).reduce((n, t) => n + t.minutes, 0))} />
        <KpiCard
          label={w("billedAmount")}
          value={money(p.amount, locale)}
          delta={{ label: w("notInvoiced", { amount: money(p.uninvoiced, locale) }), intent: "neutral" }}
        />
        <KpiCard
          label={w("spent")}
          value={p.spent ? money(p.spent.total, locale) : "–"}
          delta={{ label: p.spent ? w("fromExpenses", { count: p.spent.count }) : "–", intent: "neutral" }}
        />
      </KpiGrid>
      <div className="mb-2.5 grid gap-2.5 xl:grid-cols-2">
        <Panel title={w("byPerson")} aria-label={w("byPerson")}>
          <BarList label={w("byPerson")} items={p.byPerson.map((r) => ({ id: r.name, label: r.name, value: r.minutes }))} format={(v) => hm(v)} />
        </Panel>
        <Panel title={w("byMonth")} aria-label={w("byMonth")}>
          <BarList
            label={w("byMonth")}
            items={p.byMonth.map((r) => ({ id: r.month, label: monthName(r.month, locale), value: r.minutes }))}
            format={(v) => hm(v)}
          />
        </Panel>
      </div>
      <div className="grid gap-2.5 xl:grid-cols-2">
        <Panel title={w("tasks")} flush>
          <DataTable
            label={w("tasks")}
            rows={p.tasks}
            getRowId={(t) => t.name}
            minWidth={380}
            columns={[
              { id: "name", header: w("task"), cell: (t) => t.name },
              { id: "kind", header: w("kind"), cell: (t) => (t.billable ? w("billable") : w("notBillable")) },
              { id: "hours", header: w("hours"), align: "right", mono: true, cell: (t) => hm(t.minutes) },
            ]}
          />
        </Panel>
        <Panel title={w("members")} description={p.members.length ? w("membersOnly") : undefined} flush>
          <DataTable
            label={w("members")}
            rows={p.members}
            getRowId={(m) => m.email}
            minWidth={380}
            empty={<EmptyState title="–" />}
            columns={[
              { id: "name", header: w("person"), cell: (m) => m.name },
              { id: "rate", header: w("rate"), align: "right", mono: true, cell: (m) => (m.rate ? money(m.rate, locale) : money(p.rate, locale)) },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}

/* --------------------------------------------------------------- customers */

const CUSTOMERS = [
  { id: "c1", name: "Acme A.Ş.", taxId: "1234567890", email: "muhasebe@acme.example", source: "manual", projects: 1 },
  { id: "c2", name: "Yıldız Mimarlık", taxId: null, email: null, source: "crm", projects: 1 },
  { id: "c3", name: "Kaya Eczane", taxId: null, email: "kaya@eczane.example", source: "manual", projects: 1 },
  { id: "c4", name: "Avcı Lojistik", taxId: null, email: null, source: "crm", projects: 1 },
  { id: "c5", name: "Demir Hukuk", taxId: null, email: null, source: "manual", projects: 0 },
] as const;

function CustomersPage() {
  const { w } = useWords();
  return (
    <>
      <PageHeader
        title={w("navCustomers")}
        description={w("customersDetail")}
        actions={
          <Button variant="primary" icon={<Plus />}>
            {w("newCustomer")}
          </Button>
        }
      />
      <Panel flush>
        <DataTable
          label={w("navCustomers")}
          rows={[...CUSTOMERS]}
          getRowId={(c) => c.id}
          minWidth={760}
          columns={[
            { id: "name", header: w("name"), cell: (c) => <span className="font-medium text-fg">{c.name}</span> },
            { id: "taxId", header: w("taxId"), mono: true, cell: (c) => c.taxId ?? "–" },
            { id: "email", header: w("email"), cell: (c) => c.email ?? "–" },
            { id: "from", header: w("from"), cell: (c) => (c.source === "crm" ? <Badge tone="info">CRM</Badge> : w("addedHere")) },
            { id: "projects", header: w("navProjects"), align: "right", mono: true, cell: (c) => c.projects },
            {
              id: "invoices",
              header: "Invoices",
              cell: (c) =>
                c.source === "crm" || c.taxId || c.email ? (
                  <StatusBadge tone="success">{w("invoiceReady")}</StatusBadge>
                ) : (
                  <StatusBadge tone="warning">{w("invoiceNotReady")}</StatusBadge>
                ),
            },
          ]}
        />
      </Panel>
    </>
  );
}

/* ----------------------------------------------------------------- reports */

type By = "project" | "customer" | "person" | "task" | "month";
const REPORT: Record<By, Array<{ id: string; label: string; minutes: number; billable: number; amount: number }>> = {
  project: PROJECTS.filter((p) => p.status === "active").map((p) => ({
    id: p.id,
    label: p.name,
    minutes: p.byMonth.find((m) => m.month === "2026-11")?.minutes ?? 0,
    billable: p.billable ? (p.byMonth.find((m) => m.month === "2026-11")?.minutes ?? 0) : 0,
    amount: p.billable ? ((p.byMonth.find((m) => m.month === "2026-11")?.minutes ?? 0) * p.rate) / 60 : 0,
  })),
  customer: [
    { id: "c1", label: "Acme A.Ş.", minutes: 61 * H, billable: 61 * H, amount: 12200000 },
    { id: "c2", label: "Yıldız Mimarlık", minutes: 32 * H, billable: 32 * H, amount: 5760000 },
    { id: "c3", label: "Kaya Eczane", minutes: 16 * H, billable: 16 * H, amount: 2400000 },
  ],
  person: [
    { id: "ali", label: "Ali Demir", minutes: 72 * H, billable: 64 * H, amount: 12800000 },
    { id: "emily", label: ME, minutes: 58 * H, billable: 48 * H, amount: 11400000 },
    { id: "selin", label: "Selin Aydın", minutes: 40 * H, billable: 40 * H, amount: 7200000 },
    { id: "burak", label: "Burak Şahin", minutes: 36 * H, billable: 36 * H, amount: 6480000 },
  ],
  task: [
    { id: "dev", label: "Development", minutes: 98 * H, billable: 98 * H, amount: 18600000 },
    { id: "meet", label: "Meetings", minutes: 41 * H, billable: 41 * H, amount: 7800000 },
    { id: "admin", label: "Admin", minutes: 51 * H, billable: 0, amount: 0 },
  ],
  month: [
    { id: "2026-09", label: "2026-09", minutes: 640 * H, billable: 512 * H, amount: 94000000 },
    { id: "2026-10", label: "2026-10", minutes: 702 * H, billable: 560 * H, amount: 103200000 },
    { id: "2026-11", label: "2026-11", minutes: 209 * H, billable: 188 * H, amount: 34880000 },
  ],
};

const OVERTIME = [
  { name: "Ali Demir", months: [12, 14, 18, 22, 20, 26, 31, 28, 35, 41, 30], pending: 5, overCap: true },
  { name: "Burak Şahin", months: [4, 0, 6, 8, 2, 0, 5, 9, 12, 10, 4], pending: 0, overCap: false },
  { name: ME, months: [0, 2, 0, 3, 0, 0, 4, 2, 6, 8, 0], pending: 0, overCap: false },
];

function ReportsPage({ initialTab = "hours" }: { initialTab?: "hours" | "overtime" }) {
  const { w, locale } = useWords();
  const [tab, setTab] = useState(initialTab);
  const [by, setBy] = useState<By>("project");
  const [period, setPeriod] = useState("month");
  const rows = REPORT[by];
  const total = rows.reduce((n, r) => n + r.minutes, 0);
  const billable = rows.reduce((n, r) => n + r.billable, 0);
  const label = (r: (typeof rows)[number]) => (by === "month" ? monthName(r.label, locale) : r.label);
  const groups: Record<By, Key> = { project: "project", customer: "customer", person: "person", task: "task", month: "month" };
  return (
    <>
      <PageHeader title={w("navReports")} description={w("reportsDetail")} />
      <Tabs
        label={w("navReports")}
        value={tab}
        onChange={setTab}
        className="mb-2.5"
        items={[
          { value: "hours", label: w("tabHours") },
          { value: "overtime", label: w("tabOvertime") },
        ]}
      />
      {tab === "hours" ? (
        <>
          <div className="mb-2.5 flex flex-wrap items-end gap-2">
            <SegmentedControl
              label={w("period")}
              value={period}
              onChange={setPeriod}
              options={[
                { value: "month", label: w("thisMonth") },
                { value: "last", label: w("lastMonth") },
                { value: "quarter", label: w("threeMonths") },
                { value: "year", label: w("thisYear") },
              ]}
            />
          </div>
          <KpiGrid minWidth={170} className="mb-2.5">
            <KpiCard label={w("hours")} value={hm(total)} delta={{ label: w("approvedHours", { hours: hm(Math.round(total * 0.8)) }), intent: "neutral" }} />
            <KpiCard
              label={w("billable")}
              value={hm(billable)}
              delta={{ label: w("share", { percent: Math.round((billable / total) * 100) }), intent: "neutral" }}
            />
            <KpiCard
              label={w("billedAmount")}
              value={money(
                rows.reduce((n, r) => n + r.amount, 0),
                locale,
              )}
            />
          </KpiGrid>
          <div className="mb-2.5 grid gap-2.5 xl:grid-cols-[minmax(0,1fr)_320px]">
            <Panel
              title={w(groups[by])}
              actions={
                <SegmentedControl
                  label={w("groupBy")}
                  value={by}
                  onChange={setBy}
                  size="sm"
                  options={(["project", "customer", "person", "task", "month"] as const).map((v) => ({ value: v, label: w(groups[v]) }))}
                />
              }
            >
              <BarList
                label={`${w("hours")}: ${w(groups[by])}`}
                items={rows.map((r) => ({ id: r.id, label: label(r), value: r.minutes }))}
                format={(v) => hm(v)}
              />
            </Panel>
            <Panel title={w("billableSplit")}>
              <DonutChart
                label={w("billableSplit")}
                slices={[
                  { id: "billable", name: w("billable"), value: billable },
                  { id: "other", name: w("notBillable"), value: total - billable },
                ]}
                format={(v) => hm(v)}
              />
            </Panel>
          </div>
        </>
      ) : (
        <>
          <p className="mb-2.5 text-xs text-fg-muted">{w("capNote", { hours: "270:00" })}</p>
          <Panel flush>
            <DataTable
              label={w("overtimeTable")}
              rows={OVERTIME}
              getRowId={(p) => p.name}
              minWidth={1000}
              columns={[
                {
                  id: "name",
                  header: w("person"),
                  cell: (p) => (
                    <span className="flex items-center gap-1.5">
                      {p.name}
                      {p.overCap && <Badge tone="danger">{w("overCap")}</Badge>}
                    </span>
                  ),
                },
                ...p11().map((m, i) => ({
                  id: m,
                  header: dayLabel(`${m}-15`, locale, { month: "short" }),
                  align: "right" as const,
                  mono: true,
                  cell: (p: (typeof OVERTIME)[number]) =>
                    p.months[i] ? (
                      <span>
                        {hm(p.months[i]! * H)}
                        {i === 10 && p.pending ? <span className="text-fg-muted">+{hm(p.pending * H)}</span> : null}
                      </span>
                    ) : (
                      "–"
                    ),
                })),
                { id: "total", header: w("year"), align: "right", mono: true, cell: (p) => <strong>{hm(p.months.reduce((a, b) => a + b, 0) * H)}</strong> },
              ]}
            />
          </Panel>
        </>
      )}
    </>
  );
}
const p11 = () => Array.from({ length: 11 }, (_, i) => `2026-${String(i + 1).padStart(2, "0")}`);

/* ----------------------------------------------------------------- billing */

const BILLING = [
  {
    id: "c1",
    customer: "Acme A.Ş.",
    invoiceable: true,
    projects: "Acme rollout",
    ready: { minutes: 49 * H, amount: 9800000 },
    waiting: { minutes: 12 * H, amount: 2400000 },
    sent: 48000000,
  },
  {
    id: "c2",
    customer: "Yıldız Mimarlık",
    invoiceable: true,
    projects: "Yıldız office move",
    ready: { minutes: 12 * H, amount: 2160000 },
    waiting: { minutes: 20 * H, amount: 3600000 },
    sent: 4680000,
  },
  {
    id: "c3",
    customer: "Kaya Eczane",
    invoiceable: true,
    projects: "Kaya Eczane support",
    ready: { minutes: 0, amount: 0 },
    waiting: { minutes: 16 * H, amount: 2400000 },
    sent: 4500000,
  },
  {
    id: "none",
    customer: null,
    invoiceable: false,
    projects: "Website relaunch",
    ready: { minutes: 12 * H, amount: 1800000 },
    waiting: { minutes: 0, amount: 0 },
    sent: 0,
  },
];

function BillingPage() {
  const { w, locale } = useWords();
  const [rows, setRows] = useState(BILLING);
  const [note, setNote] = useState<string | null>(null);
  const sendable = rows.filter((r) => r.customer && r.ready.minutes > 0);
  const ready = sendable.reduce((n, r) => n + r.ready.amount, 0);
  const send = (ids: string[]) => {
    setRows((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, sent: r.sent + r.ready.amount, ready: { minutes: 0, amount: 0 } } : r)));
    setNote(w("sentToInvoices", { count: ids.length * 14 }));
  };
  return (
    <>
      <PageHeader
        title={w("navBilling")}
        description={w("billingDetail")}
        actions={
          <Button variant="primary" icon={<Send />} disabled={ready === 0} onClick={() => send(sendable.map((r) => r.id))}>
            {w("sendAll", { amount: money(ready, locale) })}
          </Button>
        }
      />
      <div className="mb-2.5 w-56">
        <SelectField
          label={w("month")}
          defaultValue="2026-11"
          options={[
            { value: "2026-11", label: monthName("2026-11", locale) },
            { value: "2026-10", label: monthName("2026-10", locale) },
          ]}
        />
      </div>
      {note && <Status>{note}</Status>}
      <KpiGrid minWidth={170} className="mb-2.5">
        <KpiCard label={w("ready")} value={money(ready, locale)} />
        <KpiCard
          label={w("stateSubmitted")}
          value={money(
            rows.reduce((n, r) => n + r.waiting.amount, 0),
            locale,
          )}
          tone="warning"
        />
        <KpiCard
          label={w("sentCol")}
          value={money(
            rows.reduce((n, r) => n + r.sent, 0),
            locale,
          )}
        />
      </KpiGrid>
      <Panel flush>
        <DataTable
          label={w("byCustomer")}
          rows={rows}
          getRowId={(r) => r.id}
          minWidth={860}
          columns={[
            {
              id: "customer",
              header: w("customer"),
              cell: (r) => (
                <span className="flex flex-col">
                  <span className="text-sm text-fg">{r.customer ?? "–"}</span>
                  <span className="text-2xs text-fg-muted">{r.projects}</span>
                </span>
              ),
            },
            { id: "ready", header: w("ready"), align: "right", mono: true, cell: (r) => `${money(r.ready.amount, locale)} · ${hm(r.ready.minutes)}` },
            {
              id: "waiting",
              header: w("stateSubmitted"),
              align: "right",
              mono: true,
              cell: (r) => (r.waiting.minutes ? `${money(r.waiting.amount, locale)} · ${hm(r.waiting.minutes)}` : "–"),
            },
            { id: "sent", header: w("sentCol"), align: "right", mono: true, cell: (r) => (r.sent ? money(r.sent, locale) : "–") },
            {
              id: "action",
              header: "",
              align: "right",
              cell: (r) =>
                !r.customer ? (
                  <StatusBadge tone="warning">{w("setCustomer")}</StatusBadge>
                ) : r.ready.minutes > 0 ? (
                  <Button size="xs" onClick={() => send([r.id])}>
                    {w("send")}
                  </Button>
                ) : null,
            },
          ]}
        />
      </Panel>
    </>
  );
}

/* ------------------------------------------------------------------ months */

const MONTHS = [
  { month: "2026-11", minutes: 209 * H, approved: 4, waiting: 3, open: 2, locked: null },
  { month: "2026-10", minutes: 702 * H, approved: 22, waiting: 0, open: 1, locked: null },
  { month: "2026-09", minutes: 640 * H, approved: 21, waiting: 0, open: 0, locked: { reason: "payroll", by: "Payroll", at: "3 Oct 10:12" } },
  { month: "2026-08", minutes: 512 * H, approved: 18, waiting: 0, open: 0, locked: { reason: "auto", by: "Time", at: "11 Sep 00:00" } },
  { month: "2026-07", minutes: 655 * H, approved: 23, waiting: 0, open: 0, locked: { reason: "manual", by: "Fatma Şen", at: "4 Aug 16:30" } },
] as Array<{
  month: string;
  minutes: number;
  approved: number;
  waiting: number;
  open: number;
  locked: { reason: "payroll" | "manual" | "auto"; by: string; at: string } | null;
}>;

function MonthsPage() {
  const { w, locale } = useWords();
  const [rows, setRows] = useState(MONTHS);
  const [note, setNote] = useState<string | null>(null);
  const reason = { payroll: ["success", "byPayroll"], manual: ["info", "byHand"], auto: ["neutral", "byItself"] } as const;
  return (
    <>
      <PageHeader title={w("navMonths")} description={w("monthsDetail")} />
      {note && <Status>{note}</Status>}
      <Panel flush>
        <DataTable
          label={w("navMonths")}
          rows={rows}
          getRowId={(m) => m.month}
          minWidth={760}
          columns={[
            { id: "month", header: w("month"), cell: (m) => monthName(m.month, locale) },
            { id: "hours", header: w("hours"), align: "right", mono: true, cell: (m) => hm(m.minutes) },
            {
              id: "weeks",
              header: w("weeks"),
              cell: (m) => (
                <span className="flex flex-wrap gap-1">
                  {m.approved > 0 && <Badge tone="success">{w("nApproved", { count: m.approved })}</Badge>}
                  {m.waiting > 0 && <Badge tone="warning">{w("nWaiting", { count: m.waiting })}</Badge>}
                  {m.open > 0 && <Badge tone="neutral">{w("nOpen", { count: m.open })}</Badge>}
                </span>
              ),
            },
            {
              id: "lock",
              header: w("lockCol"),
              cell: (m) =>
                m.locked ? (
                  <span className="flex flex-col">
                    <StatusBadge tone={reason[m.locked.reason][0]}>{w(reason[m.locked.reason][1])}</StatusBadge>
                    <span className="text-2xs text-fg-muted">
                      {m.locked.by}, {m.locked.at}
                    </span>
                  </span>
                ) : (
                  <span className="text-xs text-fg-muted">{w("unlocked")}</span>
                ),
            },
            {
              id: "action",
              header: "",
              align: "right",
              cell: (m) =>
                m.locked ? (
                  <Button size="xs" variant="ghost" icon={<LockOpen />}>
                    {w("unlock")}
                  </Button>
                ) : (
                  <Button
                    size="xs"
                    icon={<Lock />}
                    onClick={() => {
                      setRows((rs) => rs.map((x) => (x.month === m.month ? { ...x, locked: { reason: "manual", by: ME, at: "16 Nov 10:05" } } : x)));
                      setNote(w("lockedNow", { month: monthName(m.month, locale) }));
                    }}
                  >
                    {w("lockIt")}
                  </Button>
                ),
            },
          ]}
        />
      </Panel>
    </>
  );
}

/* ---------------------------------------------------------------- transfer */

function TransferPage() {
  const { w } = useWords();
  const [file, setFile] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  return (
    <>
      <PageHeader title={w("navTransfer")} description={w("transferDetail")} />
      {note && <Status>{note}</Status>}
      <div className="grid gap-2.5 xl:grid-cols-2">
        <Panel title={w("export")} description={w("exportDetail")} aria-label={w("export")}>
          <div className="mb-2.5 grid gap-2.5 sm:grid-cols-2">
            <TextField label={w("from")} type="date" defaultValue="2026-11-01" />
            <TextField label={w("to")} type="date" defaultValue="2026-11-30" />
          </div>
          <Button variant="ghost" icon={<FileDown />} onClick={() => setNote(w("download", { name: "time-2026-11-01-to-2026-11-30.csv" }))}>
            {w("download", { name: "time-2026-11-01-to-2026-11-30.csv" })}
          </Button>
        </Panel>
        <Panel title={w("import")} description={w("importDetail")} aria-label={w("import")}>
          <div className="mb-2.5 flex flex-wrap items-center gap-2">
            <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-line-strong bg-surface px-2.5 text-sm font-medium text-fg hover:bg-subtle">
              <FileUp aria-hidden className="size-3.5" />
              {file ?? w("chooseCsv")}
              <input
                type="file"
                accept=".csv,text/csv"
                aria-label={w("chooseCsv")}
                className="sr-only"
                onChange={(e) => {
                  setFile(e.target.files?.[0]?.name ?? null);
                  setChecked(false);
                }}
              />
            </label>
            <Button disabled={!file} onClick={() => setChecked(true)}>
              {w("check")}
            </Button>
            <Button
              variant="primary"
              disabled={!checked}
              onClick={() => {
                setNote(w("imported", { count: 212, duplicates: 4, skipped: 2 }));
                setFile(null);
                setChecked(false);
              }}
            >
              {w("importIt", { count: checked ? 212 : 0 })}
            </Button>
          </div>
          {checked && (
            <div aria-label={w("preview")} className="mb-2.5 text-xs">
              <p className="mb-1 text-fg">{w("wouldAdd", { count: 212, duplicates: 4, skipped: 2 })}</p>
              <ul className="flex flex-col gap-0.5 text-danger-text">
                <li>Line 88: project: Old intranet is not a project.</li>
                <li>Line 141: the hours 25 are not a time from 1 minute to 24 hours.</li>
              </ul>
            </div>
          )}
          <pre className="m-0 overflow-x-auto rounded-md bg-canvas px-2.5 py-2 font-mono text-2xs text-fg">{`date;email;project;task;hours;note;billable
2026-11-02;ali@example.com;acme-rollout;Development;1,5;Wireframes;yes`}</pre>
        </Panel>
      </div>
    </>
  );
}

/* ------------------------------------------------------------ integrations */

function IntegrationsPage() {
  const { w } = useWords();
  const links: Array<{ name: string; detail: string; state: "ok" | "failing" | "off"; lines: string[] }> = [
    {
      name: "HR",
      detail: "People, their managers, leave and public holidays.",
      state: "ok",
      lines: ["http://hr:8080", "48 people, 15 holidays", "Last read 16 Nov 10:15"],
    },
    {
      name: "CRM",
      detail: "Customers from companies, and a project for each won deal.",
      state: "ok",
      lines: ["http://crm:8080", "4 customers, 2 projects", "Last read 16 Nov 10:00"],
    },
    {
      name: "Invoices",
      detail: "Approved billable hours, sent as billable items.",
      state: "failing",
      lines: ["http://invoices:8080", "31 entries ready to send", "Invoices answered 503"],
    },
    { name: "Expenses", detail: "What was spent on each project.", state: "off", lines: [] },
  ];
  const tone = { ok: "success", failing: "danger", off: "neutral" } as const;
  const label = { ok: "working", failing: "failing", off: "notLinked" } as const;
  return (
    <>
      <PageHeader title="Integrations" description={w("integrationsDetail")} />
      <div className="grid gap-2.5 xl:grid-cols-2">
        {links.map((l) => (
          <Panel
            key={l.name}
            title={l.name}
            description={l.detail}
            aria-label={l.name}
            actions={<StatusBadge tone={tone[l.state]}>{w(label[l.state])}</StatusBadge>}
          >
            {l.lines.length ? (
              <div className="flex flex-col gap-1 text-xs text-fg-muted">
                <span className="font-mono text-fg">{l.lines[0]}</span>
                <span>{l.lines[1]}</span>
                <span className={l.state === "failing" ? "text-danger-text" : undefined}>{l.lines[2]}</span>
              </div>
            ) : (
              <pre className="m-0 overflow-x-auto rounded-md bg-canvas px-2.5 py-2 font-mono text-2xs text-fg">{`expenses:
  url: http://expenses:8080
  token: TIME_EXPENSES_TOKEN`}</pre>
            )}
          </Panel>
        ))}
        <Panel title="Payroll" description="Payroll reads the month's approved hours, overtime and holiday work, and locks the month it ran.">
          <pre className="m-0 overflow-x-auto rounded-md bg-canvas px-2.5 py-2 font-mono text-2xs text-fg">{`GET https://time.example.com/api/v1/payroll?month=2026-10
POST https://time.example.com/api/v1/payroll/2026-10/lock`}</pre>
        </Panel>
        <Panel title="Projects for Expenses" description="Expenses reads the projects, by their code, to charge expenses to them.">
          <pre className="m-0 overflow-x-auto rounded-md bg-canvas px-2.5 py-2 font-mono text-2xs text-fg">
            GET https://time.example.com/api/v1/projects?status=all
          </pre>
        </Panel>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- settings */

const YAML = `time_zone: Europe/Istanbul
week: { starts: monday, working_days: [mon, tue, wed, thu, fri], day: 9h }
timer: { round_to: 15m, max: 12h }
overtime:
  weekly: 45h
  daily: 11h
  rate: 150%
  holiday_rate: 200%
  yearly_cap: 270h
  departments:
    support: { weekly: 40h }
approvals: { fallback: [ops@example.com], late_after: 3d }
locking: { after: 10d }
billing:
  rate: 1500
  kdv: 20%
  people: { emily@example.com: 1800 }
tasks: [Development, Meetings, Support, { name: Internal, billable: false }]
hr: { url: http://hr:8080, token: TIME_HR_TOKEN, every: 15m }
crm: { url: http://crm:8080, token: TIME_CRM_TOKEN, projects: won_deals }
invoices: { url: http://invoices:8080, token: TIME_INVOICES_TOKEN, send: manual }`;

function SettingsPage() {
  return (
    <FileSettingsPage
      product="time"
      file="time.yaml"
      applied="yesterday"
      yaml={YAML}
      groups={[
        {
          title: "The week",
          items: [
            { label: "Working days", value: "Mon, Tue, Wed, Thu, Fri", path: "week.working_days" },
            { label: "A working day", value: "9:00; a day of leave counts this much", path: "week.day" },
            { label: "Timer", value: "Rounded up to 15 minutes, stops after 12:00", path: "timer" },
          ],
        },
        {
          title: "Overtime",
          description:
            "Over the weekly limit, or over the daily limit on each day, whichever is more. Working-time law decides overtime; these rules are yours to set.",
          items: [
            { label: "Everyone", value: "45:00 a week, 11:00 a day", path: "overtime" },
            { label: "Customer Support", value: "40:00 a week, 11:00 a day", path: "overtime.departments.support" },
            { label: "Paid at", value: "150%, holidays 200%", path: "overtime.rate" },
            { label: "Yearly cap", value: "270:00", path: "overtime.yearly_cap" },
          ],
        },
        {
          title: "Approvals and locking",
          items: [
            { label: "Who approves", value: "The manager, else ops@example.com, or an editor", path: "approvals.fallback" },
            { label: "Late after", value: "3 days", path: "approvals.late_after" },
            { label: "Locking", value: "When Payroll runs the month, or 10 days after it ends", path: "locking.after" },
          ],
        },
        {
          title: "Billing",
          items: [
            { label: "Rate an hour", value: "1,500.00 TL; emily@example.com 1,800.00 TL", path: "billing" },
            { label: "KDV", value: "20%", path: "billing.kdv" },
          ],
        },
      ]}
    />
  );
}

/* --------------------------------------------------------------------- app */

function TimeApp({
  initial,
  open,
  states = {},
}: {
  initial: string;
  open?: string;
  states?: { emptyWeek?: boolean; nothingToApprove?: boolean; noProjects?: boolean; reportsTab?: "hours" | "overtime"; week?: number };
}) {
  const { w } = useWords();
  const [team, setTeam] = useState(() =>
    states.nothingToApprove ? TEAM_WEEKS.map((x) => (x.state === "submitted" ? { ...x, state: "approved" as const } : x)) : TEAM_WEEKS,
  );
  const [projects, setProjects] = useState(PROJECTS);
  const [opened, setOpened] = useState<Record<string, string | undefined>>(open ? { [initial]: open } : {});
  const openOn = (page: string) => (id: string) => setOpened((o) => ({ ...o, [page]: id }));
  const back = (page: string) => () => setOpened((o) => ({ ...o, [page]: undefined }));
  const changeWeek = (x: Week) => setTeam((ts) => ts.map((t) => (t.id === x.id ? x : t)));
  const personPage = (page: "approve" | "team", list: () => ReactNode) => () => {
    const week = team.find((x) => x.id === opened[page]);
    return week ? <PersonWeek key={week.id} week={week} onBack={back(page)} onChange={changeWeek} /> : list();
  };
  const waitingCount = team.filter((x) => x.state === "submitted" && x.approver === ME).length;
  const nav = [
    { id: "week", label: w("navWeek"), icon: CalendarDays },
    { id: "approve", label: w("navApprove"), icon: Inbox, count: waitingCount || undefined },
    { id: "team", label: w("navTeam"), icon: UsersRound },
    { id: "projects", label: w("navProjects"), icon: Briefcase, count: 2 },
    { id: "customers", label: w("navCustomers"), icon: Building2 },
    { id: "reports", label: w("navReports"), icon: ChartColumn },
    { id: "billing", label: w("navBilling"), icon: ReceiptText },
    { id: "months", label: w("navMonths"), icon: Lock },
    { id: "transfer", label: w("navTransfer"), icon: ArrowLeftRight },
  ];
  const pages: PageMap = {
    week: () => <MyWeekPage empty={states.emptyWeek} initial={states.week} />,
    approve: personPage("approve", () => (
      <ApprovePage
        weeks={team}
        onOpen={openOn("approve")}
        onApproveMany={() =>
          setTeam((ts) =>
            ts.map((x) =>
              x.state === "submitted" && x.approver === ME && totals(x).overtime === 0
                ? { ...x, state: "approved", history: [...x.history, { at: "7 Nov 09:50", text: `Approved by ${ME}` }] }
                : x,
            ),
          )
        }
      />
    )),
    team: personPage("team", () => <TeamPage weeks={team} onOpen={openOn("team")} />),
    projects: () => {
      const p = projects.find((x) => x.id === opened.projects);
      return p ? (
        <ProjectView project={p} onBack={back("projects")} />
      ) : (
        <ProjectsPage projects={projects} onOpen={openOn("projects")} onAdd={(x) => setProjects((ps) => [...ps, x])} empty={states.noProjects} />
      );
    },
    customers: () => <CustomersPage />,
    reports: () => <ReportsPage initialTab={states.reportsTab} />,
    billing: () => <BillingPage />,
    months: () => <MonthsPage />,
    transfer: () => <TransferPage />,
    integrations: () => <IntegrationsPage />,
    settings: () => <SettingsPage />,
  };
  return <ProductApp product="time" nav={nav} pages={pages} initial={initial} />;
}

const app = (initial: string, open?: string, states?: Parameters<typeof TimeApp>[0]["states"]): Story => ({
  render: () => <TimeApp initial={initial} open={open} states={states} />,
});

/** A page while its data loads, and when it could not be loaded. */
function LoadState({ failed }: { failed?: boolean }) {
  const { w } = useWords();
  const nav = [
    { id: "week", label: w("navWeek"), icon: CalendarDays },
    { id: "projects", label: w("navProjects"), icon: Briefcase },
  ];
  const page = () =>
    failed ? (
      <>
        <PageHeader title={w("navWeek")} />
        <Callout tone="danger" title={w("loadFailed")}>
          <Button size="sm">{w("retry")}</Button>
        </Callout>
      </>
    ) : (
      <PageHeader title={w("navWeek")} description={w("loading")} />
    );
  return <ProductApp product="time" nav={nav} pages={{ week: page, projects: page }} initial="week" />;
}

/* ----------------------------------------------------------------- stories */

export const MyWeek: Story = {
  name: "My week",
  ...app("week"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const sheet = c.getByRole("table", { name: "Week" });
    await expect(
      within(sheet)
        .getByRole("rowheader", { name: /Yıldız office move/ })
        .closest("tr"),
    ).toHaveTextContent("12:00");
    await expect(c.getByRole("table", { name: "Week" })).toHaveTextContent("Annual leave");
    const cell = c.getByRole("textbox", { name: /Yıldız office move Analysis Fri/ });
    await userEvent.type(cell, "4:30");
    await userEvent.tab();
    await expect(
      within(sheet)
        .getByRole("rowheader", { name: /Yıldız office move/ })
        .closest("tr"),
    ).toHaveTextContent("16:30");
    await userEvent.click(c.getByRole("button", { name: "Send for approval" }));
    await expect(c.getByRole("status")).toHaveTextContent("Sent. Murat Aksoy is asked to approve it.");
    await expect(c.getByRole("heading", { level: 1 }).parentElement).toHaveTextContent("Waiting for approval");
    blur(canvasElement);
  },
};

export const Timer: Story = {
  name: "Stop the timer",
  ...app("week"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const timer = c.getByRole("region", { name: "Timer" });
    await expect(timer).toHaveTextContent("Release notes for 2.4");
    await userEvent.click(within(timer).getByRole("button", { name: "Stop" }));
    await expect(
      within(c.getByRole("table", { name: "Week" }))
        .getByRole("rowheader", { name: /Acme rollout Development/ })
        .closest("tr"),
    ).toHaveTextContent("17:15");
    await expect(within(timer).getByRole("button", { name: "Start" })).toBeInTheDocument();
  },
};

export const WeekWithHolidays: Story = {
  name: "A week with holidays",
  ...app("week", undefined, { week: 0 }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("table", { name: "Week" })).toHaveTextContent("Republic Day");
    await expect(c.getByText("2:15 worked on holidays")).toBeInTheDocument();
    await expect(c.getByRole("heading", { level: 1 }).parentElement).toHaveTextContent("Approved");
  },
};

export const EmptyWeek: Story = {
  name: "An empty week",
  ...app("week", undefined, { emptyWeek: true }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("table", { name: "Week" })).toHaveTextContent("No time this week.");
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Project" }), "p1");
    await userEvent.click(c.getByRole("button", { name: "Add a row" }));
    await expect(rowsOf(c.getByRole("table", { name: "Week" }))).toHaveLength(4);
  },
};

export const ToApprove: Story = {
  name: "To approve",
  ...app("approve"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "Waiting for you" });
    await expect(rowsOf(table)).toHaveLength(3);
    await expect(within(table).getByText("Ali Demir").closest("tr")).toHaveTextContent("5:00");
    await userEvent.click(c.getByRole("button", { name: "Approve the weeks without overtime" }));
    await expect(rowsOf(c.getByRole("table", { name: "Waiting for you" }))).toHaveLength(1);
  },
};

export const ApproveWeek: Story = {
  name: "Approve a week",
  ...app("approve", "w-ali"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("5:00 overtime")).toBeInTheDocument();
    await expect(c.getByRole("region", { name: "Notes" })).toHaveTextContent("Release 2.4 cut-over");
    await userEvent.click(c.getByRole("button", { name: "Approve" }));
    await expect(c.getByText("Approved. Ali Demir's hours go to Payroll and Invoices.")).toHaveAttribute("role", "status");
    await userEvent.click(c.getByRole("button", { name: "Back" }));
    await expect(rowsOf(c.getByRole("table", { name: "Waiting for you" }))).toHaveLength(2);
    blur(canvasElement);
  },
};

export const SendBack: Story = {
  name: "Send a week back",
  ...app("approve", "w-selin"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Send back" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "Send the week back to Selin Aydın" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "What to change" }), "Wednesday's training was on Acme rollout");
    await userEvent.click(dialog.getByRole("button", { name: "Send back" }));
    await expect(c.getByRole("status")).toHaveTextContent("Sent back to Selin Aydın: Wednesday's training was on Acme rollout");
    await expect(c.getByRole("heading", { level: 1 }).parentElement).toHaveTextContent("Sent back");
  },
};

export const NothingToApprove: Story = {
  name: "Nothing to approve",
  ...app("approve", undefined, { nothingToApprove: true }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Nothing waits for you")).toBeInTheDocument();
  },
};

export const Team: Story = {
  ...app("team"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "Team" });
    await expect(rowsOf(table)).toHaveLength(7);
    await userEvent.click(c.getByRole("radio", { name: "Late" }));
    await expect(rowsOf(table)).toHaveLength(1);
    await expect(table).toHaveTextContent("Mert Kaya");
    blur(canvasElement);
  },
};

export const Projects: Story = {
  ...app("projects"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "Projects" });
    await expect(rowsOf(table)).toHaveLength(5);
    await expect(c.getByRole("meter", { name: "Used: Kaya Eczane support" })).toHaveAttribute("aria-valuenow", "115");
    await userEvent.click(c.getByRole("button", { name: "New project" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "New project" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "Name" }), "Demir Hukuk portal");
    await userEvent.selectOptions(dialog.getByRole("combobox", { name: "Budget" }), "hours");
    await userEvent.type(dialog.getByRole("textbox", { name: "Hours" }), "120");
    await userEvent.click(dialog.getByRole("button", { name: "Save" }));
    await expect(c.getByRole("status")).toHaveTextContent("Demir Hukuk portal added.");
    await expect(rowsOf(table)).toHaveLength(6);
    blur(canvasElement);
  },
};

export const Project: Story = {
  name: "A project",
  ...app("projects", "p1"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { level: 1, name: "Acme rollout" })).toBeInTheDocument();
    await expect(c.getByRole("list", { name: "Hours by person" })).toHaveTextContent("Ali Demir");
    await expect(c.getByRole("table", { name: "Members" })).toHaveTextContent("2,500.00 TL");
  },
};

export const NoProjects: Story = {
  name: "No projects yet",
  ...app("projects", undefined, { noProjects: true }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No projects yet")).toBeInTheDocument();
  },
};

export const Customers: Story = {
  ...app("customers"),
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole("table", { name: "Customers" });
    await expect(within(table).getByText("Demir Hukuk").closest("tr")).toHaveTextContent("Needs a tax number or email");
  },
};

export const Reports: Story = {
  ...app("reports"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("list", { name: "Hours: Project" })).toHaveTextContent("Internal");
    await userEvent.click(c.getByRole("radio", { name: "Person" }));
    await expect(c.getByRole("list", { name: "Hours: Person" })).toHaveTextContent("Ali Demir");
    blur(canvasElement);
  },
};

export const Overtime: Story = {
  ...app("reports", undefined, { reportsTab: "overtime" }),
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole("table", { name: "Overtime by person and month" });
    await expect(within(table).getByText("Ali Demir").closest("tr")).toHaveTextContent("Over the yearly cap");
  },
};

export const Billing: Story = {
  ...app("billing"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "Billable hours by customer" });
    await expect(within(table).getByText("Website relaunch").closest("tr")).toHaveTextContent("Give the project a customer");
    await userEvent.click(c.getByRole("button", { name: "Send 119,600.00 TL to Invoices" }));
    await expect(c.getByRole("status")).toHaveTextContent("28 entries sent to Invoices.");
  },
};

export const Months: Story = {
  ...app("months"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "Months" });
    await expect(within(table).getByText("September 2026").closest("tr")).toHaveTextContent("Payroll ran it");
    await userEvent.click(within(within(table).getByText("October 2026").closest("tr")!).getByRole("button", { name: "Lock" }));
    await expect(c.getByRole("status")).toHaveTextContent("October 2026 is locked.");
  },
};

export const ImportAndExport: Story = {
  name: "Import and export",
  ...app("transfer"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.upload(c.getByLabelText("Choose a CSV"), new File(["date,email,project,hours\n"], "toggl-2026-10.csv", { type: "text/csv" }));
    await userEvent.click(c.getByRole("button", { name: "Check" }));
    await expect(c.getByLabelText("What the import does")).toHaveTextContent("212 to add, 4 imported before, 2 with a problem.");
    await userEvent.click(c.getByRole("button", { name: "Import 212 entries" }));
    await expect(c.getByRole("status")).toHaveTextContent("Imported: 212 added");
  },
};

export const Integrations: Story = {
  ...app("integrations"),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("region", { name: "Invoices" })).toHaveTextContent("Failing");
  },
};

export const Settings: Story = {
  ...app("settings"),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText("time.yaml as applied")).toHaveTextContent("yearly_cap: 270h");
  },
};

export const Loading: Story = { render: () => <LoadState /> };

export const LoadFailed: Story = {
  name: "Could not load",
  render: () => <LoadState failed />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Could not load this. Try again in a moment.")).toBeInTheDocument();
  },
};

export const MyWeekTurkish: Story = {
  name: "My week, in Turkish",
  globals: { locale: "tr" },
  ...app("week"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { level: 1, name: "Haftam" })).toBeInTheDocument();
    await expect(c.getByRole("table", { name: "Hafta" })).toHaveTextContent("Yıllık izin");
    await expect(c.getByRole("button", { name: "Onaya gönder" })).toBeInTheDocument();
  },
};

export const ToApproveGerman: Story = {
  name: "To approve, in German",
  globals: { locale: "de" },
  ...app("approve", "w-ali"),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("5:00 Überstunden")).toBeInTheDocument();
    await expect(c.getByRole("button", { name: "Genehmigen" })).toBeInTheDocument();
  },
};

export const ProjectsTurkish: Story = {
  name: "Projects, in Turkish",
  globals: { locale: "tr" },
  ...app("projects"),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Yeni proje" })).toBeInTheDocument();
  },
};

export const BillingGerman: Story = {
  name: "Billing, in German",
  globals: { locale: "de" },
  ...app("billing"),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("table", { name: "Abrechenbare Stunden nach Kunde" })).toBeInTheDocument();
  },
};
