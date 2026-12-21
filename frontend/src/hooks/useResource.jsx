import { useQuery } from "@tanstack/react-query";
import { LoadingState, ErrorState } from "../components/ui/QueryState";

/**
 * useQuery + ready-made loading/error UI.
 *
 *   const { data: items = [], fallback } = useResource("designer-gallery", getDesignerGallery);
 *   if (fallback) return fallback;      // spinner while loading, message on error
 *
 * The label shown to the user comes from the last word of the key ("gallery").
 */
export default function useResource(key, queryFn) {
  const query = useQuery({ queryKey: [key], queryFn });
  const label = key.split("-").pop();

  const fallback = query.isLoading
    ? <LoadingState label={`Loading ${label}...`} />
    : query.error
      ? <ErrorState message={`Failed to load ${label}.`} />
      : null;

  return { ...query, fallback };
}
