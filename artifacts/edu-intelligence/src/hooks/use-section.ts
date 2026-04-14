import { useLocation } from "wouter";

export function useSection(defaultSection: string): [string, (s: string) => void] {
  const [location, navigate] = useLocation();

  const search = typeof window !== "undefined" ? window.location.search : "";
  const params = new URLSearchParams(search);
  const section = params.get("section") ?? defaultSection;

  const setSection = (s: string) => {
    const path = location.split("?")[0];
    navigate(`${path}?section=${s}`, { replace: true });
  };

  return [section, setSection];
}
