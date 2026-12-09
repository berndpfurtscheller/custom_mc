import { useEffect, useState } from "react";

// Minimal hash router: #/, #/deck/<id>, #/quiz/<id>?mode=wrong, #/import
export type Route =
  | { page: "home" }
  | { page: "deck"; deckId: string }
  | { page: "quiz"; deckId: string; onlyWrong: boolean; shuffled: boolean }
  | { page: "import" };

function parse(hash: string): Route {
  const [path, query = ""] = hash.replace(/^#/, "").split("?");
  const params = new URLSearchParams(query);
  const parts = path.split("/").filter(Boolean).map(decodeURIComponent);
  if (parts[0] === "deck" && parts[1]) return { page: "deck", deckId: parts[1] };
  if (parts[0] === "quiz" && parts[1])
    return { page: "quiz", deckId: parts[1], onlyWrong: params.get("mode") === "wrong", shuffled: params.get("shuffle") === "1" };
  if (parts[0] === "import") return { page: "import" };
  return { page: "home" };
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parse(location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export const href = {
  home: () => "#/",
  deck: (id: string) => `#/deck/${encodeURIComponent(id)}`,
  quiz: (id: string, opts: { onlyWrong?: boolean; shuffled?: boolean } = {}) => {
    const p = new URLSearchParams();
    if (opts.onlyWrong) p.set("mode", "wrong");
    if (opts.shuffled) p.set("shuffle", "1");
    const q = p.toString();
    return `#/quiz/${encodeURIComponent(id)}${q ? `?${q}` : ""}`;
  },
  import: () => "#/import",
};
