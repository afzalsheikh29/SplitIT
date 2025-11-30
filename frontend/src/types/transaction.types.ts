export interface Transaction {
  id: string;
  date: string;
  category: string;
  amount: number;
  type: "income" | "expense";
  description?: string;
}
