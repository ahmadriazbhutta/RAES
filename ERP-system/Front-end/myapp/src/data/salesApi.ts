import type { Sale } from "../models/Sale";

const API_BASE = "http://127.0.0.1:8000/api";

export async function getSales(): Promise<Sale[]> {
  const res = await fetch(`${API_BASE}/sales/`);
  if (!res.ok) throw new Error("Failed to fetch sales");
  const data = await res.json();
  return data.map((item: any) => ({
    id: String(item.id),
    date: item.date,
    customer: item.customer,
    brandId: String(item.brand),
    brandName: item.brand_name,
    productId: String(item.product),
    productName: item.product_name,
    qty: Number(item.qty),
    unitPrice: Number(item.unit_price),
    amount: Number(item.total_amount),
    payment: item.payment_method ?? item.payment ?? "",
    paymentStatus: item.payment_status,
  }));
}

export async function createSale(sale: Omit<Sale, "id">): Promise<Sale> {
  const cleanDate = sale.date.includes("T") ? sale.date.split("T")[0] : sale.date;
  const res = await fetch(`${API_BASE}/sales/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product: sale.productId,
      brand: sale.brandId,
      customer: sale.customer,
      date: cleanDate,
      qty: sale.qty,
      unit_price: sale.unitPrice,
      payment_method: sale.payment ?? "",
      payment_status: sale.paymentStatus ?? "unpaid",
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error("Django validation error:", err);
    throw new Error("Failed to create sale");
  }
  return res.json();
}

export async function updateSale(sale: Sale): Promise<Sale> {
  const cleanDate = sale.date.includes("T") ? sale.date.split("T")[0] : sale.date;
  const res = await fetch(`${API_BASE}/sales/${sale.id}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product: sale.productId,
      brand: sale.brandId,
      customer: sale.customer,
      date: cleanDate,
      qty: sale.qty,
      unit_price: sale.unitPrice,
      payment_method: sale.payment ?? "",
      payment_status: sale.paymentStatus ?? "unpaid",
    }),
  });
  if (!res.ok) throw new Error("Failed to update sale");
  return res.json();
}

export async function deleteSale(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/sales/${id}/`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete sale");
}

export async function recordSalePayment(id: string, amount: number): Promise<Sale> {
  const res = await fetch(`${API_BASE}/sales/${id}/record-payment/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount }),
  });
  if (!res.ok) throw new Error("Failed to record payment");
  return res.json();
}

// Products for sale form dropdown — uses /api/stock/finished/
export async function getProducts(): Promise<any[]> {
  try {
    const res = await fetch(`${API_BASE}/stock/finished/`);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json();
    return data.map((item: any) => ({
      id: String(item.product),
      brandId: String(item.product__brand ?? ""),
      name: item.product_name,
      unitPrice: 0, // set per sale
    }));
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
}