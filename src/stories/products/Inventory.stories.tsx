import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Archive,
  ArrowLeft,
  ArrowLeftRight,
  Boxes,
  Camera,
  CameraOff,
  ChartColumn,
  Check,
  ClipboardList,
  FileDown,
  FileUp,
  Inbox,
  MapPin,
  PackageSearch,
  Pencil,
  Plus,
  Printer,
  ScanLine,
  Send,
  ShoppingCart,
  Tag,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { ProductApp, type PageMap } from "../ProductFrame";
import { FileSettingsPage } from "../shared/FileSettings";
import { PageHeader } from "../../components/PageHeader";
import { Button, IconButton } from "../../components/Button";
import { Callout } from "../../components/Callout";
import { KpiCard, KpiGrid } from "../../components/Kpi";
import { Panel } from "../../components/Panel";
import { SearchInput, SelectField, TextField } from "../../components/Controls";
import { FilterBar } from "../../components/Filters";
import { SegmentedControl } from "../../components/SegmentedControl";
import { Tabs } from "../../components/Tabs";
import { DataTable, type Column } from "../../components/DataTable";
import { Badge, StatusBadge } from "../../components/Badge";
import { Dialog } from "../../components/Dialog";
import { EmptyState } from "../../components/EmptyState";
import { BarList } from "../../charts/BarList";
import { useBrand } from "../../components/BrandProvider";
import type { Locale } from "../../lib/i18n";
import type { Tone } from "../../tokens/levels";

// Inventory keeps what is in stock, by product, warehouse and location, with lots and serial numbers. Stock changes only
// through a movement with a reason, and a mistake is put right by reversing it: nothing in the ledger is edited. Counts are
// done on the phone, line by line or by scanning, without seeing what the stock says; a count's differences, and
// adjustments worth more than inventory.yaml allows, wait for someone else's approval. Sales on issued invoices take goods
// out, and what Purchasing receives comes in, each line once; a line whose product is not known waits on Integrations.

