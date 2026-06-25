const API_BASE = "http://127.0.0.1:8000/api";

export async function getDashboardSummary(): Promise<{
  todaysSales: number;
  salesChange: number;
  netProfit: number;
  profitMargin: number;
  finishedGoodsStock: number;
  lowStockAlertsCount: number;
  finishedGoodsFillLevels: Array<{ name: string; current: number; max: number }>;
  rawMaterialAlerts: Array<{ name: string; stock: number; reorderLevel: number }>;
}> {
  try {
    const today = new Date().toISOString().split("T")[0];

    const [salesRes, finishedRes, rawRes, expensesRes] = await Promise.all([
      fetch(`${API_BASE}/sales/`),
      fetch(`${API_BASE}/stock/finished/`),
      fetch(`${API_BASE}/raw-materials/`),
      fetch(`${API_BASE}/expenses/`),
    ]);

    const [sales, finished, rawMaterials, expenses] = await Promise.all([
      salesRes.ok ? salesRes.json() : [],
      finishedRes.ok ? finishedRes.json() : [],
      rawRes.ok ? rawRes.json() : [],
      expensesRes.ok ? expensesRes.json() : [],
    ]);

    // Today's sales total
    const todaysSales = sales
      .filter((s: any) => s.date === today)
      .reduce((sum: number, s: any) => sum + Number(s.total_amount ?? s.amount ?? 0), 0);

    // Yesterday's sales for change %
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    const yesterdaySales = sales
      .filter((s: any) => s.date === yesterday)
      .reduce((sum: number, s: any) => sum + Number(s.total_amount ?? s.amount ?? 0), 0);
    const salesChange = yesterdaySales > 0
      ? Math.round(((todaysSales - yesterdaySales) / yesterdaySales) * 100)
      : 0;

    // Total revenue & expenses for profit
    const totalRevenue = sales.reduce((sum: number, s: any) => sum + Number(s.total_amount ?? 0), 0);
    const totalExpenses = expenses.reduce((sum: number, e: any) => sum + Number(e.amount ?? 0), 0);
    const netProfit = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0;

    // Finished goods stock total units
    const finishedGoodsStock = finished.reduce(
      (sum: number, f: any) => sum + Number(f.qty_on_hand ?? 0), 0
    );

    // Finished goods fill levels (for chart)
    const finishedGoodsFillLevels = finished.map((f: any) => ({
      name: f.product_name ?? "Product",
      current: Number(f.qty_on_hand ?? 0),
      max: Number(f.qty_on_hand ?? 0) * 1.5 || 1000, // estimated capacity
    }));

    // Raw material low stock alerts
    const rawMaterialAlerts = rawMaterials
      .filter((r: any) => Number(r.qty_on_hand ?? r.stock ?? 0) <= Number(r.reorder_level ?? r.reorder ?? 0))
      .map((r: any) => ({
        name: r.name,
        stock: Number(r.qty_on_hand ?? r.stock ?? 0),
        reorderLevel: Number(r.reorder_level ?? r.reorder ?? 0),
      }));

    return {
      todaysSales,
      salesChange,
      netProfit,
      profitMargin,
      finishedGoodsStock,
      lowStockAlertsCount: rawMaterialAlerts.length,
      finishedGoodsFillLevels,
      rawMaterialAlerts,
    };
  } catch (error) {
    console.error("Error loading dashboard metrics:", error);
    return {
      todaysSales: 0,
      salesChange: 0,
      netProfit: 0,
      profitMargin: 0,
      finishedGoodsStock: 0,
      lowStockAlertsCount: 0,
      finishedGoodsFillLevels: [],
      rawMaterialAlerts: [],
    };
  }
}