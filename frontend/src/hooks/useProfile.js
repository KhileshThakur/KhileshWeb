import { useQuery } from "@tanstack/react-query";
import { getProfile } from "../api/public-api";

// One shared cache entry for the profile, used by the home page and the profile page.
export default function useProfile() {
  return useQuery({ queryKey: ["profile"], queryFn: getProfile });
}