const meta = {
  title: "Products/Inventory",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/* ------------------------------------------------------------------ words */

// The product's own words, under the keys of its message files.
const EN = {
  loading: "Loading…",
  loadFailed: "Could not load this. Try again in a moment.",
  "nav.stock": "Stock",
  "nav.moves": "Movements",
  "nav.scan": "Scan",
  "nav.counts": "Counts",
  "nav.approvals": "To approve",
  "nav.reorder": "Reorder",
  "nav.reports": "Reports",
  "nav.labels": "Labels",
  "nav.transfer": "Import and export",
  "common.back": "Back",
  "common.cancel": "Cancel",
  "common.save": "Save",
  "level.ok": "In stock",
  "level.low": "Low",
  "level.out": "Out",
  "tracking.none": "Not tracked",
  "tracking.lot": "By lot",
  "tracking.serial": "By serial number",
  "valuation.average": "Average cost",
  "abc.a": "Class A",
  "abc.b": "Class B",
  "abc.c": "Class C",
  "type.receipt": "Receipt",
  "type.issue": "Issue",
  "type.transfer": "Transfer",
  "type.adjustment": "Adjustment",
  "type.count": "Count",
  "type.sale": "Sale",
  "kind.receipt": "Receive",
  "kind.issue": "Issue",
  "kind.transfer": "Move",
  "kind.adjustment": "Adjust",
  "stock.title": "Stock",
  "stock.description": "Products by warehouse, with what is low. Stock changes only through a movement with a reason.",
  "stock.products": "Products",
  "stock.value": "Value",
  "stock.low": "Under their minimum",
  "stock.out": "Out of stock",
  "stock.expiring": "Lots expiring soon",
  "stock.product": "Product",
  "stock.onHand": "On hand",
  "stock.level": "Level",
  "stock.warehouse": "Warehouse",
  "stock.all": "All",
  "stock.search": "SKU, name or barcode",
  "stock.none": "No products yet",
  "stock.noneDetail": "Add products one by one, or import them with their opening stock from a spreadsheet.",
  "stock.import": "Import from CSV",
  "stock.noMatch": "No product matches these filters.",
  "item.new": "New product",
  "item.edit": "Change {name}",
  "item.sku": "SKU",
  "item.skuHint": "The code Invoices and Purchasing know it by.",
  "item.skuFixed": "A product's SKU does not change.",
  "item.name": "Name",
  "item.category": "Category",
  "item.barcode": "Barcode",
  "item.barcodeHint": "EAN or UPC from the packaging; its check digit is checked.",
  "item.unit": "Unit",
  "item.tracking": "Tracking",
  "item.cost": "Unit cost",
  "item.costHint": "In TRY; used when a receipt names no cost.",
  "item.min": "Minimum",
  "item.minHint": "Under this it is on the reorder list.",
  "item.max": "Maximum",
  "item.group": "Variant of",
  "item.groupHint": "The product it is a variant of, such as T-shirt.",
  "item.variantOf": "variant of {group}",
  "item.archivedBadge": "Archived",
  "item.label": "Print a label",
  "item.archive": "Archive",
  "item.restore": "Restore",
  "item.change": "Change",
  "item.archived": "{name} is archived: it keeps its movements and leaves the lists.",
  "item.restored": "{name} is back on the lists.",
  "item.saved": "Saved.",
  "item.underMin": "Under its minimum of {min}",
  "item.underMinDetail": "It is on the reorder list.",
  "item.averageCost": "Unit value",
  "item.minMax": "Minimum – maximum",
  "item.byPlace": "Stock by place",
  "item.byWarehouse": "By warehouse",
  "item.location": "Location",
  "item.lot": "Lot",
  "item.serial": "Serial number",
  "item.expiry": "Expires",
  "item.noStock": "None in stock.",
  "item.lastMoves": "Last movements",
  "item.noMoves": "No movements yet.",
  "item.details": "Details",
  "item.variants": "Other variants",
  "moves.title": "Movements",
  "moves.description": "Every change to the stock with its reason, newest first. Nothing is edited: a mistake is put right by reversing it.",
  "moves.new": "New movement",
  "moves.titleFor": "Move {name}",
  "moves.export": "Export",
  "moves.type": "Type",
  "moves.product": "Product",
  "moves.productHint": "Its SKU or barcode.",
  "moves.date": "Date",
  "moves.where": "Where",
  "moves.quantity": "Quantity",
  "moves.reason": "Reason",
  "moves.by": "By",
  "moves.reference": "Reference",
  "moves.referenceHint": "A work order or a document.",
  "moves.referenceReceipt": "The purchase order or delivery note.",
  "moves.note": "Note",
  "moves.supplier": "Supplier",
  "moves.unitCost": "Unit cost",
  "moves.unitCostHint": "In TRY, what one unit cost; the product's cost when left empty.",
  "moves.intoWarehouse": "Into warehouse",
  "moves.fromWarehouse": "From warehouse",
  "moves.toWarehouse": "To warehouse",
  "moves.toLocation": "To location",
  "moves.noLocation": "No location",
  "moves.chooseReason": "Choose a reason",
  "moves.adjustHint": "Below 0 takes away, such as -2.",
  "moves.lotHint": "Empty: the one that expires first.",
  "moves.serials": "Serial numbers",
  "moves.serialsHint": "One for each unit, separated by spaces or commas.",
  "moves.badQuantity": "The quantity is a number above 0; an adjustment's may be below 0.",
  "moves.pending": "{name}: the adjustment waits for a manager's approval, as it is worth more than the file allows.",
  "moves.done.receipt": "{quantity} of {name} received into {place}.",
  "moves.done.issue": "{quantity} of {name} issued from {place}.",
  "moves.done.transfer": "{quantity} of {name} moved to {place}.",
  "moves.done.adjustment": "{name} adjusted by {quantity} in {place}.",
  "moves.save.receipt": "Receive",
  "moves.save.issue": "Issue",
  "moves.save.transfer": "Move",
  "moves.save.adjustment": "Adjust",
  "moves.filter.all": "All",
  "moves.filter.in": "In",
  "moves.filter.out": "Out",
  "moves.filter.transfer": "Transfers",
  "moves.filter.corrections": "Adjustments and counts",
  "moves.reversal": "Reversal",
  "moves.reversedBadge": "Reversed",
  "moves.reverse": "Reverse the movement of {name}",
  "moves.reverseDetail": "{quantity} on {date} in {where}. A movement that undoes it is written; both stay in the ledger.",
  "moves.reverseIt": "Reverse",
  "moves.why": "Why",
  "moves.reversed": "The movement of {name} is reversed.",
  "moves.none": "No movements yet",
  "moves.noneDetail": "Receive goods, or import the opening stock: every change to the stock is listed here.",
  "moves.noMatch": "No movement matches these filters.",
  "scan.title": "Scan",
  "scan.description": "A barcode, a QR label, a lot or serial number, or a location: read by the phone's camera, typed, or sent by a scanner.",
  "scan.code": "Code",
  "scan.codeHint": "A USB or Bluetooth scanner types it and presses Enter.",
  "scan.find": "Find",
  "scan.camera": "Camera",
  "scan.cameraDetail": "Point the camera at a barcode or QR label; each code read is looked up.",
  "scan.start": "Start the camera",
  "scan.stop": "Stop",
  "scan.noCamera": "This browser does not read barcodes from the camera",
  "scan.noCameraDetail": "Chrome on Android and Edge do. Here, type the code or use a USB or Bluetooth scanner.",
  "scan.countInto": "Count into",
  "scan.notCounting": "Not counting: show what is scanned",
  "scan.counted": "Counted one more {name}: {total}.",
  "scan.atLocation": "At {place}: what is scanned next is counted here.",
  "scan.locationNow": "Location: {place}",
  "scan.unknown": "Nothing has the code {code}.",
  "scan.pack": "a {unit} of {factor}",
  "scan.open": "Open",
  "scan.here": "Here",
  "scan.emptyLocation": "Nothing is here.",
  "scan.nothingYet": "Scan something",
  "scan.nothingYetDetail": "Its stock and the movements to make show here.",
  "scan.recent": "Scanned",
  "counts.title": "Counts",
  "counts.description": "Counts on the phone, line by line or by scanning. Their differences change the stock once a manager approves them.",
  "counts.new": "New count",
  "counts.start": "Start counting",
  "counts.kind": "Kind",
  "counts.state": "State",
  "counts.count": "Count",
  "counts.name": "Count {number} · {place}",
  "counts.progress": "Counted",
  "counts.ofLines": "{counted} of {lines}",
  "counts.differences": "Differences",
  "counts.startedBy": "Started",
  "counts.startedOn": "started by {by}, {when}",
  "counts.active": "Open and waiting",
  "counts.none": "No counts yet",
  "counts.noneDetail": "Count a warehouse in full, a location, the products due by their class, or one category.",
  "counts.noActive": "No count is open or waiting.",
  "counts.wholeWarehouse": "The whole warehouse",
  "counts.chooseCategory": "Choose a category",
  "counts.lines": "Lines",
  "counts.expected": "Expected",
  "counts.counted": "Counted",
  "counts.countedOf": "Counted {name} {place}",
  "counts.difference": "Difference",
  "counts.differenceValue": "Value of the differences",
  "counts.blind": "A blind count: what the stock says is shown to the approver once the count is sent.",
  "counts.waiting": "Sent for approval. A manager approves it, or sends it back to count again.",
  "counts.returnedBy": "Sent back by {name}",
  "counts.scan": "Scan or type a code",
  "counts.scanHint": "Each scan counts one more, in its pack's unit for a pack's barcode.",
  "counts.add": "Count one",
  "counts.added": "{code} counted.",
  "counts.saved": "{name} saved.",
  "counts.noLines": "Nothing to count yet: scan what is there.",
  "counts.submit": "Send for approval",
  "counts.sent": "Sent for approval.",
  "counts.approve": "Approve",
  "counts.approved": "Approved: the differences are movements now.",
  "counts.return": "Send back",
  "counts.returnTitle": "Send count {number} back",
  "counts.whatAgain": "What to count again",
  "counts.returned": "Sent back to count again.",
  "counts.cancel": "Cancel the count",
  "counts.cancelled": "The count is cancelled.",
  "countKind.full": "Full",
  "countKind.cycle": "Cycle",
  "countKind.partial": "Category",
  "countKind.fullDetail": "Every product with stock in the warehouse, or in one location.",
  "countKind.cycleDetail": "The products due by their class: A more often, C less, as the file sets.",
  "countKind.partialDetail": "The products of one category.",
  "countState.open": "Counting",
  "countState.submitted": "Waiting for approval",
  "countState.approved": "Approved",
  "countState.cancelled": "Cancelled",
  "approvals.title": "To approve",
  "approvals.description": "Counts and adjustments that change the stock once you approve them. Nobody approves their own.",
  "approvals.nothing": "Nothing waits for you",
  "approvals.nothingDetail": "Counts sent for approval, and adjustments worth more than the file allows, come here.",
  "approvals.counts": "Counts",
  "approvals.adjustments": "Adjustments",
  "approvals.noCounts": "No count waits.",
  "approvals.noAdjustments": "No adjustment waits.",
  "approvals.sentBy": "Sent by",
  "approvals.review": "Review",
  "approvals.reject": "Reject",
  "approvals.rejectTitle": "Reject the adjustment of {name}",
  "approvals.why": "Why",
  "approvals.adjustmentApproved": "{name} adjusted.",
  "approvals.adjustmentRejected": "The adjustment of {name} is rejected.",
  "reorder.title": "Reorder",
  "reorder.description": "Products under their minimum, with what brings them to their maximum.",
  "reorder.download": "Download CSV",
  "reorder.lines": "To order",
  "reorder.out": "Out of stock",
  "reorder.estimate": "Estimated cost",
  "reorder.atCost": "At today's unit value",
  "reorder.suggested": "To order",
  "reorder.orderValue": "Its cost",
  "reorder.lastReceived": "Last received",
  "reorder.none": "Nothing is under its minimum",
  "reorder.noneDetail": "Products with a minimum show here when their stock falls under it.",
  "reorder.purchasing": "Your purchasing tool can read this list at GET /api/v1/reorder.",
  "reports.title": "Reports",
  "reports.description": "The stock's value, what does not move, lots that expire, the ABC classes, and what came in and went out.",
  "reports.value": "Value",
  "reports.slow": "Slow-moving",
  "reports.expiring": "Expiring",
  "reports.abc": "ABC",
  "reports.flow": "In and out",
  "reports.by": "By",
  "reports.byValue.warehouse": "Warehouse",
  "reports.byValue.category": "Category",
  "reports.byValue.item": "Product",
  "reports.valueBy": "Value by {by}",
  "reports.total": "Total value",
  "reports.slowTitle": "Nothing out for {days} days",
  "reports.lastOut": "Last out",
  "reports.never": "Never",
  "reports.noSlow": "Everything in stock has moved lately.",
  "reports.expiringTitle": "Expiring within {days} days, or expired",
  "reports.noExpiring": "No lot in stock expires soon.",
  "reports.countedEvery": "Counted every {days} days",
  "reports.class": "Class",
  "reports.outValue": "Out, by value",
  "reports.share": "Share",
  "reports.from": "From",
  "reports.to": "To",
  "reports.in": "In",
  "reports.out": "Out",
  "reports.inValue": "In, by value",
  "reports.noFlow": "Nothing moved in these days.",
  "labels.title": "Labels",
  "labels.description": "Labels with a QR code and a barcode for products and locations; the scanner reads them back.",
  "labels.print_one": "Print {count} label",
  "labels.print_other": "Print {count} labels",
  "labels.kind": "Labels for",
  "labels.items": "Products",
  "labels.locations": "Locations",
  "labels.copies": "Copies of each",
  "labels.choose": "Products",
  "labels.preview": "Labels",
  "labels.previewDetail": "62 mm wide; the browser's print dialog sets the paper.",
  "labels.nothing": "Choose products, or a warehouse with locations.",
  "transfer.title": "Import and export",
  "transfer.description": "Products and opening stock from a spreadsheet, and the stock and movements as CSV for your accountant.",
  "transfer.export": "Export",
  "transfer.exportDetail": "UTF-8 CSV, separated as the settings file says.",
  "transfer.stock": "The stock now",
  "transfer.moves": "Movements in these days",
  "transfer.import": "Import",
  "transfer.importDetail": "Headers in English, Turkish or German. A new SKU adds a product; a quantity is received as opening stock, once.",
  "transfer.choose": "Choose a CSV",
  "transfer.check": "Check",
  "transfer.importIt": "Import",
  "transfer.preview": "What the import does",
  "transfer.wouldDo": "{added} to add, {changed} to change, {stocked} quantities to receive, {duplicates} received before, {skipped} with a problem.",
  "transfer.line": "Line {line}: {error}",
  "transfer.imported": "Imported: {added} added, {changed} changed, {stocked} quantities received, {duplicates} received before, {skipped} skipped.",
  "transfer.template": "An example",
  "transfer.last": "Last imports",
  "transfer.file": "File",
  "transfer.result": "Result",
  "transfer.summary": "{added} added, {stocked} received, {skipped} skipped",
  "integrations.title": "Integrations",
  "integrations.description": "Invoices' sales take goods out of the stock; what Purchasing receives comes in.",
  "integrations.invoices": "Goods on issued invoices leave the stock; credit notes and cancelled invoices bring them back.",
  "integrations.purchasing": "Goods received against its orders come into the stock, each delivery once.",
  "integrations.state.ok": "Working",
  "integrations.sales": "{count} invoice lines taken, out of {warehouse}",
  "integrations.okAt": "Last read {when}",
  "integrations.unmatched": "Lines not applied yet",
  "integrations.unmatchedDetail": "Their product or unit is not known here, or the lot's date is missing. Put that right; they are applied on the next read.",
  "integrations.why": "Why",
  "integrations.other": "Other tools",
  "integrations.otherDetail": "Send a delivery, once by its external_id, and read the stock and what to order.",
  "integrations.from": "From",
  "integrations.receipts_other": "{count} receipts, the last {when}",
};

const TR: Record<keyof typeof EN, string> = {
  loading: "Yükleniyor…",
  loadFailed: "Yüklenemedi. Birazdan yeniden deneyin.",
  "nav.stock": "Stok",
  "nav.moves": "Hareketler",
  "nav.scan": "Tara",
  "nav.counts": "Sayımlar",
  "nav.approvals": "Onay bekleyenler",
  "nav.reorder": "Sipariş önerisi",
  "nav.reports": "Raporlar",
  "nav.labels": "Etiketler",
  "nav.transfer": "İçe ve dışa aktar",
  "common.back": "Geri",
  "common.cancel": "Vazgeç",
  "common.save": "Kaydet",
  "level.ok": "Stokta",
  "level.low": "Azalmış",
  "level.out": "Tükendi",
  "tracking.none": "İzlenmiyor",
  "tracking.lot": "Parti ile",
  "tracking.serial": "Seri numarası ile",
  "valuation.average": "Ortalama maliyet",
  "abc.a": "A sınıfı",
  "abc.b": "B sınıfı",
  "abc.c": "C sınıfı",
  "type.receipt": "Giriş",
  "type.issue": "Çıkış",
  "type.transfer": "Transfer",
  "type.adjustment": "Düzeltme",
  "type.count": "Sayım",
  "type.sale": "Satış",
  "kind.receipt": "Mal kabul",
  "kind.issue": "Çıkış yap",
  "kind.transfer": "Taşı",
  "kind.adjustment": "Düzelt",
  "stock.title": "Stok",
  "stock.description": "Depolara göre ürünler ve azalanlar. Stok yalnızca gerekçesi olan bir hareketle değişir.",
  "stock.products": "Ürünler",
  "stock.value": "Değer",
  "stock.low": "Asgarinin altında",
  "stock.out": "Tükenen",
  "stock.expiring": "Yakında süresi dolacak partiler",
  "stock.product": "Ürün",
  "stock.onHand": "Eldeki",
  "stock.level": "Durum",
  "stock.warehouse": "Depo",
  "stock.all": "Tümü",
  "stock.search": "Stok kodu, ad veya barkod",
  "stock.none": "Henüz ürün yok",
  "stock.noneDetail": "Ürünleri tek tek ekleyin ya da açılış stoklarıyla birlikte bir tablodan içe aktarın.",
  "stock.import": "CSV'den içe aktar",
  "stock.noMatch": "Bu filtrelere uyan ürün yok.",
  "item.new": "Yeni ürün",
  "item.edit": "{name} ürününü değiştir",
  "item.sku": "Stok kodu",
  "item.skuHint": "Invoices ve Purchasing'in ürünü tanıdığı kod.",
  "item.skuFixed": "Bir ürünün stok kodu değişmez.",
  "item.name": "Ad",
  "item.category": "Kategori",
  "item.barcode": "Barkod",
  "item.barcodeHint": "Ambalajdaki EAN veya UPC; kontrol hanesi denetlenir.",
  "item.unit": "Birim",
  "item.tracking": "İzleme",
  "item.cost": "Birim maliyet",
  "item.costHint": "TL olarak; maliyeti belirtilmeyen girişlerde kullanılır.",
  "item.min": "Asgari",
  "item.minHint": "Bunun altına düşünce sipariş önerisine girer.",
  "item.max": "Azami",
  "item.group": "Varyantı olduğu ürün",
  "item.groupHint": "Bu ürünün varyantı olduğu ürün, örneğin Tişört.",
  "item.variantOf": "{group} varyantı",
  "item.archivedBadge": "Arşivde",
  "item.label": "Etiket bas",
  "item.archive": "Arşivle",
  "item.restore": "Geri al",
  "item.change": "Değiştir",
  "item.archived": "{name} arşivlendi: hareketleri kalır, listelerden çıkar.",
  "item.restored": "{name} yeniden listelerde.",
  "item.saved": "Kaydedildi.",
  "item.underMin": "Asgari {min} miktarının altında",
  "item.underMinDetail": "Sipariş önerisi listesinde.",
  "item.averageCost": "Birim değer",
  "item.minMax": "Asgari – azami",
  "item.byPlace": "Yere göre stok",
  "item.byWarehouse": "Depoya göre",
  "item.location": "Raf",
  "item.lot": "Parti",
  "item.serial": "Seri numarası",
  "item.expiry": "Son kullanma",
  "item.noStock": "Stokta yok.",
  "item.lastMoves": "Son hareketler",
  "item.noMoves": "Henüz hareket yok.",
  "item.details": "Ayrıntılar",
  "item.variants": "Diğer varyantlar",
  "moves.title": "Hareketler",
  "moves.description": "Stoktaki her değişiklik gerekçesiyle, en yenisi önce. Hiçbir şey düzenlenmez: bir hata ters kayıtla düzeltilir.",
  "moves.new": "Yeni hareket",
  "moves.titleFor": "{name} hareketi",
  "moves.export": "Dışa aktar",
  "moves.type": "Tür",
  "moves.product": "Ürün",
  "moves.productHint": "Stok kodu veya barkodu.",
  "moves.date": "Tarih",
  "moves.where": "Yer",
  "moves.quantity": "Miktar",
  "moves.reason": "Gerekçe",
  "moves.by": "Yapan",
  "moves.reference": "Belge",
  "moves.referenceHint": "Bir iş emri veya belge.",
  "moves.referenceReceipt": "Satın alma siparişi veya irsaliye.",
  "moves.note": "Not",
  "moves.supplier": "Tedarikçi",
  "moves.unitCost": "Birim maliyet",
  "moves.unitCostHint": "TL olarak bir birimin maliyeti; boş bırakılırsa ürünün maliyeti.",
  "moves.intoWarehouse": "Giriş deposu",
  "moves.fromWarehouse": "Çıkış deposu",
  "moves.toWarehouse": "Hedef depo",
  "moves.toLocation": "Hedef raf",
  "moves.noLocation": "Raf yok",
  "moves.chooseReason": "Bir gerekçe seçin",
  "moves.adjustHint": "0'ın altı azaltır, örneğin -2.",
  "moves.lotHint": "Boşsa süresi ilk dolacak olan.",
  "moves.serials": "Seri numaraları",
  "moves.serialsHint": "Her birim için bir tane, boşluk veya virgülle ayırarak.",
  "moves.badQuantity": "Miktar 0'dan büyük bir sayıdır; düzeltmede 0'ın altında olabilir.",
  "moves.pending": "{name}: düzeltme, dosyanın izin verdiğinden değerli olduğu için bir yöneticinin onayını bekliyor.",
  "moves.done.receipt": "{name} ürününden {quantity} {place} deposuna alındı.",
  "moves.done.issue": "{name} ürününden {quantity} {place} deposundan çıktı.",
  "moves.done.transfer": "{name} ürününden {quantity} {place} yerine taşındı.",
  "moves.done.adjustment": "{name} {place} içinde {quantity} düzeltildi.",
  "moves.save.receipt": "Kabul et",
  "moves.save.issue": "Çıkış yap",
  "moves.save.transfer": "Taşı",
  "moves.save.adjustment": "Düzelt",
  "moves.filter.all": "Tümü",
  "moves.filter.in": "Giriş",
  "moves.filter.out": "Çıkış",
  "moves.filter.transfer": "Transferler",
  "moves.filter.corrections": "Düzeltme ve sayımlar",
  "moves.reversal": "Ters kayıt",
  "moves.reversedBadge": "Ters kaydedildi",
  "moves.reverse": "{name} hareketini ters kaydet",
  "moves.reverseDetail": "{date} tarihinde {where} içinde {quantity}. Onu geri alan bir hareket yazılır; ikisi de defterde kalır.",
  "moves.reverseIt": "Ters kaydet",
  "moves.why": "Neden",
  "moves.reversed": "{name} hareketi ters kaydedildi.",
  "moves.none": "Henüz hareket yok",
  "moves.noneDetail": "Mal kabul edin ya da açılış stoğunu içe aktarın: stoktaki her değişiklik burada listelenir.",
  "moves.noMatch": "Bu filtrelere uyan hareket yok.",
  "scan.title": "Tara",
  "scan.description": "Barkod, QR etiket, parti veya seri numarası ya da raf: telefon kamerasıyla okunur, yazılır veya bir okuyucudan gelir.",
  "scan.code": "Kod",
  "scan.codeHint": "USB veya Bluetooth okuyucu kodu yazar ve Enter'a basar.",
  "scan.find": "Bul",
  "scan.camera": "Kamera",
  "scan.cameraDetail": "Kamerayı bir barkoda veya QR etikete tutun; okunan her kod aranır.",
  "scan.start": "Kamerayı aç",
  "scan.stop": "Durdur",
  "scan.noCamera": "Bu tarayıcı kameradan barkod okumuyor",
  "scan.noCameraDetail": "Android'de Chrome ve Edge okur. Burada kodu yazın ya da USB veya Bluetooth okuyucu kullanın.",
  "scan.countInto": "Sayıma ekle",
  "scan.notCounting": "Sayım yok: taranan gösterilsin",
  "scan.counted": "Bir {name} daha sayıldı: {total}.",
  "scan.atLocation": "{place}: sonra taranan burada sayılır.",
  "scan.locationNow": "Raf: {place}",
  "scan.unknown": "{code} koduna sahip bir şey yok.",
  "scan.pack": "{factor} adetlik {unit}",
  "scan.open": "Aç",
  "scan.here": "Burada",
  "scan.emptyLocation": "Burada bir şey yok.",
  "scan.nothingYet": "Bir şey tarayın",
  "scan.nothingYetDetail": "Stoğu ve yapılacak hareketler burada görünür.",
  "scan.recent": "Taranan",
  "counts.title": "Sayımlar",
  "counts.description": "Telefonla, satır satır ya da tarayarak sayım. Farklar bir yönetici onaylayınca stoğu değiştirir.",
  "counts.new": "Yeni sayım",
  "counts.start": "Saymaya başla",
  "counts.kind": "Tür",
  "counts.state": "Durum",
  "counts.count": "Sayım",
  "counts.name": "Sayım {number} · {place}",
  "counts.progress": "Sayılan",
  "counts.ofLines": "{lines} satırın {counted} tanesi",
  "counts.differences": "Farklar",
  "counts.startedBy": "Başlatan",
  "counts.startedOn": "{by} başlattı, {when}",
  "counts.active": "Açık ve bekleyen",
  "counts.none": "Henüz sayım yok",
  "counts.noneDetail": "Bir depoyu tümüyle, bir rafı, sınıfına göre sırası gelen ürünleri ya da bir kategoriyi sayın.",
  "counts.noActive": "Açık ya da bekleyen sayım yok.",
  "counts.wholeWarehouse": "Bütün depo",
  "counts.chooseCategory": "Bir kategori seçin",
  "counts.lines": "Satırlar",
  "counts.expected": "Beklenen",
  "counts.counted": "Sayılan",
  "counts.countedOf": "{name} {place} sayılan",
  "counts.difference": "Fark",
  "counts.differenceValue": "Farkların değeri",
  "counts.blind": "Kör sayım: stoğun ne dediği, sayım gönderilince onaylayana gösterilir.",
  "counts.waiting": "Onaya gönderildi. Bir yönetici onaylar ya da yeniden saymak için geri gönderir.",
  "counts.returnedBy": "{name} geri gönderdi",
  "counts.scan": "Bir kod tarayın veya yazın",
  "counts.scanHint": "Her tarama bir tane daha sayar; paket barkodunda paketin biriminde.",
  "counts.add": "Bir tane say",
  "counts.added": "{code} sayıldı.",
  "counts.saved": "{name} kaydedildi.",
  "counts.noLines": "Henüz sayılacak bir şey yok: orada olanı tarayın.",
  "counts.submit": "Onaya gönder",
  "counts.sent": "Onaya gönderildi.",
  "counts.approve": "Onayla",
  "counts.approved": "Onaylandı: farklar artık hareket.",
  "counts.return": "Geri gönder",
  "counts.returnTitle": "Sayım {number} geri gönderilsin",
  "counts.whatAgain": "Neyin yeniden sayılacağı",
  "counts.returned": "Yeniden saymak için geri gönderildi.",
  "counts.cancel": "Sayımı iptal et",
  "counts.cancelled": "Sayım iptal edildi.",
  "countKind.full": "Tam",
  "countKind.cycle": "Dönemsel",
  "countKind.partial": "Kategori",
  "countKind.fullDetail": "Depoda ya da bir rafta stoğu olan her ürün.",
  "countKind.cycleDetail": "Sınıfına göre sırası gelen ürünler: A daha sık, C daha seyrek, dosyanın belirlediği gibi.",
  "countKind.partialDetail": "Bir kategorinin ürünleri.",
  "countState.open": "Sayılıyor",
  "countState.submitted": "Onay bekliyor",
  "countState.approved": "Onaylandı",
  "countState.cancelled": "İptal edildi",
  "approvals.title": "Onay bekleyenler",
  "approvals.description": "Siz onaylayınca stoğu değiştiren sayımlar ve düzeltmeler. Kimse kendi yaptığını onaylamaz.",
  "approvals.nothing": "Sizi bekleyen bir şey yok",
  "approvals.nothingDetail": "Onaya gönderilen sayımlar ve dosyanın izin verdiğinden değerli düzeltmeler buraya gelir.",
  "approvals.counts": "Sayımlar",
  "approvals.adjustments": "Düzeltmeler",
  "approvals.noCounts": "Bekleyen sayım yok.",
  "approvals.noAdjustments": "Bekleyen düzeltme yok.",
  "approvals.sentBy": "Gönderen",
  "approvals.review": "İncele",
  "approvals.reject": "Reddet",
  "approvals.rejectTitle": "{name} düzeltmesini reddet",
  "approvals.why": "Neden",
  "approvals.adjustmentApproved": "{name} düzeltildi.",
  "approvals.adjustmentRejected": "{name} düzeltmesi reddedildi.",
  "reorder.title": "Sipariş önerisi",
  "reorder.description": "Asgarisinin altındaki ürünler ve onları azamiye getiren miktar.",
  "reorder.download": "CSV indir",
  "reorder.lines": "Sipariş edilecek",
  "reorder.out": "Tükenen",
  "reorder.estimate": "Tahmini maliyet",
  "reorder.atCost": "Bugünkü birim değerle",
  "reorder.suggested": "Sipariş",
  "reorder.orderValue": "Maliyeti",
  "reorder.lastReceived": "Son giriş",
  "reorder.none": "Asgarisinin altında ürün yok",
  "reorder.noneDetail": "Asgarisi olan ürünler stokları onun altına düşünce burada görünür.",
  "reorder.purchasing": "Satın alma aracınız bu listeyi GET /api/v1/reorder ile okuyabilir.",
  "reports.title": "Raporlar",
  "reports.description": "Stok değeri, hareket etmeyenler, süresi dolacak partiler, ABC sınıfları, giren ve çıkan.",
  "reports.value": "Değer",
  "reports.slow": "Yavaş hareket eden",
  "reports.expiring": "Süresi dolacak",
  "reports.abc": "ABC",
  "reports.flow": "Giriş ve çıkış",
  "reports.by": "Göre",
  "reports.byValue.warehouse": "Depo",
  "reports.byValue.category": "Kategori",
  "reports.byValue.item": "Ürün",
  "reports.valueBy": "{by} bazında değer",
  "reports.total": "Toplam değer",
  "reports.slowTitle": "{days} gündür çıkışı olmayan",
  "reports.lastOut": "Son çıkış",
  "reports.never": "Hiç",
  "reports.noSlow": "Stoktaki her şey son zamanlarda hareket etti.",
  "reports.expiringTitle": "{days} gün içinde süresi dolacak ya da dolmuş",
  "reports.noExpiring": "Stokta süresi yakında dolacak parti yok.",
  "reports.countedEvery": "{days} günde bir sayılır",
  "reports.class": "Sınıf",
  "reports.outValue": "Çıkış değeri",
  "reports.share": "Pay",
  "reports.from": "Başlangıç",
  "reports.to": "Bitiş",
  "reports.in": "Giriş",
  "reports.out": "Çıkış",
  "reports.inValue": "Giriş değeri",
  "reports.noFlow": "Bu günlerde hareket olmadı.",
  "labels.title": "Etiketler",
  "labels.description": "Ürünler ve raflar için QR kodlu ve barkodlu etiketler; okuyucu onları geri okur.",
  "labels.print_one": "{count} etiket bas",
  "labels.print_other": "{count} etiket bas",
  "labels.kind": "Etiket türü",
  "labels.items": "Ürünler",
  "labels.locations": "Raflar",
  "labels.copies": "Her birinden",
  "labels.choose": "Ürünler",
  "labels.preview": "Etiketler",
  "labels.previewDetail": "62 mm genişlikte; kâğıdı tarayıcının yazdırma penceresi belirler.",
  "labels.nothing": "Ürün seçin ya da raflı bir depo seçin.",
  "transfer.title": "İçe ve dışa aktar",
  "transfer.description": "Bir tablodan ürünler ve açılış stoğu; muhasebeciniz için CSV olarak stok ve hareketler.",
  "transfer.export": "Dışa aktar",
  "transfer.exportDetail": "UTF-8 CSV, ayar dosyasının söylediği ayırıcıyla.",
  "transfer.stock": "Şu anki stok",
  "transfer.moves": "Bu günlerdeki hareketler",
  "transfer.import": "İçe aktar",
  "transfer.importDetail": "Başlıklar İngilizce, Türkçe veya Almanca. Yeni bir stok kodu ürün ekler; miktar açılış stoğu olarak bir kez alınır.",
  "transfer.choose": "Bir CSV seçin",
  "transfer.check": "Kontrol et",
  "transfer.importIt": "İçe aktar",
  "transfer.preview": "İçe aktarmanın yapacakları",
  "transfer.wouldDo": "{added} eklenecek, {changed} değişecek, {stocked} miktar alınacak, {duplicates} daha önce alınmış, {skipped} sorunlu.",
  "transfer.line": "Satır {line}: {error}",
  "transfer.imported": "İçe aktarıldı: {added} eklendi, {changed} değişti, {stocked} miktar alındı, {duplicates} daha önce alınmıştı, {skipped} atlandı.",
  "transfer.template": "Bir örnek",
  "transfer.last": "Son içe aktarmalar",
  "transfer.file": "Dosya",
  "transfer.result": "Sonuç",
  "transfer.summary": "{added} eklendi, {stocked} alındı, {skipped} atlandı",
  "integrations.title": "Entegrasyonlar",
  "integrations.description": "Invoices'taki satışlar malı stoktan çıkarır; Purchasing'de teslim alınan stoğa girer.",
  "integrations.invoices": "Kesilen faturalardaki mallar stoktan çıkar; iade faturaları ve iptal edilen faturalar onları geri getirir.",
  "integrations.purchasing": "Siparişlerine karşı teslim alınan mallar stoğa girer; her teslimat bir kez.",
  "integrations.state.ok": "Çalışıyor",
  "integrations.sales": "{count} fatura satırı alındı, {warehouse} deposundan",
  "integrations.okAt": "Son okuma {when}",
  "integrations.unmatched": "Henüz uygulanmayan satırlar",
  "integrations.unmatchedDetail": "Ürünleri ya da birimleri burada bilinmiyor veya partinin tarihi eksik. Bunu düzeltin; bir sonraki okumada uygulanırlar.",
  "integrations.why": "Neden",
  "integrations.other": "Diğer araçlar",
  "integrations.otherDetail": "external_id ile bir kez teslimat gönderir, stoğu ve sipariş önerisini okur.",
  "integrations.from": "Kaynak",
  "integrations.receipts_other": "{count} mal kabul, sonuncusu {when}",
};

const DE: Record<keyof typeof EN, string> = {
  loading: "Wird geladen…",
  loadFailed: "Konnte nicht geladen werden. Versuchen Sie es gleich noch einmal.",
  "nav.stock": "Bestand",
  "nav.moves": "Bewegungen",
  "nav.scan": "Scannen",
  "nav.counts": "Inventuren",
  "nav.approvals": "Zu genehmigen",
  "nav.reorder": "Nachbestellen",
  "nav.reports": "Berichte",
  "nav.labels": "Etiketten",
  "nav.transfer": "Import und Export",
  "common.back": "Zurück",
  "common.cancel": "Abbrechen",
  "common.save": "Speichern",
  "level.ok": "Vorrätig",
  "level.low": "Knapp",
  "level.out": "Leer",
  "tracking.none": "Nicht verfolgt",
  "tracking.lot": "Nach Charge",
  "tracking.serial": "Nach Seriennummer",
  "valuation.average": "Durchschnittskosten",
  "abc.a": "Klasse A",
  "abc.b": "Klasse B",
  "abc.c": "Klasse C",
  "type.receipt": "Zugang",
  "type.issue": "Entnahme",
  "type.transfer": "Umlagerung",
  "type.adjustment": "Korrektur",
  "type.count": "Inventur",
  "type.sale": "Verkauf",
  "kind.receipt": "Zugang",
  "kind.issue": "Entnehmen",
  "kind.transfer": "Umlagern",
  "kind.adjustment": "Korrigieren",
  "stock.title": "Bestand",
  "stock.description": "Artikel nach Lager, mit dem, was knapp ist. Der Bestand ändert sich nur durch eine Bewegung mit Grund.",
  "stock.products": "Artikel",
  "stock.value": "Wert",
  "stock.low": "Unter dem Mindestbestand",
  "stock.out": "Nicht vorrätig",
  "stock.expiring": "Bald ablaufende Chargen",
  "stock.product": "Artikel",
  "stock.onHand": "Bestand",
  "stock.level": "Stand",
  "stock.warehouse": "Lager",
  "stock.all": "Alle",
  "stock.search": "Artikelnummer, Name oder Barcode",
  "stock.none": "Noch keine Artikel",
  "stock.noneDetail": "Legen Sie Artikel einzeln an oder importieren Sie sie mit ihrem Anfangsbestand aus einer Tabelle.",
  "stock.import": "Aus CSV importieren",
  "stock.noMatch": "Kein Artikel passt zu diesen Filtern.",
  "item.new": "Neuer Artikel",
  "item.edit": "{name} ändern",
  "item.sku": "Artikelnummer",
  "item.skuHint": "Der Code, unter dem Invoices und Purchasing ihn kennen.",
  "item.skuFixed": "Die Artikelnummer eines Artikels ändert sich nicht.",
  "item.name": "Name",
  "item.category": "Kategorie",
  "item.barcode": "Barcode",
  "item.barcodeHint": "EAN oder UPC von der Verpackung; die Prüfziffer wird geprüft.",
  "item.unit": "Einheit",
  "item.tracking": "Verfolgung",
  "item.cost": "Stückkosten",
  "item.costHint": "In TRY; gilt, wenn ein Zugang keine Kosten nennt.",
  "item.min": "Mindestbestand",
  "item.minHint": "Darunter steht er auf der Nachbestellliste.",
  "item.max": "Höchstbestand",
  "item.group": "Variante von",
  "item.groupHint": "Der Artikel, dessen Variante er ist, etwa T-Shirt.",
  "item.variantOf": "Variante von {group}",
  "item.archivedBadge": "Archiviert",
  "item.label": "Etikett drucken",
  "item.archive": "Archivieren",
  "item.restore": "Wiederherstellen",
  "item.change": "Ändern",
  "item.archived": "{name} ist archiviert: die Bewegungen bleiben, er verschwindet aus den Listen.",
  "item.restored": "{name} ist wieder in den Listen.",
  "item.saved": "Gespeichert.",
  "item.underMin": "Unter dem Mindestbestand von {min}",
  "item.underMinDetail": "Er steht auf der Nachbestellliste.",
  "item.averageCost": "Stückwert",
  "item.minMax": "Mindest- – Höchstbestand",
  "item.byPlace": "Bestand nach Ort",
  "item.byWarehouse": "Nach Lager",
  "item.location": "Lagerplatz",
  "item.lot": "Charge",
  "item.serial": "Seriennummer",
  "item.expiry": "Verfällt",
  "item.noStock": "Nichts vorrätig.",
  "item.lastMoves": "Letzte Bewegungen",
  "item.noMoves": "Noch keine Bewegungen.",
  "item.details": "Angaben",
  "item.variants": "Andere Varianten",
  "moves.title": "Bewegungen",
  "moves.description":
    "Jede Änderung am Bestand mit ihrem Grund, die neueste zuerst. Nichts wird bearbeitet: ein Fehler wird durch eine Stornierung berichtigt.",
  "moves.new": "Neue Bewegung",
  "moves.titleFor": "{name} bewegen",
  "moves.export": "Exportieren",
  "moves.type": "Art",
  "moves.product": "Artikel",
  "moves.productHint": "Seine Artikelnummer oder sein Barcode.",
  "moves.date": "Datum",
  "moves.where": "Wo",
  "moves.quantity": "Menge",
  "moves.reason": "Grund",
  "moves.by": "Von",
  "moves.reference": "Beleg",
  "moves.referenceHint": "Ein Auftrag oder ein Dokument.",
  "moves.referenceReceipt": "Die Bestellung oder der Lieferschein.",
  "moves.note": "Notiz",
  "moves.supplier": "Lieferant",
  "moves.unitCost": "Stückkosten",
  "moves.unitCostHint": "In TRY, was eine Einheit gekostet hat; leer die Kosten des Artikels.",
  "moves.intoWarehouse": "In Lager",
  "moves.fromWarehouse": "Aus Lager",
  "moves.toWarehouse": "Nach Lager",
  "moves.toLocation": "Nach Lagerplatz",
  "moves.noLocation": "Kein Lagerplatz",
  "moves.chooseReason": "Einen Grund wählen",
  "moves.adjustHint": "Unter 0 zieht ab, etwa -2.",
  "moves.lotHint": "Leer: die, die zuerst abläuft.",
  "moves.serials": "Seriennummern",
  "moves.serialsHint": "Eine für jede Einheit, durch Leerzeichen oder Kommas getrennt.",
  "moves.badQuantity": "Die Menge ist eine Zahl über 0; bei einer Korrektur darf sie unter 0 liegen.",
  "moves.pending": "{name}: die Korrektur wartet auf die Genehmigung einer Führungskraft, da sie mehr wert ist, als die Datei erlaubt.",
  "moves.done.receipt": "{quantity} {name} in {place} eingebucht.",
  "moves.done.issue": "{quantity} {name} aus {place} entnommen.",
  "moves.done.transfer": "{quantity} {name} nach {place} umgelagert.",
  "moves.done.adjustment": "{name} in {place} um {quantity} korrigiert.",
  "moves.save.receipt": "Einbuchen",
  "moves.save.issue": "Entnehmen",
  "moves.save.transfer": "Umlagern",
  "moves.save.adjustment": "Korrigieren",
  "moves.filter.all": "Alle",
  "moves.filter.in": "Zugänge",
  "moves.filter.out": "Abgänge",
  "moves.filter.transfer": "Umlagerungen",
  "moves.filter.corrections": "Korrekturen und Inventuren",
  "moves.reversal": "Storno",
  "moves.reversedBadge": "Storniert",
  "moves.reverse": "Die Bewegung von {name} stornieren",
  "moves.reverseDetail": "{quantity} am {date} in {where}. Eine Bewegung, die sie aufhebt, wird gebucht; beide bleiben im Journal.",
  "moves.reverseIt": "Stornieren",
  "moves.why": "Warum",
  "moves.reversed": "Die Bewegung von {name} ist storniert.",
  "moves.none": "Noch keine Bewegungen",
  "moves.noneDetail": "Buchen Sie Ware ein oder importieren Sie den Anfangsbestand: jede Änderung am Bestand steht hier.",
  "moves.noMatch": "Keine Bewegung passt zu diesen Filtern.",
  "scan.title": "Scannen",
  "scan.description":
    "Ein Barcode, ein QR-Etikett, eine Chargen- oder Seriennummer oder ein Lagerplatz: mit der Kamera des Telefons gelesen, getippt oder von einem Scanner gesendet.",
  "scan.code": "Code",
  "scan.codeHint": "Ein USB- oder Bluetooth-Scanner tippt ihn und drückt Enter.",
  "scan.find": "Suchen",
  "scan.camera": "Kamera",
  "scan.cameraDetail": "Halten Sie die Kamera auf einen Barcode oder ein QR-Etikett; jeder gelesene Code wird gesucht.",
  "scan.start": "Kamera starten",
  "scan.stop": "Stoppen",
  "scan.noCamera": "Dieser Browser liest keine Barcodes mit der Kamera",
  "scan.noCameraDetail": "Chrome unter Android und Edge können es. Hier tippen Sie den Code oder verwenden einen USB- oder Bluetooth-Scanner.",
  "scan.countInto": "Zählen in",
  "scan.notCounting": "Keine Inventur: Gescanntes anzeigen",
  "scan.counted": "Ein weiteres {name} gezählt: {total}.",
  "scan.atLocation": "In {place}: was als Nächstes gescannt wird, wird hier gezählt.",
  "scan.locationNow": "Lagerplatz: {place}",
  "scan.unknown": "Nichts hat den Code {code}.",
  "scan.pack": "ein {unit} zu {factor}",
  "scan.open": "Öffnen",
  "scan.here": "Hier",
  "scan.emptyLocation": "Hier ist nichts.",
  "scan.nothingYet": "Scannen Sie etwas",
  "scan.nothingYetDetail": "Sein Bestand und die möglichen Bewegungen erscheinen hier.",
  "scan.recent": "Gescannt",
  "counts.title": "Inventuren",
  "counts.description":
    "Inventuren mit dem Telefon, Zeile für Zeile oder per Scan. Ihre Differenzen ändern den Bestand, sobald eine Führungskraft sie genehmigt.",
  "counts.new": "Neue Inventur",
  "counts.start": "Zählen beginnen",
  "counts.kind": "Art",
  "counts.state": "Stand",
  "counts.count": "Inventur",
  "counts.name": "Inventur {number} · {place}",
  "counts.progress": "Gezählt",
  "counts.ofLines": "{counted} von {lines}",
  "counts.differences": "Differenzen",
  "counts.startedBy": "Begonnen",
  "counts.startedOn": "begonnen von {by}, {when}",
  "counts.active": "Offen und wartend",
  "counts.none": "Noch keine Inventuren",
  "counts.noneDetail": "Zählen Sie ein Lager vollständig, einen Lagerplatz, die fälligen Artikel nach ihrer Klasse oder eine Kategorie.",
  "counts.noActive": "Keine Inventur ist offen oder wartet.",
  "counts.wholeWarehouse": "Das ganze Lager",
  "counts.chooseCategory": "Eine Kategorie wählen",
  "counts.lines": "Zeilen",
  "counts.expected": "Erwartet",
  "counts.counted": "Gezählt",
  "counts.countedOf": "Gezählt {name} {place}",
  "counts.difference": "Differenz",
  "counts.differenceValue": "Wert der Differenzen",
  "counts.blind": "Eine Blindinventur: was der Bestand sagt, sieht die genehmigende Person, sobald die Inventur gesendet ist.",
  "counts.waiting": "Zur Genehmigung gesendet. Eine Führungskraft genehmigt sie oder schickt sie zum erneuten Zählen zurück.",
  "counts.returnedBy": "Zurückgeschickt von {name}",
  "counts.scan": "Einen Code scannen oder tippen",
  "counts.scanHint": "Jeder Scan zählt eins mehr, beim Barcode einer Packung in deren Einheit.",
  "counts.add": "Eins zählen",
  "counts.added": "{code} gezählt.",
  "counts.saved": "{name} gespeichert.",
  "counts.noLines": "Noch nichts zu zählen: scannen Sie, was da ist.",
  "counts.submit": "Zur Genehmigung senden",
  "counts.sent": "Zur Genehmigung gesendet.",
  "counts.approve": "Genehmigen",
  "counts.approved": "Genehmigt: die Differenzen sind jetzt Bewegungen.",
  "counts.return": "Zurückschicken",
  "counts.returnTitle": "Inventur {number} zurückschicken",
  "counts.whatAgain": "Was erneut zu zählen ist",
  "counts.returned": "Zum erneuten Zählen zurückgeschickt.",
  "counts.cancel": "Inventur abbrechen",
  "counts.cancelled": "Die Inventur ist abgebrochen.",
  "countKind.full": "Vollständig",
  "countKind.cycle": "Permanent",
  "countKind.partial": "Kategorie",
  "countKind.fullDetail": "Jeder Artikel mit Bestand im Lager oder auf einem Lagerplatz.",
  "countKind.cycleDetail": "Die nach ihrer Klasse fälligen Artikel: A öfter, C seltener, wie die Datei es festlegt.",
  "countKind.partialDetail": "Die Artikel einer Kategorie.",
  "countState.open": "Wird gezählt",
  "countState.submitted": "Wartet auf Genehmigung",
  "countState.approved": "Genehmigt",
  "countState.cancelled": "Abgebrochen",
  "approvals.title": "Zu genehmigen",
  "approvals.description": "Inventuren und Korrekturen, die den Bestand ändern, sobald Sie sie genehmigen. Niemand genehmigt seine eigenen.",
  "approvals.nothing": "Nichts wartet auf Sie",
  "approvals.nothingDetail": "Zur Genehmigung gesendete Inventuren und Korrekturen, die mehr wert sind, als die Datei erlaubt, kommen hierher.",
  "approvals.counts": "Inventuren",
  "approvals.adjustments": "Korrekturen",
  "approvals.noCounts": "Keine Inventur wartet.",
  "approvals.noAdjustments": "Keine Korrektur wartet.",
  "approvals.sentBy": "Gesendet von",
  "approvals.review": "Prüfen",
  "approvals.reject": "Ablehnen",
  "approvals.rejectTitle": "Die Korrektur von {name} ablehnen",
  "approvals.why": "Warum",
  "approvals.adjustmentApproved": "{name} korrigiert.",
  "approvals.adjustmentRejected": "Die Korrektur von {name} ist abgelehnt.",
  "reorder.title": "Nachbestellen",
  "reorder.description": "Artikel unter ihrem Mindestbestand, mit der Menge, die sie auf den Höchstbestand bringt.",
  "reorder.download": "CSV herunterladen",
  "reorder.lines": "Zu bestellen",
  "reorder.out": "Nicht vorrätig",
  "reorder.estimate": "Geschätzte Kosten",
  "reorder.atCost": "Zum heutigen Stückwert",
  "reorder.suggested": "Zu bestellen",
  "reorder.orderValue": "Kosten",
  "reorder.lastReceived": "Letzter Zugang",
  "reorder.none": "Nichts liegt unter seinem Mindestbestand",
  "reorder.noneDetail": "Artikel mit einem Mindestbestand erscheinen hier, wenn ihr Bestand darunter fällt.",
  "reorder.purchasing": "Ihr Einkaufswerkzeug kann diese Liste mit GET /api/v1/reorder lesen.",
  "reports.title": "Berichte",
  "reports.description": "Der Bestandswert, was sich nicht bewegt, ablaufende Chargen, die ABC-Klassen und was ein- und ausging.",
  "reports.value": "Wert",
  "reports.slow": "Ladenhüter",
  "reports.expiring": "Ablaufend",
  "reports.abc": "ABC",
  "reports.flow": "Ein- und Ausgang",
  "reports.by": "Nach",
  "reports.byValue.warehouse": "Lager",
  "reports.byValue.category": "Kategorie",
  "reports.byValue.item": "Artikel",
  "reports.valueBy": "Wert nach {by}",
  "reports.total": "Gesamtwert",
  "reports.slowTitle": "Seit {days} Tagen kein Abgang",
  "reports.lastOut": "Letzter Abgang",
  "reports.never": "Nie",
  "reports.noSlow": "Alles auf Lager hat sich zuletzt bewegt.",
  "reports.expiringTitle": "Läuft in {days} Tagen ab oder ist abgelaufen",
  "reports.noExpiring": "Keine Charge auf Lager läuft bald ab.",
  "reports.countedEvery": "Alle {days} Tage gezählt",
  "reports.class": "Klasse",
  "reports.outValue": "Abgang nach Wert",
  "reports.share": "Anteil",
  "reports.from": "Von",
  "reports.to": "Bis",
  "reports.in": "Zugang",
  "reports.out": "Abgang",
  "reports.inValue": "Zugang nach Wert",
  "reports.noFlow": "An diesen Tagen hat sich nichts bewegt.",
  "labels.title": "Etiketten",
  "labels.description": "Etiketten mit QR-Code und Barcode für Artikel und Lagerplätze; der Scanner liest sie wieder.",
  "labels.print_one": "{count} Etikett drucken",
  "labels.print_other": "{count} Etiketten drucken",
  "labels.kind": "Etiketten für",
  "labels.items": "Artikel",
  "labels.locations": "Lagerplätze",
  "labels.copies": "Je Artikel",
  "labels.choose": "Artikel",
  "labels.preview": "Etiketten",
  "labels.previewDetail": "62 mm breit; das Papier legt der Druckdialog des Browsers fest.",
  "labels.nothing": "Wählen Sie Artikel oder ein Lager mit Lagerplätzen.",
  "transfer.title": "Import und Export",
  "transfer.description": "Artikel und Anfangsbestand aus einer Tabelle, und Bestand und Bewegungen als CSV für Ihre Buchhaltung.",
  "transfer.export": "Export",
  "transfer.exportDetail": "UTF-8-CSV, getrennt, wie die Einstellungsdatei es sagt.",
  "transfer.stock": "Der Bestand jetzt",
  "transfer.moves": "Bewegungen in diesen Tagen",
  "transfer.import": "Import",
  "transfer.importDetail":
    "Überschriften auf Englisch, Türkisch oder Deutsch. Eine neue Artikelnummer legt einen Artikel an; eine Menge wird einmal als Anfangsbestand eingebucht.",
  "transfer.choose": "Eine CSV wählen",
  "transfer.check": "Prüfen",
  "transfer.importIt": "Importieren",
  "transfer.preview": "Was der Import tut",
  "transfer.wouldDo": "{added} anzulegen, {changed} zu ändern, {stocked} Mengen einzubuchen, {duplicates} schon eingebucht, {skipped} mit einem Problem.",
  "transfer.line": "Zeile {line}: {error}",
  "transfer.imported": "Importiert: {added} angelegt, {changed} geändert, {stocked} Mengen eingebucht, {duplicates} schon eingebucht, {skipped} übersprungen.",
  "transfer.template": "Ein Beispiel",
  "transfer.last": "Letzte Importe",
  "transfer.file": "Datei",
  "transfer.result": "Ergebnis",
  "transfer.summary": "{added} angelegt, {stocked} eingebucht, {skipped} übersprungen",
  "integrations.title": "Integrationen",
  "integrations.description": "Verkäufe aus Invoices nehmen Ware aus dem Bestand; was Purchasing erhält, kommt hinein.",
  "integrations.invoices": "Ware auf ausgestellten Rechnungen verlässt den Bestand; Gutschriften und stornierte Rechnungen bringen sie zurück.",
  "integrations.purchasing": "Ware, die zu seinen Bestellungen eingeht, kommt in den Bestand, jede Lieferung einmal.",
  "integrations.state.ok": "Funktioniert",
  "integrations.sales": "{count} Rechnungszeilen übernommen, aus {warehouse}",
  "integrations.okAt": "Zuletzt gelesen {when}",
  "integrations.unmatched": "Noch nicht übernommene Zeilen",
  "integrations.unmatchedDetail":
    "Ihr Artikel oder ihre Einheit ist hier nicht bekannt, oder das Datum der Charge fehlt. Beheben Sie das; beim nächsten Lesen werden sie übernommen.",
  "integrations.why": "Warum",
  "integrations.other": "Andere Werkzeuge",
  "integrations.otherDetail": "Senden eine Lieferung, einmal je external_id, und lesen den Bestand und was zu bestellen ist.",
  "integrations.from": "Von",
  "integrations.receipts_other": "{count} Wareneingänge, der letzte {when}",
};

type Key = keyof typeof EN;

const WORDS: Record<Locale, Record<Key, string>> = { en: EN, tr: TR, de: DE };

/** The story's words in the language picked in the toolbar, with {placeholders} filled. */
function useW() {
  const { locale } = useBrand();
  const w = WORDS[locale] ?? EN;
  const t = (k: Key, v: Record<string, string | number> = {}) => w[k].replace(/\{(\w+)\}/g, (_, x: string) => String(v[x] ?? ""));
  return { t, locale };
}
type W = ReturnType<typeof useW>;

/** Units, warehouses, categories and reasons as the file names them, in each language. */
const NAMES: Record<Locale, Record<string, string>> = {
  en: {
    C62: "piece",
    MTR: "metre",
    BX: "box",
    ist: "Istanbul",
    ank: "Ankara",
    cables: "Cables",
    power: "Power",
    medical: "Medical",
    network: "Network",
    clothing: "Clothing",
    office: "Office supplies",
    damaged: "Damaged",
    lost: "Lost",
    found: "Found",
    internal: "Internal use",
    sample: "Sample",
    size: "Size",
    colour: "Colour",
    red: "Red",
    countReason: "Count",
  },
  tr: {
    C62: "adet",
    MTR: "metre",
    BX: "kutu",
    ist: "İstanbul",
    ank: "Ankara",
    cables: "Kablolar",
    power: "Güç",
    medical: "Medikal",
    network: "Ağ",
    clothing: "Giyim",
    office: "Ofis malzemesi",
    damaged: "Hasarlı",
    lost: "Kayıp",
    found: "Bulundu",
    internal: "İç kullanım",
    sample: "Numune",
    size: "Beden",
    colour: "Renk",
    red: "Kırmızı",
    countReason: "Sayım",
  },
  de: {
    C62: "Stück",
    MTR: "Meter",
    BX: "Karton",
    ist: "Istanbul",
    ank: "Ankara",
    cables: "Kabel",
    power: "Strom",
    medical: "Medizin",
    network: "Netzwerk",
    clothing: "Kleidung",
    office: "Büromaterial",
    damaged: "Beschädigt",
    lost: "Verloren",
    found: "Gefunden",
    internal: "Eigenbedarf",
    sample: "Muster",
    size: "Größe",
    colour: "Farbe",
    red: "Rot",
    countReason: "Zählung",
  },
};
const nameOf = (id: string, l: string) => NAMES[l as Locale]?.[id] ?? NAMES.en[id] ?? id;

/* ------------------------------------------------------------------ data */

// Amounts are kuruş, as the API gives them.
const money = (k: number, locale: string) => `${new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(k / 100)} TL`;
const num = (n: number, locale: string) => new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format(n);
const dayName = (d: string, locale: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
/** A quantity as typed, 12,5 or 12.5; null when it is not one. */
const parseQty = (raw: string) => (/^-?\d+([.,]\d+)?$/.test(raw.trim()) ? Number(raw.trim().replace(",", ".")) : null);

const ME = "Emily Clark";
const TODAY = "2026-11-16";
/** An adjustment worth more than this waits for approval: adjustments_over in the file. */
const ADJUSTMENTS_OVER = 250_000;

type WarehouseId = "ist" | "ank";
const WAREHOUSES: Array<{ id: WarehouseId; locations: string[] }> = [
  { id: "ist", locations: ["A-01", "A-02", "A-03", "B-01", "B-02"] },
  { id: "ank", locations: ["R-1", "R-2"] },
];

type Tracking = "none" | "lot" | "serial";
type Level = "ok" | "low" | "out";
interface Stock {
  wh: WarehouseId;
  loc: string;
  lot?: string;
  expires?: string;
  qty: number;
}
interface Item {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: "C62" | "MTR";
  tracking: Tracking;
  barcode?: string;
  min?: number;
  max?: number;
  cost: number;
  abc: "a" | "b" | "c";
  /** How many of its unit are in a box, and the box's barcode. */
  box?: { factor: number; barcode: string };
  group?: string;
  size?: string;
  stock: Stock[];
  /** What went out in a year, by value. */
  outValue: number;
  lastOut?: string;
  lastIn?: string;
  archived?: boolean;
}

const ITEMS: Item[] = [
  {
    id: "i1",
    sku: "CBL-USB-C",
    name: "USB-C cable 1 m",
    category: "cables",
    unit: "C62",
    tracking: "none",
    barcode: "8690000000012",
    min: 20,
    max: 120,
    cost: 4_500,
    abc: "a",
    box: { factor: 10, barcode: "18690000000019" },
    stock: [
      { wh: "ist", loc: "A-01", qty: 30 },
      { wh: "ank", loc: "R-1", qty: 12 },
    ],
    outValue: 4_185_000,
    lastOut: "2026-11-14",
    lastIn: "2026-11-10",
  },
  {
    id: "i2",
    sku: "ADP-65W",
    name: "Charger 65 W",
    category: "power",
    unit: "C62",
    tracking: "none",
    barcode: "8690000000029",
    min: 10,
    max: 40,
    cost: 62_000,
    abc: "a",
    stock: [{ wh: "ist", loc: "A-02", qty: 6 }],
    outValue: 5_890_000,
    lastOut: "2026-11-13",
    lastIn: "2026-10-06",
  },
  {
    id: "i3",
    sku: "SRM-500",
    name: "Saline 500 ml",
    category: "medical",
    unit: "C62",
    tracking: "lot",
    barcode: "8690000000036",
    min: 50,
    cost: 2_000,
    abc: "b",
    stock: [
      { wh: "ist", loc: "B-01", lot: "L2611", expires: "2026-12-05", qty: 24 },
      { wh: "ist", loc: "B-01", lot: "L2703", expires: "2027-06-30", qty: 60 },
    ],
    outValue: 960_000,
    lastOut: "2026-11-12",
    lastIn: "2026-10-28",
  },
  {
    id: "i4",
    sku: "MSK-FFP2",
    name: "FFP2 mask",
    category: "medical",
    unit: "C62",
    tracking: "lot",
    min: 100,
    max: 400,
    cost: 1_800,
    abc: "b",
    stock: [],
    outValue: 810_000,
    lastOut: "2026-11-09",
    lastIn: "2026-08-18",
  },
  {
    id: "i5",
    sku: "RTR-AX3",
    name: "Wi-Fi router AX3",
    category: "network",
    unit: "C62",
    tracking: "serial",
    min: 2,
    cost: 285_000,
    abc: "a",
    stock: [
      { wh: "ist", loc: "A-03", lot: "AX3-0417", qty: 1 },
      { wh: "ist", loc: "A-03", lot: "AX3-0418", qty: 1 },
      { wh: "ist", loc: "A-03", lot: "AX3-0421", qty: 1 },
    ],
    outValue: 3_420_000,
    lastOut: "2026-11-05",
    lastIn: "2026-10-20",
  },
  {
    id: "i6",
    sku: "TSH-RED-M",
    name: "T-shirt, red, M",
    category: "clothing",
    unit: "C62",
    tracking: "none",
    min: 10,
    max: 40,
    cost: 14_000,
    abc: "c",
    group: "T-shirt",
    size: "M",
    stock: [{ wh: "ist", loc: "B-02", qty: 18 }],
    outValue: 224_000,
    lastOut: "2026-10-30",
    lastIn: "2026-09-15",
  },
  {
    id: "i7",
    sku: "TSH-RED-L",
    name: "T-shirt, red, L",
    category: "clothing",
    unit: "C62",
    tracking: "none",
    min: 10,
    max: 40,
    cost: 14_000,
    abc: "c",
    group: "T-shirt",
    size: "L",
    stock: [{ wh: "ist", loc: "B-02", qty: 4 }],
    outValue: 406_000,
    lastOut: "2026-11-11",
    lastIn: "2026-09-15",
  },
  {
    id: "i8",
    sku: "CBL-CAT6",
    name: "Cat 6 cable",
    category: "cables",
    unit: "MTR",
    tracking: "none",
    cost: 1_250,
    abc: "c",
    stock: [{ wh: "ank", loc: "R-2", qty: 305.5 }],
    outValue: 312_500,
    lastOut: "2026-10-22",
    lastIn: "2026-06-03",
  },
  {
    id: "i9",
    sku: "TNR-83A",
    name: "Toner 83A",
    category: "office",
    unit: "C62",
    tracking: "none",
    barcode: "8690000000098",
    cost: 135_000,
    abc: "c",
    stock: [{ wh: "ist", loc: "B-02", qty: 3 }],
    outValue: 135_000,
    lastOut: "2026-06-19",
    lastIn: "2026-05-11",
  },
];

const inPlace = (i: Item, wh: WarehouseId | "all" = "all", loc?: string) =>
  i.stock.filter((s) => (wh === "all" || s.wh === wh) && (!loc || s.loc === loc)).reduce((n, s) => n + s.qty, 0);
const levelOf = (i: Item): Level => {
  const n = inPlace(i);
  return n <= 0 ? "out" : i.min !== undefined && n < i.min ? "low" : "ok";
};
const valueOf = (i: Item) => Math.round(inPlace(i) * i.cost);
const LEVEL_RANK: Record<Level, number> = { out: 0, low: 1, ok: 2 };

type Kind = "receipt" | "issue" | "transfer" | "adjustment";
type MoveType = Kind | "count" | "sale";
interface Place {
  wh: WarehouseId;
  loc?: string;
}
interface Move {
  id: string;
  date: string;
  type: MoveType;
  item: string;
  lot?: string;
  from?: Place;
  to?: Place;
  qty: number;
  /** A reason from the file, by its name's key. */
  reason?: string;
  note?: string;
  reference?: string;
  partner?: string;
  by: string;
  reversal?: boolean;
  reversed?: boolean;
}

const MOVES: Move[] = [
  { id: "m9", date: "2026-11-14", type: "sale", item: "i1", from: { wh: "ist", loc: "A-01" }, qty: 8, reference: "FTR2026000000412", by: "Invoices" },
  { id: "m8", date: "2026-11-13", type: "sale", item: "i2", from: { wh: "ist", loc: "A-02" }, qty: 2, reference: "FTR2026000000409", by: "Invoices" },
  { id: "m7", date: "2026-11-12", type: "issue", item: "i3", lot: "L2611", from: { wh: "ist", loc: "B-01" }, qty: 6, reason: "internal", by: "Mert Kaya" },
  {
    id: "m6",
    date: "2026-11-11",
    type: "transfer",
    item: "i1",
    from: { wh: "ist", loc: "A-01" },
    to: { wh: "ank", loc: "R-1" },
    qty: 12,
    reference: "WO-118",
    by: "Mert Kaya",
  },
  {
    id: "m5",
    date: "2026-11-10",
    type: "receipt",
    item: "i1",
    to: { wh: "ist", loc: "A-01" },
    qty: 40,
    reference: "PO-2026-0028",
    partner: "Bilişim Dağıtım A.Ş.",
    by: "Purchasing",
  },
  {
    id: "m4",
    date: "2026-11-09",
    type: "adjustment",
    item: "i4",
    lot: "M2508",
    from: { wh: "ist", loc: "B-01" },
    qty: 3,
    reason: "damaged",
    by: "Selin Demir",
  },
  {
    id: "m3",
    date: "2026-10-28",
    type: "receipt",
    item: "i3",
    lot: "L2703",
    to: { wh: "ist", loc: "B-01" },
    qty: 60,
    reference: "IRS-7731",
    partner: "Ege Medikal",
    by: "Mert Kaya",
  },
  { id: "m2", date: "2026-10-26", type: "count", item: "i6", from: { wh: "ist", loc: "B-02" }, qty: 1, reason: "countReason", by: "Selin Demir" },
];

type CountState = "open" | "submitted" | "approved" | "cancelled";
type CountKind = "full" | "cycle" | "partial";
interface CountLine {
  item: string;
  loc: string;
  lot?: string;
  expected: number;
  counted: number | null;
}
interface Count {
  id: string;
  number: number;
  wh: WarehouseId;
  loc?: string;
  kind: CountKind;
  state: CountState;
  by: string;
  at: string;
  note?: string;
  comment?: string;
  lines: CountLine[];
}

const COUNTS: Count[] = [
  {
    id: "c14",
    number: 14,
    wh: "ist",
    kind: "cycle",
    state: "open",
    by: ME,
    at: "2026-11-16",
    lines: [
      { item: "i1", loc: "A-01", expected: 30, counted: 30 },
      { item: "i2", loc: "A-02", expected: 6, counted: null },
      { item: "i3", loc: "B-01", lot: "L2611", expected: 24, counted: null },
    ],
  },
  {
    id: "c13",
    number: 13,
    wh: "ank",
    kind: "full",
    state: "submitted",
    by: "Selin Demir",
    at: "2026-11-15",
    lines: [
      { item: "i1", loc: "R-1", expected: 12, counted: 11 },
      { item: "i8", loc: "R-2", expected: 305.5, counted: 300 },
    ],
  },
  {
    id: "c12",
    number: 12,
    wh: "ist",
    loc: "B-02",
    kind: "full",
    state: "approved",
    by: "Mert Kaya",
    at: "2026-10-26",
    lines: [
      { item: "i6", loc: "B-02", expected: 19, counted: 18 },
      { item: "i7", loc: "B-02", expected: 4, counted: 4 },
      { item: "i9", loc: "B-02", expected: 3, counted: 3 },
    ],
  },
];
const countedOf = (c: Count) => c.lines.filter((l) => l.counted !== null).length;
const differenceOf = (l: CountLine) => (l.counted === null ? 0 : Math.round((l.counted - l.expected) * 1000) / 1000);

interface Adjustment {
  id: string;
  item: string;
  lot?: string;
  place: Place;
  qty: number;
  reason: string;
  note?: string;
  by: string;
  at: string;
}
const ADJUSTMENTS: Adjustment[] = [
  {
    id: "a1",
    item: "i5",
    lot: "AX3-0421",
    place: { wh: "ist", loc: "A-03" },
    qty: -1,
    reason: "damaged",
    note: "Dropped while unpacking",
    by: "Mert Kaya",
    at: "2026-11-15",
  },
];

type Scenario = "normal" | "empty" | "loading" | "error" | "noCamera";

const LEVEL_TONE: Record<Level, Tone> = { ok: "success", low: "warning", out: "danger" };
const MOVE_TONE: Record<MoveType, Tone> = { receipt: "success", issue: "info", transfer: "neutral", adjustment: "warning", count: "warning", sale: "info" };
const COUNT_TONE: Record<CountState, Tone> = { open: "info", submitted: "warning", approved: "success", cancelled: "neutral" };

/** The parts every page of the story shares: the stock as it is now, and what changes it. */
interface Ctx {
  w: W;
  items: Item[];
  moves: Move[];
  counts: Count[];
  adjustments: Adjustment[];
  /** Whether the member sees values: viewers and up do. */
  viewer: boolean;
  scenario: Scenario;
  apply: (m: Omit<Move, "id" | "date" | "by"> & { by?: string }) => void;
  setMoves: (fn: (m: Move[]) => Move[]) => void;
  setItem: (i: Item) => void;
  setCount: (c: Count) => void;
  setAdjustments: (fn: (a: Adjustment[]) => Adjustment[]) => void;
  openItem: (id: string | undefined) => void;
  openCount: (id: string | undefined) => void;
}

const itemOf = (ctx: Ctx, id: string) => ctx.items.find((i) => i.id === id)!;
const qtyOf = (n: number, unit: string, w: W) => `${num(n, w.locale)} ${nameOf(unit, w.locale)}`;
const placeName = (p: Place | undefined, w: W) => (p ? [nameOf(p.wh, w.locale), p.loc].filter(Boolean).join(" · ") : "");
const sideOf = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "");
const signed = (n: number, locale: string) => `${sideOf(n)}${num(Math.abs(n), locale)}`;
const warehouseOptions = (w: W) => WAREHOUSES.map((x) => ({ value: x.id, label: nameOf(x.id, w.locale) }));
const locationsOf = (wh: string) => WAREHOUSES.find((x) => x.id === wh)?.locations ?? [];

/** Whatever a code names: a product by SKU or barcode, a box, a lot or serial number, or a location. */
function lookup(items: Item[], raw: string) {
  const code = raw.trim();
  const place = WAREHOUSES.flatMap((x) => x.locations.map((loc) => ({ wh: x.id, loc }))).find((p) => `${p.wh}/${p.loc}` === code || p.loc === code);
  if (place) return { place };
  for (const item of items) {
    if (item.sku === code || item.barcode === code) return { item, count: 1 };
    if (item.box?.barcode === code) return { item, count: item.box.factor, box: true };
    const lot = item.stock.find((s) => s.lot === code);
    if (lot) return { item, count: 1, lot };
  }
  return null;
}

/* ------------------------------------------------------------ small parts */

function Notice({ children, tone }: { children: ReactNode; tone?: "danger" }) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`mb-2.5 rounded-md px-3 py-2 text-sm text-fg ${tone === "danger" ? "bg-danger-soft" : "bg-success-soft"}`}
    >
      {children}
    </div>
  );
}

