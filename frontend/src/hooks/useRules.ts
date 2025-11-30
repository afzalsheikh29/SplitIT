import { useQuery } from "@tanstack/react-query";
import { rulesAPI } from "../api/rules.api";

export const useRules = (userId?: string) => {
  return useQuery({
    queryKey: ["rules", userId],
    queryFn: () => rulesAPI.getAll(userId || ""),
    enabled: !!userId,
  });
};
