import { useQuery } from "@tanstack/react-query";
import { incomeAPI } from "../api/income.api";

export function useIncomes(userId?: string) {
  return useQuery({
    queryKey: ["incomes", userId],
    queryFn: () => incomeAPI.getEvents(userId || ""),
  });
}