function LevelBadge({ level, w }: { level: Level; w: W }) {
  return <StatusBadge tone={LEVEL_TONE[level]}>{w.t(`level.${level}`)}</StatusBadge>;
}

/** A product's name, opening its page, over its SKU and lot. */
function ItemName({ ctx, id, lot }: { ctx: Ctx; id: string; lot?: string }) {
  const i = itemOf(ctx, id);
  return (
    <span className="flex min-w-0 flex-col">
      <button type="button" className="truncate text-start font-medium text-fg hover:underline" onClick={() => ctx.openItem(id)}>
        {i.name}
      </button>
      <span className="font-mono text-2xs text-fg-muted">{[i.sku, lot].filter(Boolean).join(" · ")}</span>
    </span>
  );
}

function Code({ children, label }: { children: ReactNode; label: string }) {
  return (
    <pre
      aria-label={label}
      className="m-0 whitespace-pre-wrap rounded-md bg-canvas px-2.5 py-2 font-mono text-2xs leading-relaxed text-fg [overflow-wrap:anywhere]"
    >
      {children}
    </pre>
  );
}

const SIDE = "grid gap-2.5 grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_340px]";
const HALVES = "grid gap-2.5 grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]";
const LIST = "m-0 flex list-none flex-col gap-1.5 p-0 text-xs";

