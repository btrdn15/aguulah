import type { Product, Transaction } from "@shared/schema";
import { format } from "date-fns";

export function exportProductsToCSV(products: Product[]) {
  const headers = [
    "ID",
    "Нэр",
    "Ангилал",
    "Анхны тоо",
    "Одоогийн үлдэгдэл",
    "Үүсгэсэн огноо",
  ];

  const rows = products.map((product) => [
    product.id,
    product.name,
    product.category || "",
    product.initialInventory.toString(),
    product.currentInventory.toString(),
    format(new Date(product.createdAt), "yyyy-MM-dd HH:mm:ss"),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n");

  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `барааны-жагсаалт-${format(new Date(), "yyyy-MM-dd")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportTransactionsToCSV(transactions: Transaction[]) {
  const headers = [
    "ID",
    "Барааны нэр",
    "Тоо ширхэг",
    "Үнэ",
    "Нийт дүн",
    "Огноо",
  ];

  const rows = transactions.map((transaction) => [
    transaction.id,
    transaction.productName,
    transaction.quantity.toString(),
    transaction.price,
    transaction.total,
    format(new Date(transaction.createdAt), "yyyy-MM-dd HH:mm:ss"),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n");

  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `борлуулалтын-түүх-${format(new Date(), "yyyy-MM-dd")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
