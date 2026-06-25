import type { RawMaterial } from "../models/rawmaterial";

const API_BASE = "http://127.0.0.1:8000/api";

export async function getRawMaterials(): Promise<RawMaterial[]> {
  const res = await fetch(`${API_BASE}/raw-materials/`);
  if (!res.ok) throw new Error("Failed to fetch raw materials");
  const data = await res.json();
  return data.map((item: any) => ({
    id: String(item.id),
    name: item.name,
    unit: item.unit,
    reorder: Number(item.reorder_level ?? item.reorder ?? 0),
    stock: Number(item.qty_on_hand ?? item.stock ?? 0),
  }));
}

export async function createRawMaterial(material: Omit<RawMaterial, "id">): Promise<RawMaterial> {
  const res = await fetch(`${API_BASE}/raw-materials/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: material.name,
      unit: material.unit,
      reorder_level: material.reorder ?? 0,
    }),
  });
  if (!res.ok) throw new Error("Failed to create raw material");
  return res.json();
}

export async function updateRawMaterial(material: RawMaterial): Promise<RawMaterial> {
  const res = await fetch(`${API_BASE}/raw-materials/${material.id}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: material.name,
      unit: material.unit,
      reorder_level: material.reorder ?? 0,
    }),
  });
  if (!res.ok) throw new Error("Failed to update raw material");
  return res.json();
}

export async function deleteRawMaterial(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/raw-materials/${id}/`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete raw material");
}