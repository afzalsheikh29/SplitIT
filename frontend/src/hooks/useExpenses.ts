import { useQuery } from "@tanstack/react-query";
import { expenseAPI } from "../api/expense.api";

export function useExpenses(userId?: string) {
  const key = ["expenses", userId] as const;
  return useQuery({
    queryKey: key,
    queryFn: () => expenseAPI.getEvents(userId || ""),
  });
}
