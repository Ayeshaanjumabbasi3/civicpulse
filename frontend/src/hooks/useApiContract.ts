import { getApiContract } from "../api/meta";
import { useResource } from "./useResource";
export function useApiContract() {
  return useResource(getApiContract);
}
