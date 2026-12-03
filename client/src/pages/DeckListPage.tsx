import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchDeckList } from "../api/examApi";
import type { DeckList, DeckListItem } from "../types";
import "../App.css";

type Filter = "all" | "never" | "practiced" | "bad";
type Sort = "deck" | "least-practiced" | "lowest-score";

function scoreOf(item: DeckListItem): number | null {
  return item.lastScore ?? item.averageScore;
}

function formatScore(value: number | null): string {
  return value === null ? "—" : `${Math.round(value)}%`;
}

function scoreClass(item: DeckListItem): string {
  if (item.bad) return "score-bad";
  const score = scoreOf(item);
  if (item.timesAsked === 0 || score === null) return "score-none";
  if (score > 80) return "score-good";
  return "score-mid";
}

function DeckListPage() {
  const { databaseId } = useParams<{ databaseId: string }>();
  const navigate = useNavigate();

  const [deck, setDeck] = useState<DeckList>();
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [error, setError] = useState<string>();
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("deck");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!databaseId) {
      navigate("/", { replace: true });
      return;
    }
    let cancelled = false;
    setStatus("loading");
    fetchDeckList(databaseId)
      .then((payload) => {
        if (cancelled) return;
        setDeck(payload);
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load list");
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [databaseId, navigate]);

  const visible = useMemo(() => {
    if (!deck) return [];
    const needle = search.trim().toLowerCase();
    const filtered = deck.items.filter((item) => {
      if (filter === "never" && item.timesAsked > 0) return false;
      if (filter === "practiced" && item.timesAsked === 0) return false;
      if (filter === "bad" && !item.bad) return false;
      if (!needle) return true;
      return (
        item.thai.toLowerCase().includes(needle) ||
        item.english.toLowerCase().includes(needle) ||
        (item.note ?? "").toLowerCase().includes(needle)
      );
    });
    if (sort === "least-practiced") {
      return [...filtered].sort((a, b) => a.timesAsked - b.timesAsked);
    }
    if (sort === "lowest-score") {
      // Unpracticed cards have no score; keep them after the scored ones.
      return [...filtered].sort(
        (a, b) =>
          (scoreOf(a) ?? Number.POSITIVE_INFINITY) -
          (scoreOf(b) ?? Number.POSITIVE_INFINITY)
      );
    }
    return filtered;
  }, [deck, filter, sort, search]);

  const summary = deck?.summary;

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1>{deck?.databaseName ?? "Practice list"}</h1>
          <p>Pick a card to practice. Back returns to this list.</p>
        </div>
        <button className="link-button" onClick={() => navigate("/")}>
          &larr; Back to databases
        </button>
      </header>

      {status === "loading" && <p>Loading list...</p>}

      {status === "error" && (
        <div className="error-message">
          <p>Failed to load list: {error}</p>
        </div>
      )}

      {status === "ready" && deck && summary && (
        <>
          <section className="quiz-stats">
            <div>
              <span className="label">Cards:</span>{" "}
              <span className="value">{summary.total}</span>
            </div>
            <div>
              <span className="label">Practiced:</span>{" "}
              <span className="value">{summary.practiced}</span>
            </div>
            <div>
              <span className="label">Never practiced:</span>{" "}
              <span className="value">{summary.neverPracticed}</span>
            </div>
            <div>
              <span className="label">Bad:</span>{" "}
              <span className="value">{summary.bad}</span>
            </div>
            <div>
              <span className="label">Total attempts:</span>{" "}
              <span className="value">{summary.totalAttempts}</span>
            </div>
            <div>
              <span className="label">Average score:</span>{" "}
              <span className="value">{formatScore(summary.averageScore)}</span>
            </div>
          </section>

          <div className="list-controls">
            <input
              type="search"
              className="text-input"
              placeholder="Search Thai or English"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              className="text-input"
              value={filter}
              onChange={(event) => setFilter(event.target.value as Filter)}
              aria-label="Filter"
            >
              <option value="all">All cards</option>
              <option value="never">Never practiced</option>
              <option value="practiced">Practiced</option>
              <option value="bad">Bad</option>
            </select>
            <select
              className="text-input"
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              aria-label="Sort"
            >
              <option value="deck">Deck order</option>
              <option value="least-practiced">Least practiced first</option>
              <option value="lowest-score">Lowest score first</option>
            </select>
          </div>

          {visible.length === 0 ? (
            <p style={{ marginTop: "1rem" }}>No cards match.</p>
          ) : (
            <table className="data-table deck-list-table">
              <thead>
                <tr>
                  <th>Thai</th>
                  <th>English</th>
                  <th>Practiced</th>
                  <th>Avg</th>
                  <th>Last</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => (
                  <tr
                    key={item.questionId}
                    className="deck-list-row"
                    onClick={() =>
                      navigate(`/quiz/${databaseId}/${item.questionId}`)
                    }
                  >
                    <td className="thai-cell" lang="th">
                      {item.thai || "—"}
                    </td>
                    <td>
                      {item.english || "—"}
                      {item.note && (
                        <div className="list-note">{item.note}</div>
                      )}
                    </td>
                    <td>
                      {item.timesAsked}
                      {item.bad && <span className="bad-tag">bad</span>}
                    </td>
                    <td className={scoreClass(item)}>
                      {formatScore(item.averageScore)}
                    </td>
                    <td className={scoreClass(item)}>
                      {formatScore(item.lastScore)}
                    </td>
                    <td>
                      <button
                        className="table-button"
                        onClick={(event) => {
                          event.stopPropagation();
                          navigate(`/quiz/${databaseId}/${item.questionId}`);
                        }}
                      >
                        Practice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}

export default DeckListPage;
