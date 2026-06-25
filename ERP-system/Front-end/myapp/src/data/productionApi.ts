import type { ProductionBatch, BOM } from "../models/Production";

const API_BASE = "http://127.0.0.1:8000/api";

export async function getProductionBatches(): Promise<ProductionBatch[]> {
  const res = await fetch(`${API_BASE}/production/`);
  if (!res.ok) throw new Error("Failed to fetch production batches");
  const data = await res.json();
  return data.map((item: any) => ({
    id: String(item.id),
    date: item.date,
    brandId: String(item.brand),
    brandName: item.brand_name,
    productId: String(item.product),
    productName: item.product_name,
    qty: Number(item.qty_produced ?? item.qty ?? 0),
    status: item.status,
    notes: item.notes ?? "",
  }));
}

export async function createProductionBatch(batch: Omit<ProductionBatch, "id">): Promise<ProductionBatch> {
  const res = await fetch(`${API_BASE}/production/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product: batch.productId,
      brand: batch.brandId,
      date: batch.date,
      qty_produced: batch.qty,
      status: batch.status ?? "planned",
      notes: batch.notes ?? "",
    }),
  });
  if (!res.ok) throw new Error("Failed to create production batch");
  return res.json();
}

export async function updateProductionBatch(batch: ProductionBatch): Promise<ProductionBatch> {
  const res = await fetch(`${API_BASE}/production/${batch.id}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product: batch.productId,
      brand: batch.brandId,
      date: batch.date,
      qty_produced: batch.qty,
      status: batch.status ?? "planned",
      notes: batch.notes ?? "",
    }),
  });
  if (!res.ok) throw new Error("Failed to update production batch");
  return res.json();
}

export async function deleteProductionBatch(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/production/${id}/`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete production batch");
}

export async function completeBatch(id: string): Promise<ProductionBatch> {
  const res = await fetch(`${API_BASE}/production/${id}/complete/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? "Failed to complete batch");
  }
  return res.json();
}

export async function getBomForProduct(productId: string): Promise<BOM | undefined> {
  const res = await fetch(`${API_BASE}/bom-items/?product=${productId}`);
  if (!res.ok) throw new Error("Failed to fetch BOM items");
  const items = await res.json();
  if (!items.length) return undefined;
  return {
    id: productId,
    productId,
    items: items.map((item: any) => ({
      id: String(item.id),
      rawMaterialId: String(item.raw_material),
      rawMaterialName: item.raw_material_name,
      qtyPerUnit: Number(item.qty_per_unit),
      unit: item.unit,
    })),
  };
}

export async function saveBomItem(productId: string, rawMaterialId: string, qtyPerUnit: number): Promise<void> {
  const res = await fetch(`${API_BASE}/bom-items/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product: productId,
      raw_material: rawMaterialId,
      qty_per_unit: qtyPerUnit,
    }),
  });
  if (!res.ok) throw new Error("Failed to save BOM item");
}

export async function deleteBomItem(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/bom-items/${id}/`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete BOM item");
}