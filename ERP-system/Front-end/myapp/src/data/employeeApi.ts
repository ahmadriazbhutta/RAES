import type { Employee, SalaryTransaction } from "../models/Employee";

const API_BASE = "http://127.0.0.1:8000/api";

export async function getEmployees(): Promise<Employee[]> {
  const res = await fetch(`${API_BASE}/employees/`);
  if (!res.ok) throw new Error("Failed to fetch employees");
  const data = await res.json();
  return data.map((item: any) => ({
    id: String(item.id),
    name: item.name,
    role: item.role ?? "",
    monthlySalary: Number(item.monthly_salary ?? 0),
    currentBalance: Number(item.current_balance ?? 0),
    lastSettled: item.last_settled ?? null,
    phone: item.phone ?? "",
    isActive: item.is_active ?? true,
  }));
}

export async function createEmployee(employee: Omit<Employee, "id">): Promise<Employee> {
  const res = await fetch(`${API_BASE}/employees/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: employee.name,
      role: employee.role,
      monthly_salary: employee.monthlySalary,
      current_balance: employee.currentBalance ?? 0,
      last_settled: employee.lastSettled || null,
      phone: employee.phone ?? "",
      is_active: employee.isActive ?? true,
    }),
  });
  if (!res.ok) throw new Error("Failed to create employee");
  return res.json();
}

export async function updateEmployee(employee: Employee): Promise<Employee> {
  const res = await fetch(`${API_BASE}/employees/${employee.id}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: employee.name,
      role: employee.role,
      monthly_salary: employee.monthlySalary,
      current_balance: employee.currentBalance ?? 0,
      last_settled: employee.lastSettled || null,
      phone: employee.phone ?? "",
      is_active: employee.isActive ?? true,
    }),
  });
  if (!res.ok) throw new Error("Failed to update employee");
  return res.json();
}

export async function deleteEmployee(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/employees/${id}/`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete employee");
}

export async function getTransactions(): Promise<SalaryTransaction[]> {
  try {
    const res = await fetch(`${API_BASE}/salary-transactions/`);
    if (!res.ok) throw new Error("Failed to fetch salary transactions");
    const data = await res.json();
    return data.map((item: any) => ({
      id: String(item.id),
      employeeId: String(item.employee),
      employeeName: item.employee_name,
      date: item.date,
      type: item.type,
      amount: Number(item.amount),
      notes: item.notes ?? "",
    }));
  } catch (error) {
    console.error("Error fetching salary transactions:", error);
    return [];
  }
}

export async function addTransaction(transaction: Omit<SalaryTransaction, "id">): Promise<SalaryTransaction> {
  const cleanDate = transaction.date.includes("T")
    ? transaction.date.split("T")[0]
    : transaction.date;

  // Use the custom /pay/ action which also updates employee balance
  const res = await fetch(`${API_BASE}/employees/${transaction.employeeId}/pay/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: transaction.type,
      amount: transaction.amount,
      date: cleanDate,
      notes: transaction.notes ?? "",
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    console.error("Django validation error:", errorData);
    throw new Error("Failed to add salary transaction");
  }
  return res.json();
}

export async function settleMonthly(employeeId: string): Promise<any> {
  const today = new Date().toISOString().split("T")[0];

  // Use the /pay/ action with type=salary to record and settle
  const res = await fetch(`${API_BASE}/employees/${employeeId}/pay/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "salary",
      amount: 0,
      date: today,
      notes: "Monthly settlement",
    }),
  });

  if (!res.ok) throw new Error("Failed to settle employee");
  return res.json();
}