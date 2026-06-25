import type { FinishedGood } from "../models/FinishedGood";

const API_BASE = "http://127.0.0.1:8000/api";

export async function getFinishedGoods(): Promise<FinishedGood[]> {
  const res = await fetch(`${API_BASE}/stock/finished/`);
  if (!res.ok) throw new Error("Failed to fetch finished goods");
  const data = await res.json();
  return data.map((item: any) => ({
    id: String(item.id),
    productId: String(item.product),
    name: item.product_name,
    brandId: String(item.product__brand ?? ""),
    brandName: item.brand_name,
    unit: item.unit,
    stock: Number(item.qty_on_hand ?? 0),
    lastUpdated: item.last_updated,
  }));
}

export async function createFinishedGood(good: Omit<FinishedGood, "id">): Promise<FinishedGood> {
  const res = await fetch(`${API_BASE}/stock/finished/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product: good.productId,
      qty_on_hand: good.stock ?? 0,
    }),
  });
  if (!res.ok) throw new Error("Failed to create finished good");
  return res.json();
}

export async function updateFinishedGood(good: FinishedGood): Promise<FinishedGood> {
  const res = await fetch(`${API_BASE}/stock/finished/${good.id}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product: good.productId,
      qty_on_hand: good.stock ?? 0,
    }),
  });
  if (!res.ok) throw new Error("Failed to update finished good");
  return res.json();
}

export async function deleteFinishedGood(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/stock/finished/${id}/`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete finished good");
}