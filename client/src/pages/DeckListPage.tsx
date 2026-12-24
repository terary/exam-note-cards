import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  analyzeRecordedSoundbite,
  deleteQuestion,
  fetchDeckList,
  replaceDeckListAudio,
  updateDeckListItem,
} from "../api/examApi";
import ReplaceRecording from "../components/ReplaceRecording";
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
  const [editing, setEditing] = useState<DeckListItem | null>(null);
  const [editThai, setEditThai] = useState("");
  const [editEnglish, setEditEnglish] = useState("");
  const [editNote, setEditNote] = useState("");
  const [promptTake, setPromptTake] = useState<Blob | null>(null);
  const [replyTake, setReplyTake] = useState<Blob | null>(null);
  const [promptPreview, setPromptPreview] = useState("");
  const [replyPreview, setReplyPreview] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<DeckListItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function reloadList(id: string) {
    const payload = await fetchDeckList(id);
    setDeck(payload);
    setStatus("ready");
  }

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
  const isThai = Boolean(databaseId?.startsWith("database-thai-"));
  const isConversation = databaseId === "database-thai-conversations";
  const isRecorded = databaseId === "database-thai-recorded-soundbites";
  const frontLabel = isThai ? (isConversation ? "Prompt" : "Thai") : "Question";
  const backLabel = isThai ? (isConversation ? "Meaning" : "English") : "Answer";

  function clearTakePreviews() {
    if (promptPreview) URL.revokeObjectURL(promptPreview);
    if (replyPreview) URL.revokeObjectURL(replyPreview);
    setPromptTake(null);
    setReplyTake(null);
    setPromptPreview("");
    setReplyPreview("");
  }

  function openEdit(item: DeckListItem) {
    clearTakePreviews();
    setEditing(item);
    setEditThai(item.thai);
    setEditEnglish(item.english);
    setEditNote(item.note ?? "");
    setEditError("");
    setAnalyzing(false);
  }

  function closeEdit() {
    if (saving || analyzing) return;
    clearTakePreviews();
    setEditing(null);
    setEditError("");
  }

  async function handlePromptTake(take: Blob) {
    if (promptPreview) URL.revokeObjectURL(promptPreview);
    setPromptTake(take);
    setPromptPreview(URL.createObjectURL(take));
    if (!isRecorded) {
      return;
    }
    setAnalyzing(true);
    setEditError("");
    try {
      const heard = await analyzeRecordedSoundbite(take);
      setEditThai(heard.transcript);
      if (heard.breakdown.meaning) {
        setEditEnglish(heard.breakdown.meaning);
      }
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Could not read the recording."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  function handleReplyTake(take: Blob) {
    if (replyPreview) URL.revokeObjectURL(replyPreview);
    setReplyTake(take);
    setReplyPreview(URL.createObjectURL(take));
  }

  async function saveEdit() {
    if (!databaseId || !editing || saving || analyzing) return;
    setSaving(true);
    setEditError("");
    try {
      if (promptTake) {
        await replaceDeckListAudio(
          databaseId,
          editing.questionId,
          promptTake,
          "prompt"
        );
      }
      if (replyTake) {
        await replaceDeckListAudio(
          databaseId,
          editing.questionId,
          replyTake,
          "reply"
        );
      }
      await updateDeckListItem(databaseId, editing.questionId, {
        thai: editThai,
        english: editEnglish,
        note: editNote,
      });
      await reloadList(databaseId);
      clearTakePreviews();
      setEditing(null);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Could not save the card.");
    } finally {
      setSaving(false);
    }
  }

  function openDelete(item: DeckListItem) {
    setPendingDelete(item);
    setDeleteError("");
  }

  function closeDelete() {
    if (deleting) return;
    setPendingDelete(null);
    setDeleteError("");
  }

  async function confirmDelete() {
    if (!databaseId || !pendingDelete || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteQuestion(pendingDelete.questionId);
      await reloadList(databaseId);
      setPendingDelete(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Could not delete the card."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="page-container deck-list-page">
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
              placeholder={isThai ? "Search Thai or English" : "Search questions or answers"}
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
                  <th>{frontLabel}</th>
                  <th>{backLabel}</th>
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
                    <td
                      className={isThai ? "thai-cell" : "list-question-cell"}
                      lang={isThai ? "th" : undefined}
                    >
                      {item.thai || "—"}
                    </td>
                    <td className={isThai ? undefined : "list-answer-cell"}>
                      {item.english || "—"}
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
                      <div className="list-row-actions">
                        <button
                          className="table-button"
                          onClick={(event) => {
                            event.stopPropagation();
                            navigate(`/quiz/${databaseId}/${item.questionId}`);
                          }}
                        >
                          Practice
                        </button>
                        <button
                          className="table-button secondary-button"
                          onClick={(event) => {
                            event.stopPropagation();
                            openEdit(item);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="table-button danger-button"
                          onClick={(event) => {
                            event.stopPropagation();
                            openDelete(item);
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {editing && (
        <div className="modal-backdrop" onClick={closeEdit}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-card-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="edit-card-title">Edit card</h2>
            <label className="field">
              <span className="label">{frontLabel}</span>
              <textarea
                className="text-input"
                rows={isThai ? 2 : 4}
                value={editThai}
                onChange={(event) => setEditThai(event.target.value)}
                lang={isThai ? "th" : undefined}
              />
            </label>
            <label className="field">
              <span className="label">{backLabel}</span>
              <textarea
                className="text-input"
                rows={isThai ? 2 : 6}
                value={editEnglish}
                onChange={(event) => setEditEnglish(event.target.value)}
              />
            </label>
            {isThai && (
              <label className="field">
                <span className="label">Notes</span>
                <textarea
                  className="text-input"
                  rows={3}
                  value={editNote}
                  onChange={(event) => setEditNote(event.target.value)}
                  placeholder="What this phrase means in use, and when to use it"
                  maxLength={4000}
                />
              </label>
            )}
            {(editing.questionAudio || editing.hasAudio) && (
              <ReplaceRecording
                label={isConversation ? "Prompt recording" : "Recording"}
                currentSrc={editing.questionAudio}
                previewSrc={promptPreview}
                disabled={saving || analyzing}
                onTake={handlePromptTake}
              />
            )}
            {isConversation && (
              <ReplaceRecording
                label="Reply recording"
                currentSrc={editing.answerAudio}
                previewSrc={replyPreview}
                disabled={saving || analyzing}
                onTake={handleReplyTake}
              />
            )}
            {analyzing && <p className="hint">Reading the recording…</p>}
            {editError && <p className="error-message">{editError}</p>}
            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={closeEdit}
                disabled={saving || analyzing}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveEdit}
                disabled={saving || analyzing}
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingDelete && (
        <div className="modal-backdrop" onClick={closeDelete}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-card-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="delete-card-title">Delete this card?</h2>
            <p>
              This removes the card from {deck?.databaseName ?? "this deck"}.
              This cannot be undone.
            </p>
            <p className="delete-preview" lang={isThai ? "th" : undefined}>
              {pendingDelete.thai || pendingDelete.english || "Untitled card"}
            </p>
            {deleteError && <p className="error-message">{deleteError}</p>}
            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={closeDelete}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="danger-button"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DeckListPage;
