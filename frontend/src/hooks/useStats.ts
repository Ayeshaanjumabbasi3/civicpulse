import { getStats } from "../api/stats";
import { useResource } from "./useResource";
export function useStats() {
  return useResource(getStats);
}
