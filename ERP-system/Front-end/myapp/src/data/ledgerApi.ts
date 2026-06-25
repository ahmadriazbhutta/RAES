import type { LedgerEntry } from "../models/Ledger";

// In-memory fallback (will combine data from other modules later)
let mockLedger: LedgerEntry[] = [
  {
    id: "l1",
    date: "2026-06-21",
    type: "Sale",
    description: "500ml Bottle × 2000 to Whale",
    party: "Whale",
    debit: 0,
    credit: 46000,
    runningBalance: 46000,
  },
  {
    id: "l2",
    date: "2026-06-21",
    type: "Expense",
    description: "K-Electric Bill June",
    party: "K-Electric",
    debit: 14200,
    credit: 0,
    runningBalance: 31800,
  },
  {
    id: "l3",
    date: "2026-06-20",
    type: "Salary",
    description: "Advance to Imran",
    party: "Imran",
    debit: 2000,
    credit: 0,
    runningBalance: 29800,
  },
  {
    id: "l4",
    date: "2026-06-19",
    type: "Purchase",
    description: "Preform 500ml × 5000",
    party: "Anwar Plastics",
    debit: 32500,
    credit: 0,
    runningBalance: -2700,
  },
];

let usingMock = true;

function delay<T>(value: T, ms = 300): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export async function getLedgerEntries(): Promise<LedgerEntry[]> {
  try {
    const res = await fetch("http://127.0.0.1:8000/api/ledger/");
    if (!res.ok) throw new Error();
    usingMock = false;
    const data = await res.json();
    console.log("Raw ledger data from API:", data);
    const transformed = data.map((item: any) => ({
      id: String(item.id),
      date: item.date,
      type: item.type,
      description: item.description,
      party: item.party,
      debit: Number(item.debit),
      credit: Number(item.credit),
      runningBalance: Number(item.running_balance || item.runningBalance || 0),
    }));
    console.log("Transformed ledger entries:", transformed);
    return transformed.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } catch (error) {
    console.log("Using mock ledger data:", error);
    usingMock = true;
    return delay([...mockLedger].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  }
}

export async function addLedgerEntry(entry: Omit<LedgerEntry, "id" | "runningBalance">): Promise<LedgerEntry> {
  // In real app this would recalculate running balance properly
  const newEntry: LedgerEntry = {
    ...entry,
    id: crypto.randomUUID(),
    runningBalance: 0, // Will be properly calculated in future
  };

  if (usingMock) {
    mockLedger.unshift(newEntry);
    // Re-calculate running balances (simple version)
    let balance = 0;
    mockLedger = mockLedger
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(entry => {
        balance += entry.credit - entry.debit;
        return { ...entry, runningBalance: balance };
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  return delay(newEntry);
}
