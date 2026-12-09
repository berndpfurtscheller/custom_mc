import { href, useRoute } from "./lib/router";
import Home from "./pages/Home";
import DeckPage from "./pages/DeckPage";
import Quiz from "./pages/Quiz";
import Import from "./pages/Import";

export default function App() {
  const route = useRoute();
  return (
    <>
      <header className="topbar">
        <a href={href.home()} className="brand">Custom MC</a>
        <nav>
          <a href={href.import()}>Import</a>
        </nav>
      </header>
      <main className="container">
        {route.page === "home" && <Home />}
        {route.page === "deck" && <DeckPage deckId={route.deckId} />}
        {route.page === "quiz" && (
          <Quiz key={`${route.deckId}-${route.onlyWrong}-${route.shuffled}`} deckId={route.deckId} onlyWrong={route.onlyWrong} shuffled={route.shuffled} />
        )}
        {route.page === "import" && <Import />}
      </main>
    </>
  );
}