/** Loading and failing look the same on every page. */
function Unloaded({ ctx, title }: { ctx: Ctx; title: string }) {
  return <PageHeader title={title} description={ctx.w.t(ctx.scenario === "loading" ? "loading" : "loadFailed")} />;
}
const unloaded = (ctx: Ctx) => ctx.scenario === "loading" || ctx.scenario === "error";

/* -------------------------------------------------------------- movements */

const REASONS: Record<Kind, string[]> = { receipt: [], transfer: [], issue: ["internal", "sample"], adjustment: ["damaged", "lost", "found"] };

/** Receiving, issuing, moving or adjusting one product. */
function MoveDialog({
  ctx,
  item: given,
  kind = "receipt",
  onClose,
  onDone,
}: {
  ctx: Ctx;
  item?: Item;
  kind?: Kind;
  onClose: () => void;
  onDone: (text: string) => void;
}) {
  const { w } = ctx;
  const { t, locale } = w;
  const [type, setType] = useState<Kind>(kind);
  const [sku, setSku] = useState(given?.sku ?? "");
  const [f, setF] = useState({
    wh: "ist",
    loc: given?.stock[0]?.loc ?? "",
    qty: "",
    unit: "",
    lot: "",
    expires: "",
    toWh: "ank",
    toLoc: "",
    cost: "",
    partner: "",
    reason: "",
    reference: "",
    note: "",
  });
  const [error, setError] = useState<string | null>(null);
  const item = given ?? ctx.items.find((i) => i.sku === sku.trim() || i.barcode === sku.trim());
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const locations = (wh: string) => [{ value: "", label: t("moves.noLocation") }, ...locationsOf(wh).map((l) => ({ value: l, label: l }))];
  const reasons = REASONS[type];
  const save = () => {
    const typed = parseQty(f.qty);
    if (!item || typed === null || typed === 0 || (type !== "adjustment" && typed < 0)) return setError(t("moves.badQuantity"));
    const n = typed * (f.unit === "BX" ? (item.box?.factor ?? 1) : 1);
    const here: Place = { wh: f.wh as WarehouseId, ...(f.loc && { loc: f.loc }) };
    const there: Place = { wh: f.toWh as WarehouseId, ...(f.toLoc && { loc: f.toLoc }) };
    const common = { item: item.id, ...(f.lot && { lot: f.lot }), ...(f.reason && { reason: f.reason }), ...(f.reference && { reference: f.reference }) };
    if (type === "adjustment" && Math.abs(n) * item.cost > ADJUSTMENTS_OVER) {
      ctx.setAdjustments((a) => [
        ...a,
        { id: `a${a.length + 2}`, item: item.id, place: here, qty: n, reason: f.reason, by: ME, at: TODAY, ...(f.note && { note: f.note }) },
      ]);
      return onDone(t("moves.pending", { name: item.name }));
    }
    const out = type === "issue" || type === "transfer" || n < 0;
    ctx.apply({
      type,
      qty: Math.abs(n),
      ...common,
      ...(out && { from: here }),
      ...(type === "transfer" ? { to: there } : !out && { to: here }),
      ...(f.partner && { partner: f.partner }),
    });
    onDone(
      t(`moves.done.${type}`, {
        name: item.name,
        quantity: qtyOf(type === "adjustment" ? n : Math.abs(n), item.unit, w),
        place: placeName(type === "transfer" ? there : here, w),
      }),
    );
  };
  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={given ? t("moves.titleFor", { name: given.name }) : t("moves.new")}
      size="lg"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      footer={
        <>
          <Button type="button" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" variant="primary" disabled={!sku.trim() || !f.qty.trim() || (reasons.length > 0 && !f.reason)}>
            {t(`moves.save.${type}`)}
          </Button>
        </>
      }
    >
      {error && <Notice tone="danger">{error}</Notice>}
      <SegmentedControl
        label={t("moves.type")}
        value={type}
        onChange={(v) => (setType(v), setF({ ...f, reason: "" }))}
        className="mb-2.5"
        options={(["receipt", "issue", "transfer", "adjustment"] as const).map((k) => ({ value: k, label: t(`kind.${k}`) }))}
      />
      <div className="grid gap-2.5 sm:grid-cols-2">
        {!given && (
          <div className="sm:col-span-2">
            <TextField label={t("moves.product")} hint={t("moves.productHint")} mono value={sku} onChange={(e) => setSku(e.target.value)} required />
            {item && <p className="mb-0 mt-1 text-xs text-fg-muted">{`${item.name} · ${qtyOf(inPlace(item), item.unit, w)}`}</p>}
          </div>
        )}
        <SelectField
          label={type === "receipt" ? t("moves.intoWarehouse") : t("moves.fromWarehouse")}
          value={f.wh}
          onChange={set("wh")}
          options={warehouseOptions(w)}
        />
        <SelectField label={t("item.location")} value={f.loc} onChange={set("loc")} options={locations(f.wh)} />
        {type === "transfer" && (
          <>
            <SelectField label={t("moves.toWarehouse")} value={f.toWh} onChange={set("toWh")} options={warehouseOptions(w)} />
            <SelectField label={t("moves.toLocation")} value={f.toLoc} onChange={set("toLoc")} options={locations(f.toWh)} />
          </>
        )}
        <div className="grid grid-cols-2 gap-2.5">
          <TextField
            label={t("moves.quantity")}
            hint={type === "adjustment" ? t("moves.adjustHint") : undefined}
            value={f.qty}
            onChange={set("qty")}
            inputMode="decimal"
            required
          />
          <SelectField
            label={t("item.unit")}
            value={f.unit}
            onChange={set("unit")}
            options={[
              { value: "", label: item ? nameOf(item.unit, locale) : "–" },
              ...(item?.box ? [{ value: "BX", label: `${nameOf("BX", locale)} (${item.box.factor})` }] : []),
            ]}
          />
        </div>
        {reasons.length > 0 && (
          <SelectField
            label={t("moves.reason")}
            value={f.reason}
            onChange={set("reason")}
            options={[{ value: "", label: t("moves.chooseReason") }, ...reasons.map((r) => ({ value: r, label: nameOf(r, locale) }))]}
          />
        )}
        {item && item.tracking !== "none" && (
          <TextField
            label={t(item.tracking === "lot" ? "item.lot" : "moves.serials")}
            hint={type !== "receipt" ? t("moves.lotHint") : item.tracking === "serial" ? t("moves.serialsHint") : undefined}
            mono
            value={f.lot}
            onChange={set("lot")}
            required={type === "receipt"}
          />
        )}
        {item?.tracking === "lot" && type === "receipt" && (
          <TextField label={t("item.expiry")} type="date" value={f.expires} onChange={set("expires")} required />
        )}
        {type === "receipt" && (
          <>
            <TextField label={t("moves.unitCost")} hint={t("moves.unitCostHint")} value={f.cost} onChange={set("cost")} inputMode="decimal" />
            <TextField label={t("moves.supplier")} value={f.partner} onChange={set("partner")} />
          </>
        )}
        <TextField
          label={t("moves.reference")}
          hint={t(type === "receipt" ? "moves.referenceReceipt" : "moves.referenceHint")}
          value={f.reference}
          onChange={set("reference")}
        />
        <TextField label={t("moves.note")} value={f.note} onChange={set("note")} />
      </div>
    </Dialog>
  );
}

const moveSign = (m: Move) => (m.to && !m.from ? "+" : m.from && !m.to ? "−" : "");
/** Where a movement went from and to; a location's name such as A-01 stays on one line. */
function Where({ from, to, w }: { from?: Place; to?: Place; w: W }) {
  const name = (p?: Place) => <span className="whitespace-nowrap">{placeName(p, w)}</span>;
  return from && to ? (
    <>
      {name(from)} → {name(to)}
    </>
  ) : (
    name(from ?? to)
  );
}

const FILTERS = {
  all: null,
  in: ["receipt"],
  out: ["issue", "sale"],
  transfer: ["transfer"],
  corrections: ["adjustment", "count"],
} satisfies Record<string, MoveType[] | null>;
type Filter = keyof typeof FILTERS;

