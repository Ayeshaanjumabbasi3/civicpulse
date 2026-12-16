import { useCallback } from "react";
import { getComplaints } from "../api/complaints";
import type { ComplaintFilters } from "../api/types";
import { useResource } from "./useResource";
export function useComplaints({ category, priority, status, page, page_size }: ComplaintFilters) {
  const load = useCallback(
    () => getComplaints({ category, priority, status, page, page_size }),
    [category, priority, status, page, page_size],
  );
  const { data, ...request } = useResource(load);
  return { ...(data ?? { items: [], page: 1, page_size: 10, total: 0 }), ...request };
}
