import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getTopLevelReadableElements } from "./traversal";
import { createParserObserver } from "./observer";

const PARSER_QUERY_KEY = ["parser", "elements"] as const;

/**
 * TanStack Query hook that parses the page for readable elements.
 * Automatically re-parses when the DOM changes (500ms debounce).
 */
export function useParserQuery() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const observer = createParserObserver(() => {
      queryClient.invalidateQueries({ queryKey: [...PARSER_QUERY_KEY] });
    });

    return () => observer.disconnect();
  }, [queryClient]);

  return useQuery<HTMLElement[]>({
    queryKey: [...PARSER_QUERY_KEY],
    queryFn: () => getTopLevelReadableElements(),
    staleTime: 5000,
    refetchOnWindowFocus: false,
  });
}