function MovesPage(ctx: Ctx) {
  const { w, viewer } = ctx;
  const { t, locale } = w;
  const [filter, setFilter] = useState<Filter>("all");
  const [wh, setWh] = useState<WarehouseId | "all">("all");
  const [adding, setAdding] = useState(false);
  const [reversing, setReversing] = useState<Move | null>(null);
  const [why, setWhy] = useState("");
  const [note, setNote] = useState<string | null>(null);
  if (unloaded(ctx)) return <Unloaded ctx={ctx} title={t("moves.title")} />;
  const types: readonly MoveType[] | null = FILTERS[filter];
  const rows = ctx.moves.filter((m) => (!types || types.includes(m.type)) && (wh === "all" || m.from?.wh === wh || m.to?.wh === wh));
  const reverse = () => {
    const m = reversing!;
    ctx.apply({ type: m.type, item: m.item, lot: m.lot, qty: m.qty, from: m.to, to: m.from, note: why, reversal: true });
    ctx.setMoves((ms) => ms.map((x) => (x.id === m.id ? { ...x, reversed: true } : x)));
    setNote(t("moves.reversed", { name: itemOf(ctx, m.item).name }));
    setReversing(null);
    setWhy("");
  };
  const cols: Column<Move>[] = [
    { id: "date", header: t("moves.date"), width: "8rem", cell: (m) => dayName(m.date, locale) },
    {
      id: "type",
      header: t("moves.type"),
      cell: (m) => (
        <span className="flex flex-wrap gap-1">
          <StatusBadge tone={MOVE_TONE[m.type]}>{t(`type.${m.type}`)}</StatusBadge>
          {m.reversal && <StatusBadge tone="neutral">{t("moves.reversal")}</StatusBadge>}
        </span>
      ),
    },
    { id: "item", header: t("moves.product"), width: "24%", cell: (m) => <ItemName ctx={ctx} id={m.item} lot={m.lot} /> },
    { id: "where", header: t("moves.where"), cell: (m) => <Where from={m.from} to={m.to} w={w} /> },
    { id: "qty", header: t("moves.quantity"), align: "right", mono: true, cell: (m) => `${moveSign(m)}${qtyOf(m.qty, itemOf(ctx, m.item).unit, w)}` },
    ...(viewer
      ? [
          {
            id: "value",
            header: t("stock.value"),
            align: "right" as const,
            mono: true,
            cell: (m: Move) => money(Math.round(m.qty * itemOf(ctx, m.item).cost), locale),
          },
        ]
      : []),
    {
      id: "why",
      header: t("moves.reason"),
      cell: (m) => (
        <span className="flex min-w-0 flex-col text-xs">
          <span className="truncate">{m.note ?? (m.reason ? nameOf(m.reason, locale) : (m.reference ?? "–"))}</span>
          {m.partner && <span className="truncate text-fg-muted">{m.partner}</span>}
        </span>
      ),
    },
    { id: "by", header: t("moves.by"), cell: (m) => m.by },
    ...(viewer
      ? [
          {
            id: "actions",
            header: "",
            align: "right" as const,
            cell: (m: Move) =>
              m.reversed ? (
                <span className="text-2xs text-fg-muted">{t("moves.reversedBadge")}</span>
              ) : !m.reversal && m.by !== "Invoices" ? (
                <IconButton label={t("moves.reverse", { name: itemOf(ctx, m.item).name })} size="sm" variant="ghost" onClick={() => setReversing(m)}>
                  <Undo2 />
                </IconButton>
              ) : null,
          },
        ]
      : []),
  ];
  return (
    <>
      <PageHeader
        title={t("moves.title")}
        description={t("moves.description")}
        actions={
          <span className="flex flex-wrap gap-1.5">
            {viewer && <Button icon={<FileDown />}>{t("moves.export")}</Button>}
            <Button variant="primary" icon={<Plus />} onClick={() => setAdding(true)}>
              {t("moves.new")}
            </Button>
          </span>
        }
      />
      {note && <Notice>{note}</Notice>}
      <div className="mb-2.5">
        <FilterBar>
          <div className="max-w-full overflow-x-auto">
            <SegmentedControl
              label={t("moves.type")}
              value={filter}
              onChange={setFilter}
              options={(Object.keys(FILTERS) as Filter[]).map((k) => ({ value: k, label: t(`moves.filter.${k}`) }))}
            />
          </div>
          <SegmentedControl
            label={t("stock.warehouse")}
            value={wh}
            onChange={setWh}
            options={[{ value: "all" as const, label: t("stock.all") }, ...WAREHOUSES.map((x) => ({ value: x.id, label: nameOf(x.id, locale) }))]}
          />
        </FilterBar>
      </div>
      {ctx.moves.length === 0 ? (
        <EmptyState icon={<ArrowLeftRight />} title={t("moves.none")}>
          {t("moves.noneDetail")}
        </EmptyState>
      ) : (
        <Panel flush>
          <DataTable label={t("moves.title")} columns={cols} rows={rows} getRowId={(m) => m.id} minWidth={viewer ? 1040 : 860} empty={t("moves.noMatch")} />
        </Panel>
      )}
      {adding && (
        <MoveDialog
          ctx={ctx}
          onClose={() => setAdding(false)}
          onDone={(text) => {
            setAdding(false);
            setNote(text);
          }}
        />
      )}
      {reversing && (
        <Dialog
          open
          onOpenChange={(o) => !o && setReversing(null)}
          title={t("moves.reverse", { name: itemOf(ctx, reversing.item).name })}
          description={t("moves.reverseDetail", {
            quantity: qtyOf(reversing.qty, itemOf(ctx, reversing.item).unit, w),
            date: dayName(reversing.date, locale),
            where: nameOf((reversing.to ?? reversing.from)!.wh, locale),
          })}
          onSubmit={(e) => {
            e.preventDefault();
            reverse();
          }}
          footer={
            <>
              <Button type="button" onClick={() => setReversing(null)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" variant="primary" disabled={!why.trim()}>
                {t("moves.reverseIt")}
              </Button>
            </>
          }
        >
          <TextField label={t("moves.why")} value={why} onChange={(e) => setWhy(e.target.value)} required />
        </Dialog>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ stock */

/** Adds a product or changes one: how it is known, counted and valued, and when to order it. */
function ItemDialog({ ctx, item, onClose, onSaved }: { ctx: Ctx; item?: Item; onClose: () => void; onSaved: (i: Item) => void }) {
  const { t, locale } = ctx.w;
  const [f, setF] = useState({
    sku: item?.sku ?? "",
    name: item?.name ?? "",
    category: item ? nameOf(item.category, locale) : "",
    barcode: item?.barcode ?? "",
    unit: item?.unit ?? "C62",
    tracking: item?.tracking ?? "none",
    cost: item ? num(item.cost / 100, locale) : "",
    min: item?.min?.toString() ?? "",
    max: item?.max?.toString() ?? "",
    group: item?.group ?? "",
  });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const save = () => {
    const base: Item = item ?? {
      id: `n${f.sku}`,
      sku: f.sku,
      name: f.name,
      category: f.category,
      unit: "C62",
      tracking: "none",
      cost: 0,
      abc: "c",
      stock: [],
      outValue: 0,
    };
    onSaved({
      ...base,
      name: f.name,
      unit: f.unit,
      tracking: f.tracking,
      barcode: f.barcode || undefined,
      min: parseQty(f.min) ?? undefined,
      max: parseQty(f.max) ?? undefined,
      cost: item ? item.cost : Math.round((parseQty(f.cost) ?? 0) * 100),
      group: f.group || undefined,
    });
  };
  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={item ? t("item.edit", { name: item.name }) : t("item.new")}
      size="lg"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      footer={
        <>
          <Button type="button" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" variant="primary" disabled={!f.sku.trim() || !f.name.trim()}>
            {t("common.save")}
          </Button>
        </>
      }
    >
      <div className="grid gap-2.5 sm:grid-cols-2">
        <TextField
          label={t("item.sku")}
          hint={t(item ? "item.skuFixed" : "item.skuHint")}
          mono
          value={f.sku}
          onChange={set("sku")}
          disabled={!!item}
          required
        />
        <TextField label={t("item.name")} value={f.name} onChange={set("name")} required />
        <TextField label={t("item.category")} value={f.category} onChange={set("category")} />
        <TextField label={t("item.barcode")} hint={t("item.barcodeHint")} mono value={f.barcode} onChange={set("barcode")} />
        <SelectField
          label={t("item.unit")}
          value={f.unit}
          onChange={set("unit")}
          options={(["C62", "MTR"] as const).map((u) => ({ value: u, label: nameOf(u, locale) }))}
        />
        <SelectField
          label={t("item.tracking")}
          value={f.tracking}
          onChange={set("tracking")}
          options={(["none", "lot", "serial"] as const).map((x) => ({ value: x, label: t(`tracking.${x}`) }))}
        />
        <TextField label={t("item.min")} hint={t("item.minHint")} value={f.min} onChange={set("min")} inputMode="decimal" />
        <TextField label={t("item.max")} value={f.max} onChange={set("max")} inputMode="decimal" />
        <TextField label={t("item.cost")} hint={t("item.costHint")} value={f.cost} onChange={set("cost")} inputMode="decimal" />
        <TextField label={t("item.group")} hint={t("item.groupHint")} value={f.group} onChange={set("group")} />
      </div>
    </Dialog>
  );
}

function StockPage(ctx: Ctx) {
  const { w, viewer } = ctx;
  const { t, locale } = w;
  const [wh, setWh] = useState<WarehouseId | "all">("all");
  const [level, setLevel] = useState<"all" | "low" | "out">("all");
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  if (unloaded(ctx)) return <Unloaded ctx={ctx} title={t("stock.title")} />;
  const items = ctx.items.filter((i) => !i.archived);
  const s = search.trim().toLowerCase();
  const rows = items.filter(
    (i) =>
      (wh === "all" || i.stock.some((x) => x.wh === wh)) &&
      (level === "all" || levelOf(i) === level) &&
      (!s || [i.sku, i.name, i.barcode].some((x) => x?.toLowerCase().includes(s))),
  );
  const count = (l: Level) => items.filter((i) => levelOf(i) === l).length;
  const cols: Column<Item>[] = [
    { id: "name", header: t("stock.product"), width: "32%", sortValue: (i) => i.name, cell: (i) => <ItemName ctx={ctx} id={i.id} /> },
    { id: "category", header: t("item.category"), sortValue: (i) => nameOf(i.category, locale), cell: (i) => nameOf(i.category, locale) },
    {
      id: "onHand",
      header: t("stock.onHand"),
      align: "right",
      mono: true,
      sortValue: (i) => inPlace(i, wh),
      cell: (i) => qtyOf(inPlace(i, wh), i.unit, w),
    },
    {
      id: "min",
      header: t("item.minMax"),
      align: "right",
      mono: true,
      cell: (i) => (i.min === undefined ? "–" : [i.min, i.max].filter((x) => x !== undefined).join(" – ")),
    },
    { id: "level", header: t("stock.level"), sortValue: (i) => LEVEL_RANK[levelOf(i)], cell: (i) => <LevelBadge level={levelOf(i)} w={w} /> },
    ...(viewer
      ? [{ id: "value", header: t("stock.value"), align: "right" as const, mono: true, sortValue: valueOf, cell: (i: Item) => money(valueOf(i), locale) }]
      : []),
  ];
  const add = (
    <Button variant="primary" icon={<Plus />} onClick={() => setAdding(true)}>
      {t("item.new")}
    </Button>
  );
  return (
    <>
      <PageHeader title={t("stock.title")} description={t("stock.description")} actions={viewer && items.length > 0 && add} />
      {items.length === 0 ? (
        <EmptyState
          icon={<Boxes />}
          title={t("stock.none")}
          action={
            <span className="flex gap-1.5">
              <Button icon={<FileUp />}>{t("stock.import")}</Button>
              {add}
            </span>
          }
        >
          {t("stock.noneDetail")}
        </EmptyState>
      ) : (
        <>
          <KpiGrid minWidth={170} className="mb-2.5">
            <KpiCard label={t("stock.products")} value={String(items.length)} />
            {viewer && (
              <KpiCard
                label={t("stock.value")}
                value={money(
                  items.reduce((n, i) => n + valueOf(i), 0),
                  locale,
                )}
                delta={{ label: t("valuation.average"), intent: "neutral" }}
              />
            )}
            <KpiCard label={t("stock.low")} value={String(count("low"))} tone="warning" />
            <KpiCard label={t("stock.out")} value={String(count("out"))} tone="danger" />
            <KpiCard label={t("stock.expiring")} value="1" tone="warning" />
          </KpiGrid>
          <div className="mb-2.5">
            <FilterBar onClear={level !== "all" || s ? () => (setLevel("all"), setSearch("")) : undefined}>
              <SearchInput label={t("stock.search")} placeholder={t("stock.search")} value={search} onChange={(e) => setSearch(e.target.value)} />
              <SegmentedControl
                label={t("stock.warehouse")}
                value={wh}
                onChange={setWh}
                options={[{ value: "all" as const, label: t("stock.all") }, ...WAREHOUSES.map((x) => ({ value: x.id, label: nameOf(x.id, locale) }))]}
              />
              <SegmentedControl
                label={t("stock.level")}
                value={level}
                onChange={setLevel}
                options={[
                  { value: "all", label: t("stock.all") },
                  { value: "low", label: t("level.low") },
                  { value: "out", label: t("level.out") },
                ]}
              />
            </FilterBar>
          </div>
          <Panel flush>
            <DataTable
              label={t("stock.title")}
              columns={cols}
              rows={rows}
              getRowId={(i) => i.id}
              minWidth={viewer ? 860 : 700}
              defaultSort={{ id: "level", direction: "asc" }}
              empty={t("stock.noMatch")}
            />
          </Panel>
        </>
      )}
      {adding && (
        <ItemDialog
          ctx={ctx}
          onClose={() => setAdding(false)}
          onSaved={(i) => {
            ctx.setItem(i);
            setAdding(false);
            ctx.openItem(i.id);
          }}
        />
      )}
    </>
  );
}

function ItemPage({ ctx, i }: { ctx: Ctx; i: Item }) {
  const { w, viewer } = ctx;
  const { t, locale } = w;
  const [editing, setEditing] = useState(false);
  const [moving, setMoving] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const level = levelOf(i);
  const moves = ctx.moves.filter((m) => m.item === i.id);
  const variants = i.group ? ctx.items.filter((x) => x.group === i.group && x.id !== i.id) : [];
  const archive = () => {
    ctx.setItem({ ...i, archived: !i.archived });
    setNote(t(i.archived ? "item.restored" : "item.archived", { name: i.name }));
  };
  const details: Array<[string, ReactNode]> = [
    [
      t("item.barcode"),
      <span key="barcode" className="font-mono">
        {i.barcode ?? "–"}
      </span>,
    ],
    [t("item.unit"), `${nameOf(i.unit, locale)} (${i.unit})`],
    ...(i.box
      ? [
          [
            nameOf("BX", locale),
            <span key="box">
              {qtyOf(i.box.factor, i.unit, w)}
              <span className="block font-mono text-2xs text-fg-muted">{i.box.barcode}</span>
            </span>,
          ] as [string, ReactNode],
        ]
      : []),
    ...(viewer ? [[t("item.cost"), money(i.cost, locale)] as [string, ReactNode]] : []),
    ...(i.size
      ? ([
          [nameOf("size", locale), i.size],
          [nameOf("colour", locale), nameOf("red", locale)],
        ] as Array<[string, ReactNode]>)
      : []),
  ];
  return (
    <>
      <PageHeader
        title={i.name}
        description={[i.sku, nameOf(i.category, locale), i.group && t("item.variantOf", { group: i.group })].filter(Boolean).join(" · ")}
        meta={
          <span className="flex flex-wrap gap-1">
            <LevelBadge level={level} w={w} />
            {i.tracking !== "none" && <Badge tone="info">{t(`tracking.${i.tracking}`)}</Badge>}
            {i.archived && <Badge tone="neutral">{t("item.archivedBadge")}</Badge>}
          </span>
        }
        actions={
          <span className="flex flex-wrap gap-1.5">
            <Button variant="ghost" icon={<ArrowLeft />} onClick={() => ctx.openItem(undefined)}>
              {t("common.back")}
            </Button>
            <Button icon={<Tag />}>{t("item.label")}</Button>
            {viewer && (
              <>
                <Button icon={<Archive />} onClick={archive}>
                  {t(i.archived ? "item.restore" : "item.archive")}
                </Button>
                <Button icon={<Pencil />} onClick={() => setEditing(true)}>
                  {t("item.change")}
                </Button>
              </>
            )}
            {!i.archived && (
              <Button variant="primary" icon={<ArrowLeftRight />} onClick={() => setMoving(true)}>
                {t("moves.new")}
              </Button>
            )}
          </span>
        }
      />
      {note && <Notice>{note}</Notice>}
      {level === "low" && (
        <Callout tone="warning" title={t("item.underMin", { min: qtyOf(i.min!, i.unit, w) })} className="mb-2.5">
          {t("item.underMinDetail")}
        </Callout>
      )}
      <KpiGrid minWidth={170} className="mb-2.5">
        <KpiCard label={t("stock.onHand")} value={num(inPlace(i), locale)} unit={nameOf(i.unit, locale)} />
        {viewer && <KpiCard label={t("stock.value")} value={money(valueOf(i), locale)} />}
        {viewer && <KpiCard label={t("item.averageCost")} value={money(i.cost, locale)} delta={{ label: t("valuation.average"), intent: "neutral" }} />}
        <KpiCard
          label={t("item.minMax")}
          value={i.min === undefined ? "–" : [i.min, i.max].filter((x) => x !== undefined).join(" – ")}
          delta={{ label: t(`abc.${i.abc}`), intent: "neutral" }}
        />
      </KpiGrid>
      <div className={SIDE}>
        <div className="flex min-w-0 flex-col gap-2.5">
          <Panel title={t("item.byPlace")} flush>
            <DataTable
              label={t("item.byPlace")}
              columns={[
                { id: "wh", header: t("stock.warehouse"), cell: (s) => nameOf(s.wh, locale) },
                { id: "loc", header: t("item.location"), mono: true, cell: (s) => s.loc },
                ...(i.tracking !== "none"
                  ? [
                      { id: "lot", header: t(i.tracking === "serial" ? "item.serial" : "item.lot"), mono: true, cell: (s: Stock) => s.lot ?? "–" },
                      { id: "exp", header: t("item.expiry"), cell: (s: Stock) => (s.expires ? dayName(s.expires, locale) : "–") },
                    ]
                  : []),
                { id: "qty", header: t("moves.quantity"), align: "right", mono: true, cell: (s) => num(s.qty, locale) },
              ]}
              rows={i.stock}
              getRowId={(s) => `${s.wh}:${s.loc}:${s.lot}`}
              empty={t("item.noStock")}
              minWidth={480}
            />
          </Panel>
          <Panel title={t("item.lastMoves")} flush>
            <DataTable
              label={t("item.lastMoves")}
              columns={[
                { id: "date", header: t("moves.date"), cell: (m) => dayName(m.date, locale) },
                { id: "type", header: t("moves.type"), cell: (m) => <StatusBadge tone={MOVE_TONE[m.type]}>{t(`type.${m.type}`)}</StatusBadge> },
                { id: "where", header: t("moves.where"), cell: (m) => <Where from={m.from} to={m.to} w={w} /> },
                { id: "qty", header: t("moves.quantity"), align: "right", mono: true, cell: (m) => `${moveSign(m)}${num(m.qty, locale)}` },
                { id: "why", header: t("moves.reason"), cell: (m) => m.reference ?? (m.reason ? nameOf(m.reason, locale) : "–") },
                { id: "by", header: t("moves.by"), cell: (m) => m.by },
              ]}
              rows={moves}
              getRowId={(m) => m.id}
              empty={t("item.noMoves")}
              minWidth={720}
            />
          </Panel>
        </div>
        <div className="flex min-w-0 flex-col gap-2.5">
          <Panel title={t("item.byWarehouse")}>
            <ul className={LIST} aria-label={t("item.byWarehouse")}>
              {WAREHOUSES.map((x) => (
                <li key={x.id} className="flex items-center justify-between gap-2">
                  <span className="text-fg">{nameOf(x.id, locale)}</span>
                  <span className="font-mono">{num(inPlace(i, x.id), locale)}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title={t("item.details")}>
            <dl className="m-0 grid grid-cols-[minmax(120px,40%)_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-xs">
              {details.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-fg-muted">{k}</dt>
                  <dd className="m-0">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>
          {variants.length > 0 && (
            <Panel title={t("item.variants")}>
              <ul className={LIST} aria-label={t("item.variants")}>
                {variants.map((v) => (
                  <li key={v.id} className="flex items-center justify-between gap-2">
                    <button type="button" className="truncate text-start text-fg hover:underline" onClick={() => ctx.openItem(v.id)}>
                      {`${v.size} · ${nameOf("red", locale)}`}
                    </button>
                    <span className="font-mono">{num(inPlace(v), locale)}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
      {editing && (
        <ItemDialog
          ctx={ctx}
          item={i}
          onClose={() => setEditing(false)}
          onSaved={(x) => {
            ctx.setItem(x);
            setEditing(false);
            setNote(t("item.saved"));
          }}
        />
      )}
      {moving && (
        <MoveDialog
          ctx={ctx}
          item={i}
          onClose={() => setMoving(false)}
          onDone={(text) => {
            setMoving(false);
            setNote(text);
          }}
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------- scan */

function CameraPanel({ ctx }: { ctx: Ctx }) {
  const { t } = ctx.w;
  const [on, setOn] = useState(false);
  if (ctx.scenario === "noCamera")
    return (
      <Callout tone="info" title={t("scan.noCamera")}>
        {t("scan.noCameraDetail")}
      </Callout>
    );
  return (
    <Panel
      title={t("scan.camera")}
      actions={
        <Button size="sm" icon={on ? <CameraOff /> : <Camera />} onClick={() => setOn(!on)}>
          {t(on ? "scan.stop" : "scan.start")}
        </Button>
      }
    >
      {on ? (
        <div role="img" aria-label={t("scan.camera")} className="grid h-48 place-items-center rounded-md bg-canvas text-fg-muted">
          <ScanLine aria-hidden className="size-10" />
        </div>
      ) : (
        <p className="m-0 text-xs text-fg-muted">{t("scan.cameraDetail")}</p>
      )}
    </Panel>
  );
}

function ScanPage(ctx: Ctx) {
  const { w } = ctx;
  const { t, locale } = w;
  const [code, setCode] = useState("");
  const [found, setFound] = useState<ReturnType<typeof lookup>>(null);
  const [note, setNote] = useState<{ text: string; tone?: "danger" } | null>(null);
  const [counting, setCounting] = useState("");
  const [at, setAt] = useState<{ wh: WarehouseId; loc: string } | null>(null);
  const [recent, setRecent] = useState<Array<{ code: string; text: string }>>([]);
  const [moving, setMoving] = useState<Kind | null>(null);
  const open = ctx.counts.filter((c) => c.state === "open");
  const count = open.find((c) => c.id === counting);
  const find = (raw: string) => {
    const c = raw.trim();
    const hit = lookup(ctx.items, c);
    setCode("");
    setFound(hit);
    if (!hit) return setNote({ text: t("scan.unknown", { code: c }), tone: "danger" });
    if (hit.place) {
      setAt(hit.place);
      return setNote({ text: t("scan.atLocation", { place: placeName(hit.place, w) }) });
    }
    let text = hit.item.name;
    if (count) {
      const line = count.lines.find((l) => l.item === hit.item.id && (!hit.lot || l.lot === hit.lot.lot));
      const total = (line?.counted ?? 0) + hit.count;
      const next: CountLine = { ...(line ?? { item: hit.item.id, loc: at?.loc ?? "", expected: 0 }), counted: total };
      ctx.setCount({ ...count, lines: line ? count.lines.map((l) => (l === line ? next : l)) : [...count.lines, next] });
      text = t("scan.counted", { name: hit.item.name, total: qtyOf(total, hit.item.unit, w) });
    }
    setNote(count ? { text } : null);
    setRecent((r) => [{ code: c, text }, ...r].slice(0, 8));
  };
  // The product as it is now, so a movement made here shows at once.
  const item = found?.item ? itemOf(ctx, found.item.id) : undefined;
  const here = found?.place
    ? ctx.items.flatMap((i) => i.stock.filter((s) => s.wh === found.place!.wh && s.loc === found.place!.loc).map((s) => ({ i, s })))
    : [];
  return (
    <>
      <PageHeader title={t("scan.title")} description={t("scan.description")} />
      {note && <Notice tone={note.tone}>{note.text}</Notice>}
      <div className={SIDE}>
        <div className="flex min-w-0 flex-col gap-2.5">
          <Panel title={t("scan.title")} description={t("scan.codeHint")}>
            <form
              className="flex items-end gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                find(code);
              }}
            >
              <div className="min-w-0 flex-1">
                <TextField label={t("scan.code")} mono value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" />
              </div>
              <Button type="submit" variant="primary" icon={<ScanLine />} disabled={!code.trim()}>
                {t("scan.find")}
              </Button>
            </form>
            {open.length > 0 && (
              <div className="mt-2.5">
                <SelectField
                  label={t("scan.countInto")}
                  value={counting}
                  onChange={(e) => setCounting(e.target.value)}
                  options={[{ value: "", label: t("scan.notCounting") }, ...open.map((c) => ({ value: c.id, label: countName(c, w) }))]}
                />
              </div>
            )}
            {at && (
              <p className="mb-0 mt-2 flex items-center gap-1 text-xs text-fg-muted">
                <MapPin aria-hidden className="size-3" />
                {t("scan.locationNow", { place: placeName(at, w) })}
              </p>
            )}
          </Panel>
          {item ? (
            <Panel
              title={item.name}
              aria-label={item.name}
              description={[
                item.sku,
                found?.box && t("scan.pack", { unit: nameOf("BX", locale), factor: found.count }),
                found?.lot && [found.lot.lot, found.lot.expires && dayName(found.lot.expires, locale)].filter(Boolean).join(" · "),
              ]
                .filter(Boolean)
                .join(" · ")}
              actions={
                <Button size="sm" variant="ghost" onClick={() => ctx.openItem(item.id)}>
                  {t("scan.open")}
                </Button>
              }
            >
              <ul className={`${LIST} mb-2.5`} aria-label={t("item.byWarehouse")}>
                {WAREHOUSES.map((x) => (
                  <li key={x.id} className="flex justify-between gap-2">
                    <span>{nameOf(x.id, locale)}</span>
                    <span className="font-mono">{qtyOf(inPlace(item, x.id), item.unit, w)}</span>
                  </li>
                ))}
              </ul>
              {!count && (
                <div className="flex flex-wrap gap-1.5">
                  {(["receipt", "issue", "transfer", "adjustment"] as const).map((k) => (
                    <Button key={k} size="sm" variant={k === "receipt" ? "primary" : "secondary"} onClick={() => setMoving(k)}>
                      {t(`kind.${k}`)}
                    </Button>
                  ))}
                </div>
              )}
            </Panel>
          ) : found?.place ? (
            <Panel title={placeName(found.place, w)}>
              {here.length ? (
                <ul className={LIST} aria-label={t("scan.here")}>
                  {here.map(({ i, s }) => (
                    <li key={`${i.id}:${s.lot}`} className="flex justify-between gap-2">
                      <span>{[i.name, s.lot].filter(Boolean).join(" · ")}</span>
                      <span className="font-mono">{qtyOf(s.qty, i.unit, w)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="m-0 text-xs text-fg-muted">{t("scan.emptyLocation")}</p>
              )}
            </Panel>
          ) : (
            <EmptyState icon={<PackageSearch />} title={t("scan.nothingYet")}>
              {t("scan.nothingYetDetail")}
            </EmptyState>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-2.5">
          <CameraPanel ctx={ctx} />
          {recent.length > 0 && (
            <Panel title={t("scan.recent")}>
              <ul className={LIST} aria-label={t("scan.recent")}>
                {recent.map((r, n) => (
                  <li key={`${r.code}:${n}`} className="flex justify-between gap-2">
                    <span className="truncate">{r.text}</span>
                    <Badge tone="neutral" mono>
                      {r.code}
                    </Badge>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
      {moving && item && (
        <MoveDialog
          ctx={ctx}
          item={item}
          kind={moving}
          onClose={() => setMoving(null)}
          onDone={(text) => {
            setMoving(null);
            setNote({ text });
          }}
        />
      )}
    </>
  );
}

/* ----------------------------------------------------------------- counts */

function countName(c: Count, w: W) {
  return w.t("counts.name", { number: c.number, place: placeName({ wh: c.wh, loc: c.loc }, w) });
}

function NewCountDialog({ ctx, onClose, onStarted }: { ctx: Ctx; onClose: () => void; onStarted: (c: Count) => void }) {
  const { w } = ctx;
  const { t, locale } = w;
  const [kind, setKind] = useState<CountKind>("full");
  const [wh, setWh] = useState<WarehouseId>("ist");
  const [loc, setLoc] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const categories = [...new Set(ctx.items.map((i) => i.category))];
  const start = () => {
    const lines = ctx.items
      .filter((i) => kind !== "partial" || i.category === category)
      .filter((i) => kind !== "cycle" || i.abc === "a")
      .flatMap((i) =>
        i.stock.filter((s) => s.wh === wh && (!loc || s.loc === loc)).map((s) => ({ item: i.id, loc: s.loc, lot: s.lot, expected: s.qty, counted: null })),
      );
    onStarted({ id: "c15", number: 15, wh, kind, state: "open", by: ME, at: TODAY, lines, ...(loc && { loc }), ...(note && { note }) });
  };
  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={t("counts.new")}
      onSubmit={(e) => {
        e.preventDefault();
        start();
      }}
      footer={
        <>
          <Button type="button" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" variant="primary" disabled={kind === "partial" && !category}>
            {t("counts.start")}
          </Button>
        </>
      }
    >
      <SegmentedControl
        label={t("counts.kind")}
        value={kind}
        onChange={setKind}
        options={(["full", "cycle", "partial"] as const).map((k) => ({ value: k, label: t(`countKind.${k}`) }))}
      />
      <p className="mb-2.5 mt-1.5 text-xs text-fg-muted">{t(`countKind.${kind}Detail`)}</p>
      <div className="flex flex-col gap-2.5">
        <SelectField
          label={t("stock.warehouse")}
          value={wh}
          onChange={(e) => (setWh(e.target.value as WarehouseId), setLoc(""))}
          options={warehouseOptions(w)}
        />
        {kind === "full" && (
          <SelectField
            label={t("item.location")}
            value={loc}
            onChange={(e) => setLoc(e.target.value)}
            options={[{ value: "", label: t("counts.wholeWarehouse") }, ...locationsOf(wh).map((l) => ({ value: l, label: l }))]}
          />
        )}
        {kind === "partial" && (
          <SelectField
            label={t("item.category")}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[{ value: "", label: t("counts.chooseCategory") }, ...categories.map((c) => ({ value: c, label: nameOf(c, locale) }))]}
          />
        )}
        <TextField label={t("moves.note")} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
    </Dialog>
  );
}

function CountsPage(ctx: Ctx) {
  const { w } = ctx;
  const { t, locale } = w;
  const [state, setState] = useState<"active" | "all">("active");
  const [starting, setStarting] = useState(false);
  if (unloaded(ctx)) return <Unloaded ctx={ctx} title={t("counts.title")} />;
  const rows = ctx.counts.filter((c) => state === "all" || c.state === "open" || c.state === "submitted");
  return (
    <>
      <PageHeader
        title={t("counts.title")}
        description={t("counts.description")}
        actions={
          <Button variant="primary" icon={<Plus />} onClick={() => setStarting(true)}>
            {t("counts.new")}
          </Button>
        }
      />
      {ctx.counts.length === 0 ? (
        <EmptyState icon={<ClipboardList />} title={t("counts.none")}>
          {t("counts.noneDetail")}
        </EmptyState>
      ) : (
        <>
          <div className="mb-2.5">
            <SegmentedControl
              label={t("counts.state")}
              value={state}
              onChange={setState}
              options={[
                { value: "active", label: t("counts.active") },
                { value: "all", label: t("stock.all") },
              ]}
            />
          </div>
          <Panel flush>
            <DataTable
              label={t("counts.title")}
              columns={[
                {
                  id: "number",
                  header: t("counts.count"),
                  cell: (c) => (
                    <button type="button" className="text-start font-medium text-fg hover:underline" onClick={() => ctx.openCount(c.id)}>
                      {countName(c, w)}
                    </button>
                  ),
                },
                { id: "kind", header: t("counts.kind"), cell: (c) => t(`countKind.${c.kind}`) },
                { id: "state", header: t("counts.state"), cell: (c) => <StatusBadge tone={COUNT_TONE[c.state]}>{t(`countState.${c.state}`)}</StatusBadge> },
                {
                  id: "progress",
                  header: t("counts.progress"),
                  align: "right",
                  mono: true,
                  cell: (c) => t("counts.ofLines", { counted: countedOf(c), lines: c.lines.length }),
                },
                {
                  id: "diff",
                  header: t("counts.differences"),
                  align: "right",
                  mono: true,
                  // Counters see a blind count's differences once it is sent.
                  cell: (c) => (c.state === "open" && !ctx.viewer ? "–" : String(c.lines.filter(differenceOf).length)),
                },
                { id: "by", header: t("counts.startedBy"), cell: (c) => `${c.by} · ${dayName(c.at, locale)}` },
              ]}
              rows={rows}
              getRowId={(c) => c.id}
              minWidth={800}
              empty={t("counts.noActive")}
            />
          </Panel>
        </>
      )}
      {starting && (
        <NewCountDialog
          ctx={ctx}
          onClose={() => setStarting(false)}
          onStarted={(c) => {
            ctx.setCount(c);
            setStarting(false);
            ctx.openCount(c.id);
          }}
        />
      )}
    </>
  );
}

/** A line's field: what was found, saved when the field is left or Enter is pressed. */
function CountedField({ line, label, onSave }: { line: CountLine; label: string; onSave: (n: number | null) => void }) {
  const [text, setText] = useState(line.counted === null ? "" : String(line.counted));
  const save = () => {
    const n = text.trim() ? parseQty(text) : null;
    if (text.trim() && (n === null || n < 0)) return;
    if (n !== line.counted) onSave(n);
  };
  return (
    <input
      aria-label={label}
      inputMode="decimal"
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => e.key === "Enter" && save()}
      className="h-7 w-[6.5rem] rounded border border-line bg-surface px-1.5 text-end font-mono text-xs text-fg"
    />
  );
}

function CountPage({ ctx, c }: { ctx: Ctx; c: Count }) {
  const { w, viewer } = ctx;
  const { t, locale } = w;
  const [note, setNote] = useState<{ text: string; tone?: "danger" } | null>(null);
  const [code, setCode] = useState("");
  const [returning, setReturning] = useState(false);
  const [comment, setComment] = useState("");
  const open = c.state === "open";
  const canDecide = viewer && c.state === "submitted" && c.by !== ME;
  const differences = c.lines.filter(differenceOf);
  const lineValue = (l: CountLine) => Math.round(differenceOf(l) * itemOf(ctx, l.item).cost);
  const change = (next: Partial<Count>, text: string) => {
    ctx.setCount({ ...c, ...next });
    setNote({ text });
  };
  const setLine = (l: CountLine, counted: number | null) =>
    change({ lines: c.lines.map((x) => (x === l ? { ...x, counted } : x)) }, t("counts.saved", { name: itemOf(ctx, l.item).name }));
  const scan = () => {
    const value = code.trim();
    const hit = lookup(ctx.items, value);
    setCode("");
    const line = hit?.item && c.lines.find((l) => l.item === hit.item.id && (!hit.lot || l.lot === hit.lot.lot));
    if (!line) return setNote({ text: t("scan.unknown", { code: value }), tone: "danger" });
    change({ lines: c.lines.map((x) => (x === line ? { ...x, counted: (x.counted ?? 0) + hit.count } : x)) }, t("counts.added", { code: value }));
  };
  const approve = () => {
    for (const l of differences) {
      const n = differenceOf(l);
      const place = { wh: c.wh, loc: l.loc };
      ctx.apply({ type: "count", item: l.item, lot: l.lot, qty: Math.abs(n), reason: "countReason", ...(n < 0 ? { from: place } : { to: place }) });
    }
    change({ state: "approved" }, t("counts.approved"));
  };
  // Counters do not see what the stock says until the count is sent; those who approve do.
  const blind = open && !viewer;
  // While counting, the field comes right after the product and its location, so a phone shows them without scrolling;
  // for those who approve, the location is under the product.
  const counted: Column<CountLine> = {
    id: "counted",
    header: t("counts.counted"),
    width: open && !blind ? "17%" : undefined,
    align: "right",
    cell: (l) =>
      open ? (
        <CountedField
          key={`${l.counted}`}
          line={l}
          label={t("counts.countedOf", { name: itemOf(ctx, l.item).name, place: l.loc })}
          onSave={(n) => setLine(l, n)}
        />
      ) : (
        <span className="font-mono">{l.counted === null ? "–" : num(l.counted, locale)}</span>
      ),
  };
  const cols: Column<CountLine>[] = [
    {
      id: "item",
      header: t("stock.product"),
      width: blind ? "44%" : open ? "30%" : "34%",
      cell: (l) => <ItemName ctx={ctx} id={l.item} lot={[l.lot, open && !blind && l.loc].filter(Boolean).join(" · ")} />,
    },
    ...(open && !blind ? [] : [{ id: "loc", header: t("item.location"), width: blind ? "21%" : undefined, mono: true, cell: (l: CountLine) => l.loc || "–" }]),
    ...(open ? [counted] : []),
    ...(blind ? [] : [{ id: "expected", header: t("counts.expected"), align: "right" as const, mono: true, cell: (l: CountLine) => num(l.expected, locale) }]),
    ...(open ? [] : [counted]),
    ...(blind
      ? []
      : [
          {
            id: "diff",
            header: t("counts.difference"),
            align: "right" as const,
            mono: true,
            cell: (l: CountLine) =>
              l.counted === null ? "–" : <span className={differenceOf(l) ? "text-danger-text" : "text-fg-muted"}>{signed(differenceOf(l), locale)}</span>,
          },
          ...(viewer
            ? [
                {
                  id: "value",
                  header: t("stock.value"),
                  align: "right" as const,
                  mono: true,
                  cell: (l: CountLine) => (lineValue(l) ? money(lineValue(l), locale) : "–"),
                },
              ]
            : []),
        ]),
  ];
  return (
    <>
      <PageHeader
        title={countName(c, w)}
        description={[t(`countKind.${c.kind}`), t("counts.startedOn", { by: c.by, when: dayName(c.at, locale) }), c.note].filter(Boolean).join(" · ")}
        meta={<StatusBadge tone={COUNT_TONE[c.state]}>{t(`countState.${c.state}`)}</StatusBadge>}
        actions={
          <span className="flex flex-wrap gap-1.5">
            <Button variant="ghost" icon={<ArrowLeft />} onClick={() => ctx.openCount(undefined)}>
              {t("common.back")}
            </Button>
            {(open || c.state === "submitted") && (
              <Button icon={<Trash2 />} onClick={() => change({ state: "cancelled" }, t("counts.cancelled"))}>
                {t("counts.cancel")}
              </Button>
            )}
            {open && (
              <Button
                variant="primary"
                icon={<Send />}
                disabled={!countedOf(c)}
                onClick={() => change({ state: "submitted", comment: undefined }, t("counts.sent"))}
              >
                {t("counts.submit")}
              </Button>
            )}
            {canDecide && (
              <>
                <Button icon={<Undo2 />} onClick={() => setReturning(true)}>
                  {t("counts.return")}
                </Button>
                <Button variant="primary" icon={<Check />} onClick={approve}>
                  {t("counts.approve")}
                </Button>
              </>
            )}
          </span>
        }
      />
      {note && <Notice tone={note.tone}>{note.text}</Notice>}
      {open && c.comment && (
        <Callout tone="warning" title={t("counts.returnedBy", { name: ME })} className="mb-2.5">
          {c.comment}
        </Callout>
      )}
      {blind && <Callout tone="info" title={t("counts.blind")} className="mb-2.5" />}
      {c.state === "submitted" && !canDecide && <Callout tone="info" title={t("counts.waiting")} className="mb-2.5" />}
      <KpiGrid minWidth={160} className="mb-2.5">
        <KpiCard label={t("counts.lines")} value={String(c.lines.length)} />
        <KpiCard label={t("counts.counted")} value={String(countedOf(c))} />
        <KpiCard label={t("counts.differences")} value={blind ? "–" : String(differences.length)} tone={!blind && differences.length ? "warning" : undefined} />
        {viewer && (
          <KpiCard
            label={t("counts.differenceValue")}
            value={money(
              differences.reduce((n, l) => n + lineValue(l), 0),
              locale,
            )}
          />
        )}
      </KpiGrid>
      {open && (
        <Panel className="mb-2.5">
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              scan();
            }}
          >
            <div className="min-w-0 flex-1">
              <TextField label={t("counts.scan")} mono value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" />
            </div>
            <Button type="submit" icon={<ScanLine />} disabled={!code.trim()}>
              {t("counts.add")}
            </Button>
          </form>
          <p className="mb-0 mt-1 text-xs text-fg-muted">{t("counts.scanHint")}</p>
        </Panel>
      )}
      <Panel flush>
        <DataTable
          label={t("counts.lines")}
          columns={cols}
          rows={c.lines}
          getRowId={(l) => `${l.item}:${l.loc}:${l.lot}`}
          minWidth={blind ? 340 : 720}
          empty={t("counts.noLines")}
        />
      </Panel>
      {returning && (
        <Dialog
          open
          onOpenChange={(o) => !o && setReturning(false)}
          title={t("counts.returnTitle", { number: c.number })}
          onSubmit={(e) => {
            e.preventDefault();
            setReturning(false);
            change({ state: "open", comment }, t("counts.returned"));
          }}
          footer={
            <>
              <Button type="button" onClick={() => setReturning(false)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" variant="primary" disabled={!comment.trim()}>
                {t("counts.return")}
              </Button>
            </>
          }
        >
          <TextField label={t("counts.whatAgain")} value={comment} onChange={(e) => setComment(e.target.value)} required />
        </Dialog>
      )}
    </>
  );
}

function ApprovalsPage(ctx: Ctx) {
  const { w } = ctx;
  const { t, locale } = w;
  const [note, setNote] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<Adjustment | null>(null);
  const [comment, setComment] = useState("");
  const counts = ctx.counts.filter((c) => c.state === "submitted");
  const decide = (a: Adjustment, approve: boolean) => {
    if (approve)
      ctx.apply({
        type: "adjustment",
        item: a.item,
        lot: a.lot,
        qty: Math.abs(a.qty),
        reason: a.reason,
        by: a.by,
        ...(a.qty < 0 ? { from: a.place } : { to: a.place }),
      });
    ctx.setAdjustments((as) => as.filter((x) => x.id !== a.id));
    setNote(t(approve ? "approvals.adjustmentApproved" : "approvals.adjustmentRejected", { name: itemOf(ctx, a.item).name }));
  };
  return (
    <>
      <PageHeader title={t("approvals.title")} description={t("approvals.description")} />
      {note && <Notice>{note}</Notice>}
      {counts.length === 0 && ctx.adjustments.length === 0 ? (
        <EmptyState icon={<Inbox />} title={t("approvals.nothing")}>
          {t("approvals.nothingDetail")}
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-2.5">
          <Panel title={t("approvals.counts")} flush>
            <DataTable
              label={t("approvals.counts")}
              columns={[
                { id: "count", header: t("counts.count"), cell: (c) => <span className="font-medium text-fg">{countName(c, w)}</span> },
                { id: "diff", header: t("counts.differences"), align: "right", mono: true, cell: (c) => String(c.lines.filter(differenceOf).length) },
                {
                  id: "value",
                  header: t("counts.differenceValue"),
                  align: "right",
                  mono: true,
                  cell: (c) =>
                    money(
                      c.lines.reduce((n, l) => n + Math.round(differenceOf(l) * itemOf(ctx, l.item).cost), 0),
                      locale,
                    ),
                },
                { id: "by", header: t("approvals.sentBy"), cell: (c) => `${c.by} · ${dayName(c.at, locale)}` },
                {
                  id: "go",
                  header: "",
                  align: "right",
                  cell: (c) =>
                    c.by === ME ? null : (
                      <Button size="sm" onClick={() => ctx.openCount(c.id)}>
                        {t("approvals.review")}
                      </Button>
                    ),
                },
              ]}
              rows={counts}
              getRowId={(c) => c.id}
              minWidth={680}
              empty={t("approvals.noCounts")}
            />
          </Panel>
          <Panel title={t("approvals.adjustments")} flush>
            <DataTable
              label={t("approvals.adjustments")}
              columns={[
                { id: "item", header: t("stock.product"), width: "20%", cell: (a) => <ItemName ctx={ctx} id={a.item} lot={a.lot} /> },
                { id: "where", header: t("moves.where"), cell: (a) => <Where from={a.place} w={w} /> },
                {
                  id: "qty",
                  header: t("moves.quantity"),
                  align: "right",
                  mono: true,
                  cell: (a) => `${sideOf(a.qty)}${qtyOf(Math.abs(a.qty), itemOf(ctx, a.item).unit, w)}`,
                },
                { id: "value", header: t("stock.value"), align: "right", mono: true, cell: (a) => money(a.qty * itemOf(ctx, a.item).cost, locale) },
                { id: "reason", header: t("moves.reason"), cell: (a) => [nameOf(a.reason, locale), a.note].filter(Boolean).join(" · ") },
                { id: "by", header: t("moves.by"), cell: (a) => `${a.by} · ${dayName(a.at, locale)}` },
                {
                  id: "actions",
                  header: "",
                  align: "right",
                  width: "13rem",
                  cell: (a) =>
                    a.by === ME ? null : (
                      <span className="flex justify-end gap-1">
                        <Button size="sm" icon={<X />} onClick={() => setRejecting(a)}>
                          {t("approvals.reject")}
                        </Button>
                        <Button size="sm" variant="primary" icon={<Check />} onClick={() => decide(a, true)}>
                          {t("counts.approve")}
                        </Button>
                      </span>
                    ),
                },
              ]}
              rows={ctx.adjustments}
              getRowId={(a) => a.id}
              minWidth={1040}
              empty={t("approvals.noAdjustments")}
            />
          </Panel>
        </div>
      )}
      {rejecting && (
        <Dialog
          open
          onOpenChange={(o) => !o && setRejecting(null)}
          title={t("approvals.rejectTitle", { name: itemOf(ctx, rejecting.item).name })}
          onSubmit={(e) => {
            e.preventDefault();
            decide(rejecting, false);
            setRejecting(null);
          }}
          footer={
            <>
              <Button type="button" onClick={() => setRejecting(null)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" variant="danger" disabled={!comment.trim()}>
                {t("approvals.reject")}
              </Button>
            </>
          }
        >
          <TextField label={t("approvals.why")} value={comment} onChange={(e) => setComment(e.target.value)} required />
        </Dialog>
      )}
    </>
  );
}

/* ------------------------------------------------------ reorder, reports */

function ReorderPage(ctx: Ctx) {
  const { w, viewer } = ctx;
  const { t, locale } = w;
  const rows = ctx.items.filter((i) => !i.archived && i.min !== undefined && inPlace(i) < i.min);
  const suggested = (i: Item) => (i.max ?? i.min!) - inPlace(i);
  return (
    <>
      <PageHeader
        title={t("reorder.title")}
        description={t("reorder.description")}
        actions={rows.length > 0 && <Button icon={<FileDown />}>{t("reorder.download")}</Button>}
      />
      {rows.length === 0 ? (
        <EmptyState icon={<ShoppingCart />} title={t("reorder.none")}>
          {t("reorder.noneDetail")}
        </EmptyState>
      ) : (
        <>
          <KpiGrid minWidth={170} className="mb-2.5">
            <KpiCard label={t("reorder.lines")} value={String(rows.length)} />
            <KpiCard label={t("reorder.out")} value={String(rows.filter((i) => levelOf(i) === "out").length)} tone="danger" />
            {viewer && (
              <KpiCard
                label={t("reorder.estimate")}
                value={money(
                  rows.reduce((n, i) => n + suggested(i) * i.cost, 0),
                  locale,
                )}
                delta={{ label: t("reorder.atCost"), intent: "neutral" }}
              />
            )}
          </KpiGrid>
          <Panel flush>
            <DataTable
              label={t("reorder.title")}
              columns={[
                { id: "item", header: t("stock.product"), width: "28%", sortValue: (i) => i.name, cell: (i) => <ItemName ctx={ctx} id={i.id} /> },
                { id: "onHand", header: t("stock.onHand"), align: "right", mono: true, cell: (i) => num(inPlace(i), locale) },
                { id: "min", header: t("item.min"), align: "right", mono: true, cell: (i) => num(i.min!, locale) },
                { id: "max", header: t("item.max"), align: "right", mono: true, cell: (i) => (i.max === undefined ? "–" : num(i.max, locale)) },
                {
                  id: "suggested",
                  header: t("reorder.suggested"),
                  align: "right",
                  mono: true,
                  sortValue: suggested,
                  cell: (i) => qtyOf(suggested(i), i.unit, w),
                },
                { id: "level", header: t("stock.level"), cell: (i) => <LevelBadge level={levelOf(i)} w={w} /> },
                ...(viewer
                  ? [
                      {
                        id: "cost",
                        header: t("reorder.orderValue"),
                        align: "right" as const,
                        mono: true,
                        cell: (i: Item) => money(suggested(i) * i.cost, locale),
                      },
                    ]
                  : []),
                { id: "last", header: t("reorder.lastReceived"), cell: (i) => (i.lastIn ? dayName(i.lastIn, locale) : "–") },
              ]}
              rows={rows}
              getRowId={(i) => i.id}
              minWidth={980}
            />
          </Panel>
          <p className="mb-0 mt-2 text-xs text-fg-muted">{t("reorder.purchasing")}</p>
        </>
      )}
    </>
  );
}

function ValueReport({ ctx }: { ctx: Ctx }) {
  const { w } = ctx;
  const { t, locale } = w;
  const [by, setBy] = useState<"warehouse" | "category" | "item">("warehouse");
  const sums = new Map<string, number>();
  for (const i of ctx.items)
    for (const s of i.stock) {
      const key = by === "warehouse" ? nameOf(s.wh, locale) : by === "category" ? nameOf(i.category, locale) : i.name;
      sums.set(key, (sums.get(key) ?? 0) + s.qty * i.cost);
    }
  const title = t("reports.valueBy", { by: t(`reports.byValue.${by}`) });
  return (
    <>
      <div className="mb-2.5">
        <SegmentedControl
          label={t("reports.by")}
          value={by}
          onChange={setBy}
          options={(["warehouse", "category", "item"] as const).map((v) => ({ value: v, label: t(`reports.byValue.${v}`) }))}
        />
      </div>
      <div className={SIDE}>
        <Panel title={title}>
          <BarList
            label={title}
            items={[...sums].map(([label, value]) => ({ id: label, label, value })).sort((a, b) => b.value - a.value)}
            format={(v) => money(v, locale)}
          />
        </Panel>
        <KpiGrid minWidth={150}>
          <KpiCard
            label={t("reports.total")}
            value={money(
              ctx.items.reduce((n, i) => n + valueOf(i), 0),
              locale,
            )}
            delta={{ label: t("valuation.average"), intent: "neutral" }}
          />
        </KpiGrid>
      </div>
    </>
  );
}

const nameAndSku = (i: Item) => `${i.name} · ${i.sku}`;

function ReportsPage(ctx: Ctx) {
  const { w } = ctx;
  const { t, locale } = w;
  const [tab, setTab] = useState<"value" | "slow" | "expiring" | "abc" | "flow">("value");
  const total = ctx.items.reduce((n, i) => n + i.outValue, 0);
  const lots = ctx.items.flatMap((i) => i.stock.filter((s) => s.expires && s.expires <= "2026-12-16").map((s) => ({ i, s })));
  const flow = ctx.items
    .map((i) => {
      const ms = ctx.moves.filter((m) => m.item === i.id && m.date >= "2026-11-01");
      const sum = (side: "to" | "from") => ms.filter((m) => (m.to && m.from ? false : m[side])).reduce((n, m) => n + m.qty, 0);
      return { i, in: sum("to"), out: sum("from") };
    })
    .filter((x) => x.in || x.out);
  const cycle = { a: 30, b: 90, c: 180 };
  return (
    <>
      <PageHeader title={t("reports.title")} description={t("reports.description")} />
      <Tabs
        label={t("reports.title")}
        value={tab}
        onChange={setTab}
        className="mb-2.5"
        items={(["value", "slow", "expiring", "abc", "flow"] as const).map((v) => ({ value: v, label: t(`reports.${v}`) }))}
      />
      {tab === "value" && <ValueReport ctx={ctx} />}
      {tab === "slow" && (
        <Panel title={t("reports.slowTitle", { days: 90 })} flush>
          <DataTable
            label={t("reports.slow")}
            columns={[
              { id: "item", header: t("stock.product"), cell: nameAndSku },
              { id: "onHand", header: t("stock.onHand"), align: "right", mono: true, cell: (i) => qtyOf(inPlace(i), i.unit, w) },
              { id: "value", header: t("stock.value"), align: "right", mono: true, cell: (i) => money(valueOf(i), locale) },
              { id: "out", header: t("reports.lastOut"), cell: (i) => (i.lastOut ? dayName(i.lastOut, locale) : t("reports.never")) },
              { id: "in", header: t("reorder.lastReceived"), cell: (i) => (i.lastIn ? dayName(i.lastIn, locale) : "–") },
            ]}
            rows={ctx.items.filter((i) => inPlace(i) > 0 && (!i.lastOut || i.lastOut < "2026-08-18"))}
            getRowId={(i) => i.id}
            minWidth={720}
            empty={t("reports.noSlow")}
          />
        </Panel>
      )}
      {tab === "expiring" && (
        <Panel title={t("reports.expiringTitle", { days: 30 })} flush>
          <DataTable
            label={t("reports.expiring")}
            columns={[
              { id: "item", header: t("stock.product"), cell: (x) => nameAndSku(x.i) },
              { id: "lot", header: t("item.lot"), mono: true, cell: (x) => x.s.lot ?? "–" },
              { id: "exp", header: t("item.expiry"), cell: (x) => dayName(x.s.expires!, locale) },
              { id: "where", header: t("moves.where"), cell: (x) => placeName(x.s, w) },
              { id: "qty", header: t("moves.quantity"), align: "right", mono: true, cell: (x) => qtyOf(x.s.qty, x.i.unit, w) },
              { id: "value", header: t("stock.value"), align: "right", mono: true, cell: (x) => money(x.s.qty * x.i.cost, locale) },
            ]}
            rows={lots}
            getRowId={(x) => `${x.i.id}:${x.s.lot}`}
            minWidth={760}
            empty={t("reports.noExpiring")}
          />
        </Panel>
      )}
      {tab === "abc" && (
        <>
          <KpiGrid minWidth={170} className="mb-2.5">
            {(["a", "b", "c"] as const).map((k) => (
              <KpiCard
                key={k}
                label={t(`abc.${k}`)}
                value={String(ctx.items.filter((i) => i.abc === k).length)}
                delta={{ label: t("reports.countedEvery", { days: cycle[k] }), intent: "neutral" }}
              />
            ))}
          </KpiGrid>
          <Panel flush>
            <DataTable
              label={t("reports.abc")}
              columns={[
                { id: "item", header: t("stock.product"), cell: nameAndSku },
                { id: "class", header: t("reports.class"), cell: (i) => i.abc.toUpperCase() },
                { id: "out", header: t("reports.outValue"), align: "right", mono: true, sortValue: (i) => i.outValue, cell: (i) => money(i.outValue, locale) },
                {
                  id: "share",
                  header: t("reports.share"),
                  align: "right",
                  mono: true,
                  cell: (i) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(i.outValue / total),
                },
              ]}
              rows={[...ctx.items].sort((a, b) => b.outValue - a.outValue)}
              getRowId={(i) => i.id}
              minWidth={620}
            />
          </Panel>
        </>
      )}
      {tab === "flow" && (
        <>
          <div className="mb-2.5 flex flex-wrap gap-2.5">
            <TextField label={t("reports.from")} type="date" defaultValue="2026-11-01" />
            <TextField label={t("reports.to")} type="date" defaultValue={TODAY} />
          </div>
          <Panel flush>
            <DataTable
              label={t("reports.flow")}
              columns={[
                { id: "item", header: t("stock.product"), cell: (x) => nameAndSku(x.i) },
                { id: "in", header: t("reports.in"), align: "right", mono: true, cell: (x) => num(x.in, locale) },
                { id: "out", header: t("reports.out"), align: "right", mono: true, cell: (x) => num(x.out, locale) },
                { id: "inValue", header: t("reports.inValue"), align: "right", mono: true, cell: (x) => money(x.in * x.i.cost, locale) },
                { id: "outValue", header: t("reports.outValue"), align: "right", mono: true, cell: (x) => money(x.out * x.i.cost, locale) },
              ]}
              rows={flow}
              getRowId={(x) => x.i.id}
              minWidth={680}
              empty={t("reports.noFlow")}
            />
          </Panel>
        </>
      )}
    </>
  );
}

/* ----------------------------------------------- labels, import and export */

/** A drawing that stands in for the QR code the product makes: the 3 corners, and a pattern from the text. */
function FakeQr({ text }: { text: string }) {
  let h = 7;
  const cells: ReactNode[] = [];
  for (let y = 0; y < 21; y++)
    for (let x = 0; x < 21; x++) {
      h = (h * 31 + text.charCodeAt((x + y * 21) % text.length) + x * y) % 9973;
      const corner = [
        [0, 0],
        [14, 0],
        [0, 14],
      ].find(([cx, cy]) => x >= cx! && x < cx! + 7 && y >= cy! && y < cy! + 7);
      const ring = corner && Math.max(Math.abs(x - corner[0]! - 3), Math.abs(y - corner[1]! - 3));
      if (corner ? ring !== 2 : h % 2) cells.push(<rect key={`${x}:${y}`} x={x} y={y} width={1.02} height={1.02} />);
    }
  return (
    <svg viewBox="0 0 21 21" className="block h-auto w-full" role="img" aria-label={`QR: ${text}`}>
      {cells}
    </svg>
  );
}

function LabelsPage(ctx: Ctx) {
  const { w } = ctx;
  const { t, locale } = w;
  const [kind, setKind] = useState<"items" | "locations">("items");
  const [selected, setSelected] = useState<string[]>(["i1", "i2"]);
  const [copies, setCopies] = useState("1");
  const [wh, setWh] = useState("ist");
  const labels =
    kind === "items"
      ? ctx.items
          .filter((i) => selected.includes(i.id))
          .flatMap((i) =>
            Array.from({ length: Math.min(100, Math.max(1, Number(copies) || 1)) }, (_, k) => ({
              key: `${i.id}:${k}`,
              title: i.name,
              detail: i.sku,
              qr: i.sku,
            })),
          )
      : locationsOf(wh).map((l) => ({ key: l, title: l, detail: nameOf(wh, locale), qr: `${wh}/${l}` }));
  return (
    <>
      <PageHeader
        title={t("labels.title")}
        description={t("labels.description")}
        actions={
          <Button variant="primary" icon={<Printer />} disabled={!labels.length}>
            {t(labels.length === 1 ? "labels.print_one" : "labels.print_other", { count: labels.length })}
          </Button>
        }
      />
      <div className={SIDE}>
        <div className="flex min-w-0 flex-col gap-2.5">
          <Panel>
            <div className="flex flex-wrap items-end gap-2.5">
              <SegmentedControl
                label={t("labels.kind")}
                value={kind}
                onChange={setKind}
                options={[
                  { value: "items", label: t("labels.items") },
                  { value: "locations", label: t("labels.locations") },
                ]}
              />
              {kind === "items" ? (
                <div className="w-28">
                  <TextField label={t("labels.copies")} value={copies} onChange={(e) => setCopies(e.target.value)} inputMode="numeric" />
                </div>
              ) : (
                <SelectField label={t("stock.warehouse")} value={wh} onChange={(e) => setWh(e.target.value)} options={warehouseOptions(w)} />
              )}
            </div>
          </Panel>
          {kind === "items" && (
            <Panel title={t("labels.choose")} flush>
              <DataTable
                label={t("labels.choose")}
                columns={[
                  { id: "name", header: t("stock.product"), sortValue: (i) => i.name, cell: (i) => i.name },
                  { id: "sku", header: t("item.sku"), mono: true, cell: (i) => i.sku },
                  { id: "barcode", header: t("item.barcode"), mono: true, cell: (i) => i.barcode ?? "–" },
                ]}
                rows={ctx.items}
                getRowId={(i) => i.id}
                selectable
                selectedIds={selected}
                onSelectionChange={setSelected}
                minWidth={520}
              />
            </Panel>
          )}
        </div>
        <Panel title={t("labels.preview")} description={t("labels.previewDetail")}>
          {labels.length ? (
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(62mm,1fr))] gap-3 p-0" aria-label={t("labels.preview")}>
              {labels.map((l) => (
                <li
                  key={l.key}
                  className="grid h-[30mm] grid-cols-[22mm_minmax(0,1fr)] items-center gap-3 rounded-md border border-dashed border-line bg-white px-3 py-2 text-black"
                >
                  <FakeQr text={l.qr} />
                  <span className="flex min-w-0 flex-col gap-1">
                    <strong className="truncate text-xs">{l.title}</strong>
                    <span className="truncate font-mono text-2xs">{l.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 text-xs text-fg-muted">{t("labels.nothing")}</p>
          )}
        </Panel>
      </div>
    </>
  );
}

const TEMPLATE = `sku;name;unit;category;barcode;cost;min;max;warehouse;location;quantity;lot;expires
CBL-USB-C;USB-C cable 1 m;C62;Cables;8690000000012;45,00;20;120;ist;A-01;30;;
SRM-500;Saline 500 ml;C62;Medical;;20,00;50;;ist;B-01;24;L2611;2026-12-05`;

function TransferPage(ctx: Ctx) {
  const { t, locale } = ctx.w;
  const [step, setStep] = useState<"none" | "chosen" | "checked" | "done">("none");
  const result = { added: 12, changed: 3, stocked: 14, duplicates: 0, skipped: 1 };
  const imports = [
    ...(step === "done" ? [{ id: "x2", at: TODAY, file: "stok-kasim.csv", by: ME, ...result }] : []),
    { id: "x1", at: "2026-05-04", file: "opening-stock.csv", by: "Selin Demir", added: 9, changed: 0, stocked: 11, duplicates: 0, skipped: 0 },
  ];
  return (
    <>
      <PageHeader title={t("transfer.title")} description={t("transfer.description")} />
      {step === "done" && <Notice>{t("transfer.imported", result)}</Notice>}
      <div className={HALVES}>
        <Panel title={t("transfer.export")} description={t("transfer.exportDetail")} aria-label={t("transfer.export")}>
          <div className="flex flex-col items-start gap-2.5">
            <Button icon={<FileDown />}>{t("transfer.stock")}</Button>
            <div className="flex flex-wrap gap-2.5">
              <TextField label={t("reports.from")} type="date" defaultValue="2026-11-01" />
              <TextField label={t("reports.to")} type="date" defaultValue={TODAY} />
            </div>
            <Button icon={<FileDown />}>{t("transfer.moves")}</Button>
          </div>
        </Panel>
        <Panel title={t("transfer.import")} description={t("transfer.importDetail")} aria-label={t("transfer.import")}>
          <div className="mb-2.5 flex flex-wrap items-center gap-2">
            <Button icon={<FileUp />} onClick={() => setStep("chosen")}>
              {step === "chosen" || step === "checked" ? "stok-kasim.csv" : t("transfer.choose")}
            </Button>
            <Button disabled={step !== "chosen"} onClick={() => setStep("checked")}>
              {t("transfer.check")}
            </Button>
            <Button variant="primary" disabled={step !== "checked"} onClick={() => setStep("done")}>
              {t("transfer.importIt")}
            </Button>
          </div>
          {step === "checked" && (
            <div role="group" aria-label={t("transfer.preview")} className="mb-2.5 text-xs">
              <p className="mb-2 mt-0 text-fg">{t("transfer.wouldDo", result)}</p>
              <p className="m-0 text-danger-text">{t("transfer.line", { line: 9, error: "barcode: 8690000000013 has a wrong check digit" })}</p>
            </div>
          )}
          <Code label={t("transfer.template")}>{TEMPLATE}</Code>
        </Panel>
      </div>
      <Panel title={t("transfer.last")} flush className="mt-2.5">
        <DataTable
          label={t("transfer.last")}
          columns={[
            { id: "at", header: t("moves.date"), cell: (r) => dayName(r.at, locale) },
            { id: "file", header: t("transfer.file"), cell: (r) => r.file },
            { id: "by", header: t("moves.by"), cell: (r) => r.by },
            { id: "what", header: t("transfer.result"), cell: (r) => t("transfer.summary", r) },
          ]}
          rows={imports}
          getRowId={(r) => r.id}
          minWidth={600}
        />
      </Panel>
    </>
  );
}

/* -------------------------------------------------- integrations, settings */

function IntegrationsPage(ctx: Ctx) {
  const { t, locale } = ctx.w;
  const at = `${dayName(TODAY, locale)} 14:05`;
  const links = [
    {
      name: "Invoices",
      detail: t("integrations.invoices"),
      url: "http://invoices:8080",
      count: t("integrations.sales", { count: 214, warehouse: nameOf("ist", locale) }),
    },
    {
      name: "Purchasing",
      detail: t("integrations.purchasing"),
      url: "http://purchasing:8080",
      count: t("integrations.receipts_other", { count: 37, when: dayName("2026-11-10", locale) }),
    },
  ];
  const unmatched = [
    { id: "u1", date: "2026-11-14", from: "Invoices", ref: "FTR2026000000412", code: "KRG-01", qty: "1 C62", why: "No product has the code KRG-01." },
    { id: "u2", date: "2026-11-12", from: "Purchasing", ref: "PO-2026-0031", code: "NTE-12", qty: "5 BX", why: "NTE-12 is not counted in BX." },
  ];
  return (
    <>
      <PageHeader title={t("integrations.title")} description={t("integrations.description")} />
      <div className={HALVES}>
        {links.map((x) => (
          <Panel
            key={x.name}
            title={x.name}
            description={x.detail}
            aria-label={x.name}
            actions={<StatusBadge tone="success">{t("integrations.state.ok")}</StatusBadge>}
          >
            <div className="flex flex-col gap-1 text-xs text-fg-muted">
              <span className="font-mono text-fg">{x.url}</span>
              <span>{x.count}</span>
              <span>{t("integrations.okAt", { when: at })}</span>
            </div>
          </Panel>
        ))}
        <Panel title={t("integrations.other")} description={t("integrations.otherDetail")} aria-label={t("integrations.other")}>
          <Code label={t("integrations.other")}>{`POST https://inventory.example.com/api/v1/receipts
GET  https://inventory.example.com/api/v1/reorder
GET  https://inventory.example.com/api/v1/stock?sku=CBL-USB-C
Authorization: Bearer <an Inventory token with the user role or higher>`}</Code>
        </Panel>
      </div>
      <Panel title={t("integrations.unmatched")} description={t("integrations.unmatchedDetail")} flush className="mt-2.5">
        <DataTable
          label={t("integrations.unmatched")}
          columns={[
            { id: "date", header: t("moves.date"), cell: (u) => dayName(u.date, locale) },
            { id: "from", header: t("integrations.from"), cell: (u) => u.from },
            { id: "ref", header: t("moves.reference"), mono: true, cell: (u) => u.ref },
            { id: "code", header: t("item.sku"), mono: true, cell: (u) => u.code },
            { id: "qty", header: t("moves.quantity"), align: "right", mono: true, cell: (u) => u.qty },
            { id: "why", header: t("integrations.why"), width: "30%", cell: (u) => u.why },
          ]}
          rows={unmatched}
          getRowId={(u) => u.id}
          minWidth={860}
        />
      </Panel>
    </>
  );
}

const YAML = `time_zone: Europe/Istanbul

units:
  C62: { name: piece }
  MTR: { name: metre, decimals: 2 }
  BX: { name: box }

# The first is where receipts and sales go when they name none.
warehouses:
  ist: { name: Istanbul, locations: [A-01, A-02, A-03, B-01, B-02] }
  ank: { name: Ankara, locations: [R-1, R-2] }

valuation: average
negative_stock: false

reasons:
  adjustment: [Damaged, Lost, Found]
  issue: [Internal use, Sample]

# A count's differences always wait. Nobody approves their own.
approvals:
  adjustments_over: 2500
  approvers: [depo@example.com]

counts:
  blind: true
  cycle: { a: 30d, b: 90d, c: 180d }

reorder: { slow_after: 90d }
expiry: { warn_before: 30d }
exports: { separator: ";", decimal: "," }

invoices:
  url: http://invoices:8080
  token: INVENTORY_INVOICES_TOKEN
  warehouse: ist
  catalog: true
purchasing:
  url: http://purchasing:8080
  token: INVENTORY_PURCHASING_TOKEN
  warehouse: ist
  location: A-01`;

function SettingsPage() {
  return (
    <FileSettingsPage
      product="inventory"
      file="inventory.yaml"
      applied="2 hours ago"
      yaml={YAML}
      groups={[
        {
          title: "Warehouses and locations",
          items: [
            { label: "Istanbul", value: "A-01, A-02, A-03, B-01, B-02", path: "warehouses.ist" },
            { label: "Ankara", value: "R-1, R-2", path: "warehouses.ank" },
          ],
        },
        {
          title: "Stock",
          items: [
            { label: "Units", value: "piece, metre, box", path: "units" },
            { label: "Valuation", value: "Average cost", path: "valuation" },
            { label: "Below zero", value: "Refused; sales from Invoices are taken even then", path: "negative_stock" },
          ],
        },
        {
          title: "Approvals and counts",
          description: "A count's differences always wait for approval. Nobody approves their own.",
          items: [
            { label: "Adjustments wait", value: "When worth more than 2,500.00 TL", path: "approvals.adjustments_over" },
            { label: "Who approves", value: "Editors, and depo@example.com", path: "approvals.approvers" },
            { label: "Blind counts", value: "Yes", path: "counts.blind" },
            { label: "Counted every", value: "A 30 days, B 90 days, C 180 days", path: "counts.cycle" },
          ],
        },
        {
          title: "Reports and links",
          items: [
            { label: "Slow after", value: "90 days", path: "reorder.slow_after" },
            { label: "Expiring within", value: "30 days", path: "expiry.warn_before" },
            { label: "Invoices", value: "Every 5 min, out of Istanbul", path: "invoices" },
            { label: "Purchasing", value: "Every 5 min, into Istanbul, A-01", path: "purchasing" },
          ],
        },
      ]}
    />
  );
}

/* ------------------------------------------------------------------- app */

interface AppProps {
  initial: string;
  item?: string;
  count?: string;
  scenario?: Scenario;
  /** A member without the viewer role: the stock and its movements, without values, reports or approvals. */
  member?: boolean;
}

function InventoryApp({ initial, item, count, scenario = "normal", member = false }: AppProps) {
  const w = useW();
  const { t } = w;
  const empty = scenario === "empty";
  const [items, setItems] = useState(empty ? [] : ITEMS);
  const [moves, setMoves] = useState(empty ? [] : MOVES);
  const [counts, setCounts] = useState(empty ? [] : COUNTS);
  const [adjustments, setAdjustments] = useState(empty ? [] : ADJUSTMENTS);
  const [openItem, setOpenItem] = useState(item);
  const [openCount, setOpenCount] = useState(count);
  const viewer = !member;
  const put =
    <T extends { id: string }>(x: T) =>
    (xs: T[]) =>
      xs.some((y) => y.id === x.id) ? xs.map((y) => (y.id === x.id ? x : y)) : [x, ...xs];
  const ctx: Ctx = {
    w,
    items,
    moves,
    counts,
    adjustments,
    viewer,
    scenario,
    apply: (m) => {
      setMoves((ms) => [{ id: `n${ms.length + 1}`, date: TODAY, by: ME, ...m }, ...ms]);
      setItems((is) =>
        is.map((i) => {
          if (i.id !== m.item) return i;
          const stock = i.stock.map((s) => ({ ...s }));
          const change = (p: Place, n: number) => {
            const line = stock.find((s) => s.wh === p.wh && (!p.loc || s.loc === p.loc) && (!m.lot || s.lot === m.lot));
            if (line) line.qty = Math.round((line.qty + n) * 1000) / 1000;
            else if (n > 0) stock.push({ wh: p.wh, loc: p.loc ?? "–", lot: m.lot, qty: n });
          };
          if (m.from) change(m.from, -m.qty);
          if (m.to) change(m.to, m.qty);
          return { ...i, stock: stock.filter((s) => s.qty > 0) };
        }),
      );
    },
    setMoves,
    setItem: (i) => setItems(put(i)),
    setCount: (c) => setCounts(put(c)),
    setAdjustments,
    openItem: setOpenItem,
    openCount: setOpenCount,
  };
  // A product opens over the page it was picked on, and a count over the list or the approvals.
  const page = (list: () => ReactNode) => () => {
    const i = items.find((x) => x.id === openItem);
    const c = counts.find((x) => x.id === openCount);
    return i ? <ItemPage key={i.id} ctx={ctx} i={i} /> : c ? <CountPage key={c.id} ctx={ctx} c={c} /> : list();
  };
  const pages: PageMap = {
    stock: page(() => <StockPage {...ctx} />),
    moves: page(() => <MovesPage {...ctx} />),
    scan: page(() => <ScanPage {...ctx} />),
    counts: page(() => <CountsPage {...ctx} />),
    approvals: page(() => <ApprovalsPage {...ctx} />),
    reorder: page(() => <ReorderPage {...ctx} />),
    reports: () => <ReportsPage {...ctx} />,
    labels: () => <LabelsPage {...ctx} />,
    transfer: () => <TransferPage {...ctx} />,
    integrations: () => <IntegrationsPage {...ctx} />,
    settings: () => <SettingsPage />,
  };
  const waiting = counts.filter((c) => c.state === "submitted" && c.by !== ME).length + adjustments.filter((a) => a.by !== ME).length;
  const nav = [
    { id: "stock", label: t("nav.stock"), icon: Boxes },
    { id: "moves", label: t("nav.moves"), icon: ArrowLeftRight },
    { id: "scan", label: t("nav.scan"), icon: ScanLine },
    { id: "counts", label: t("nav.counts"), icon: ClipboardList, count: counts.filter((c) => c.state === "open").length || undefined },
    ...(viewer ? [{ id: "approvals", label: t("nav.approvals"), icon: Inbox, count: waiting || undefined }] : []),
    { id: "reorder", label: t("nav.reorder"), icon: ShoppingCart, count: items.filter((i) => i.min !== undefined && inPlace(i) < i.min).length || undefined },
    ...(viewer ? [{ id: "reports", label: t("nav.reports"), icon: ChartColumn }] : []),
    { id: "labels", label: t("nav.labels"), icon: Tag },
    ...(viewer ? [{ id: "transfer", label: t("nav.transfer"), icon: FileUp }] : []),
  ];
  return <ProductApp product="inventory" nav={nav} pages={pages} initial={initial} />;
}

const app = (p: AppProps): Story => ({ render: () => <InventoryApp {...p} /> });

const body = (el: HTMLElement) => within(el.ownerDocument.body);
const rowsOf = (t: HTMLElement) => within(t).getAllByRole("row").slice(1);

/* ----------------------------------------------------------------- stories */

export const StockList: Story = {
  name: "Stock",
  ...app({ initial: "stock" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "Stock" });
    await expect(rowsOf(table)).toHaveLength(9);
    await expect(rowsOf(table)[0]).toHaveTextContent("FFP2 mask");
    await userEvent.click(c.getByRole("radio", { name: "Low" }));
    await expect(rowsOf(table)).toHaveLength(2);
  },
};

export const NewProduct: Story = {
  name: "Add a product",
  ...app({ initial: "stock" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "New product" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "New product" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "SKU" }), "KRG-01");
    await userEvent.type(dialog.getByRole("textbox", { name: "Name" }), "Courier box");
    await userEvent.click(dialog.getByRole("button", { name: "Save" }));
    await expect(c.getByRole("heading", { level: 1, name: "Courier box" })).toBeInTheDocument();
    await expect(c.getByText("None in stock.")).toBeInTheDocument();
  },
};

export const Product: Story = {
  name: "A product with lots",
  ...app({ initial: "stock", item: "i3" }),
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole("table", { name: "Stock by place" });
    await expect(rowsOf(table)).toHaveLength(2);
    await expect(table).toHaveTextContent("Dec 5, 2026");
  },
};

export const Variant: Story = {
  name: "A variant under its minimum",
  ...app({ initial: "stock", item: "i7" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Under its minimum of 10 piece")).toBeInTheDocument();
    await userEvent.click(within(c.getByRole("list", { name: "Other variants" })).getByRole("button", { name: "M · Red" }));
    await expect(c.getByRole("heading", { level: 1, name: "T-shirt, red, M" })).toBeInTheDocument();
  },
};

export const Receive: Story = {
  name: "Receive a box",
  ...app({ initial: "stock", item: "i1" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "New movement" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "Move USB-C cable 1 m" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "Quantity" }), "2");
    await userEvent.selectOptions(dialog.getByRole("combobox", { name: "Unit" }), "BX");
    await userEvent.click(dialog.getByRole("button", { name: "Receive" }));
    await expect(c.getByRole("status")).toHaveTextContent("20 piece of USB-C cable 1 m received into Istanbul · A-01.");
    await expect(rowsOf(c.getByRole("table", { name: "Stock by place" }))[0]).toHaveTextContent("50");
  },
};

export const Movements: Story = {
  ...app({ initial: "moves" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "Movements" });
    await expect(rowsOf(table)).toHaveLength(8);
    await userEvent.click(c.getByRole("radio", { name: "Transfers" }));
    await expect(rowsOf(table)).toHaveLength(1);
    await expect(table).toHaveTextContent("Istanbul · A-01 → Ankara · R-1");
  },
};

export const Reverse: Story = {
  name: "Reverse a movement",
  ...app({ initial: "moves" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Reverse the movement of FFP2 mask" }));
    const dialog = within(body(canvasElement).getByRole("dialog"));
    await userEvent.type(dialog.getByRole("textbox", { name: "Why" }), "Counted twice");
    await userEvent.click(dialog.getByRole("button", { name: "Reverse" }));
    await expect(c.getByRole("status")).toHaveTextContent("The movement of FFP2 mask is reversed.");
    await expect(rowsOf(c.getByRole("table", { name: "Movements" }))[0]).toHaveTextContent("Reversal");
  },
};

export const AdjustOverLimit: Story = {
  name: "Adjust, waiting for approval",
  ...app({ initial: "moves" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "New movement" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "New movement" }));
    await userEvent.click(dialog.getByRole("radio", { name: "Adjust" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "Product" }), "ADP-65W");
    await userEvent.type(dialog.getByRole("textbox", { name: "Quantity" }), "-5");
    await userEvent.selectOptions(dialog.getByRole("combobox", { name: "Reason" }), "lost");
    await userEvent.click(dialog.getByRole("button", { name: "Adjust" }));
    await expect(c.getByRole("status")).toHaveTextContent("Charger 65 W: the adjustment waits for a manager's approval");
  },
};

export const Scan: Story = {
  ...app({ initial: "scan" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const code = c.getByRole("textbox", { name: "Code" });
    await userEvent.type(code, "L2611{Enter}");
    await expect(c.getByRole("region", { name: "Saline 500 ml" })).toHaveTextContent("SRM-500 · L2611 · Dec 5, 2026");
    await userEvent.type(code, "ist/B-02{Enter}");
    await expect(within(c.getByRole("list", { name: "Here" })).getAllByRole("listitem")).toHaveLength(3);
  },
};

export const ScanIntoCount: Story = {
  name: "Scan into a count, without a camera",
  ...app({ initial: "scan", scenario: "noCamera" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Count into" }), "c14");
    await userEvent.type(c.getByRole("textbox", { name: "Code" }), "8690000000029{Enter}8690000000029{Enter}");
    await expect(c.getAllByRole("status")[0]).toHaveTextContent("Counted one more Charger 65 W: 2 piece.");
    await expect(c.getByText("This browser does not read barcodes from the camera")).toBeInTheDocument();
  },
};

export const Counts: Story = {
  ...app({ initial: "counts" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(rowsOf(c.getByRole("table", { name: "Counts" }))).toHaveLength(2);
    await userEvent.click(c.getByRole("button", { name: "New count" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "New count" }));
    await userEvent.selectOptions(dialog.getByRole("combobox", { name: "Location" }), "B-02");
    await userEvent.click(dialog.getByRole("button", { name: "Start counting" }));
    await expect(c.getByRole("heading", { level: 1, name: "Count 15 · Istanbul · B-02" })).toBeInTheDocument();
    await expect(rowsOf(c.getByRole("table", { name: "Lines" }))).toHaveLength(3);
  },
};

export const Counting: Story = {
  name: "Counting, blind",
  ...app({ initial: "counts", count: "c14", member: true }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("table", { name: "Lines" })).not.toHaveTextContent("Expected");
    await userEvent.type(c.getByRole("textbox", { name: "Counted Charger 65 W A-02" }), "5{Enter}");
    await userEvent.type(c.getByRole("textbox", { name: "Scan or type a code" }), "L2611{Enter}");
    await expect(c.getByText("L2611 counted.")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Send for approval" }));
    await expect(c.getByRole("table", { name: "Lines" })).toHaveTextContent("Expected");
    await expect(c.getByText("Sent for approval. A manager approves it, or sends it back to count again.")).toBeInTheDocument();
  },
};

export const CountingAsApprover: Story = {
  name: "Counting, as someone who approves",
  ...app({ initial: "counts", count: "c14" }),
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole("table", { name: "Lines" });
    await userEvent.type(within(table).getByRole("textbox", { name: "Counted Charger 65 W A-02" }), "5{Enter}");
    await expect(within(table).getByText("Charger 65 W").closest("tr")).toHaveTextContent("−1");
  },
};

export const ApproveCount: Story = {
  name: "Approve a count",
  ...app({ initial: "approvals" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Review" }));
    await expect(c.getByRole("table", { name: "Lines" })).toHaveTextContent("−5.5");
    await userEvent.click(c.getByRole("button", { name: "Approve" }));
    await expect(c.getByRole("status")).toHaveTextContent("Approved: the differences are movements now.");
  },
};

export const ReturnCount: Story = {
  name: "Send a count back",
  ...app({ initial: "approvals", count: "c13" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Send back" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "Send count 13 back" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "What to count again" }), "Measure the Cat 6 reel again");
    await userEvent.click(dialog.getByRole("button", { name: "Send back" }));
    await expect(c.getByText("Sent back by Emily Clark")).toBeInTheDocument();
  },
};

export const Approvals: Story = {
  name: "To approve",
  ...app({ initial: "approvals" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const table = c.getByRole("table", { name: "Adjustments" });
    await expect(table).toHaveTextContent("Damaged · Dropped while unpacking");
    await userEvent.click(within(table).getByRole("button", { name: "Reject" }));
    const dialog = within(body(canvasElement).getByRole("dialog", { name: "Reject the adjustment of Wi-Fi router AX3" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "Why" }), "Send it to repair");
    await userEvent.click(dialog.getByRole("button", { name: "Reject" }));
    await expect(c.getByText("No adjustment waits.")).toBeInTheDocument();
  },
};

export const Reorder: Story = {
  ...app({ initial: "reorder" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(rowsOf(c.getByRole("table", { name: "Reorder" }))).toHaveLength(3);
    await expect(c.getByText("33,320.00 TL")).toBeInTheDocument();
  },
};

export const Reports: Story = {
  ...app({ initial: "reports" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("radio", { name: "Category" }));
    await expect(c.getByRole("list", { name: "Value by Category" })).toHaveTextContent("Network");
    await userEvent.click(c.getByRole("tab", { name: "Slow-moving" }));
    await expect(rowsOf(c.getByRole("table", { name: "Slow-moving" }))).toHaveLength(1);
    await userEvent.click(c.getByRole("tab", { name: "Expiring" }));
    await expect(c.getByRole("table", { name: "Expiring" })).toHaveTextContent("L2611");
  },
};

export const Abc: Story = {
  name: "Reports, ABC classes",
  ...app({ initial: "reports" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("tab", { name: "ABC" }));
    await expect(rowsOf(c.getByRole("table", { name: "ABC" }))[0]).toHaveTextContent("Charger 65 W");
  },
};

export const Flow: Story = {
  name: "Reports, in and out",
  ...app({ initial: "reports" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("tab", { name: "In and out" }));
    await expect(c.getByRole("table", { name: "In and out" })).toHaveTextContent("1,800.00 TL");
  },
};

export const Labels: Story = {
  ...app({ initial: "labels" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(within(c.getByRole("list", { name: "Labels" })).getAllByRole("listitem")).toHaveLength(2);
    await userEvent.click(c.getByRole("radio", { name: "Locations" }));
    await expect(c.getByRole("button", { name: "Print 5 labels" })).toBeInTheDocument();
  },
};

export const Import: Story = {
  name: "Import and export",
  ...app({ initial: "transfer" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Choose a CSV" }));
    await userEvent.click(c.getByRole("button", { name: "Check" }));
    await expect(c.getByRole("group", { name: "What the import does" })).toHaveTextContent("12 to add, 3 to change");
    await userEvent.click(c.getByRole("button", { name: "Import" }));
    await expect(rowsOf(c.getByRole("table", { name: "Last imports" }))).toHaveLength(2);
  },
};

export const Integrations: Story = {
  ...app({ initial: "integrations" }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("region", { name: "Purchasing" })).toHaveTextContent("Working");
    await expect(rowsOf(c.getByRole("table", { name: "Lines not applied yet" }))).toHaveLength(2);
  },
};

export const Settings: Story = {
  ...app({ initial: "settings" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText("inventory.yaml as applied")).toHaveTextContent("adjustments_over: 2500");
  },
};

export const Member: Story = {
  name: "As a member, without values",
  ...app({ initial: "stock", member: true }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("table", { name: "Stock" })).not.toHaveTextContent("Value");
    await expect(c.queryByRole("button", { name: "New product" })).toBeNull();
  },
};

export const Loading: Story = {
  name: "Stock, loading",
  ...app({ initial: "stock", scenario: "loading" }),
};

export const LoadFailed: Story = {
  name: "Movements, not loaded",
  ...app({ initial: "moves", scenario: "error" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Could not load this. Try again in a moment.")).toBeInTheDocument();
  },
};

export const NoProductsYet: Story = {
  name: "Stock, no products yet",
  ...app({ initial: "stock", scenario: "empty" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No products yet")).toBeInTheDocument();
  },
};

export const NothingToApprove: Story = {
  name: "To approve, nothing waits",
  ...app({ initial: "approvals", scenario: "empty" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Nothing waits for you")).toBeInTheDocument();
  },
};

export const Turkish: Story = {
  name: "Turkish: the stock",
  globals: { locale: "tr" },
  ...app({ initial: "stock" }),
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole("table", { name: "Stok" });
    await expect(table).toHaveTextContent("42 adet");
    await expect(table).toHaveTextContent(money(855_000, "tr"));
  },
};

export const German: Story = {
  name: "German: a count to approve",
  globals: { locale: "de" },
  ...app({ initial: "approvals", count: "c13" }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("305,5")).toBeInTheDocument();
  },
};
