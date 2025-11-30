import { useQuery } from "@tanstack/react-query";
import { incomeAPI } from "../api/income.api";

export function useIncomes(userId: string | null) {
  return useQuery({
    queryKey: ["incomes", userId],
    queryFn: () => incomeAPI.getAll(userId || ""),
    enabled: !!userId,
  });
}
