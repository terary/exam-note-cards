import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  analyzeRecordedSoundbite,
  saveRecordedSoundbite,
} from "../api/examApi";
import WordBreakdown from "../components/WordBreakdown";
import type { Question, RecordedSoundbiteAnalysis } from "../types";
import "../App.css";

const MAX_SECONDS = 15;
const RECORDED_DECK_ID = "database-thai-recorded-soundbites";
const RECORDED_DECK_NAME = "Recorded Soundbites";

function webmMime(): string {
  if (typeof MediaRecorder === "undefined") {
    return "";
  }
  if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
    return "audio/webm;codecs=opus";
  }
  if (MediaRecorder.isTypeSupported("audio/webm")) {
    return "audio/webm";
  }
  return "";
}

function isWebm(mime: string): boolean {
  const normalized = mime.toLowerCase().replace(/\s+/g, "");
  return normalized === "audio/webm" || normalized === "audio/webm;codecs=opus";
}

function RecordThaiPage() {
  const navigate = useNavigate();
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState<Question | null>(null);
  const [result, setResult] = useState<RecordedSoundbiteAnalysis | null>(null);
  const alive = useRef(true);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const takeRef = useRef<Blob | null>(null);
  const stopTimer = useRef<number | null>(null);
  const tickTimer = useRef<number | null>(null);
  const startedAt = useRef(0);
  const discardRef = useRef(false);

  function clearTimers() {
    if (stopTimer.current !== null) {
      window.clearTimeout(stopTimer.current);
      stopTimer.current = null;
    }
    if (tickTimer.current !== null) {
      window.clearInterval(tickTimer.current);
      tickTimer.current = null;
    }
  }

  function releaseStream() {
    for (const track of streamRef.current?.getTracks() ?? []) {
      track.stop();
    }
    streamRef.current = null;
  }

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      discardRef.current = true;
      clearTimers();
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      recorderRef.current = null;
      releaseStream();
    };
  }, []);

  async function upload(blob: Blob) {
    if (!alive.current) {
      return;
    }
    setBusy(true);
    setError("");
    setSaved(null);
    try {
      const heard = await analyzeRecordedSoundbite(blob);
      if (alive.current) {
        takeRef.current = blob;
        setResult(heard);
      }
    } catch (err) {
      if (alive.current) {
        takeRef.current = null;
        setResult(null);
        setError(
          err instanceof Error ? err.message : "Could not read the recording."
        );
      }
    } finally {
      if (alive.current) {
        setBusy(false);
      }
    }
  }

  function finishRecording() {
    clearTimers();
    const recorder = recorderRef.current;
    const mime = recorder?.mimeType || chunksRef.current[0]?.type || "";
    recorderRef.current = null;
    releaseStream();
    const blob = new Blob(chunksRef.current, { type: mime });
    chunksRef.current = [];
    const discard = discardRef.current;
    discardRef.current = false;
    if (!alive.current || discard) {
      if (alive.current) {
        setRecording(false);
        setSeconds(0);
      }
      return;
    }
    setRecording(false);
    setSeconds(0);
    if (!blob.size) {
      setError("Recording was empty.");
      return;
    }
    if (!isWebm(mime)) {
      setError("This page needs a browser that records WebM Opus.");
      return;
    }
    void upload(blob);
  }

  async function start() {
    if (recording || busy || saving) {
      return;
    }
    setError("");
    setSaved(null);
    setResult(null);
    takeRef.current = null;
    if (!navigator.mediaDevices?.getUserMedia || !webmMime()) {
      setError("This page needs a browser that records WebM Opus.");
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError("Microphone permission denied or unavailable.");
      return;
    }
    if (!alive.current) {
      for (const track of stream.getTracks()) {
        track.stop();
      }
      return;
    }
    const mime = webmMime();
    const recorder = new MediaRecorder(stream, { mimeType: mime });
    chunksRef.current = [];
    streamRef.current = stream;
    recorderRef.current = recorder;
    recorder.addEventListener("dataavailable", (event) => {
      if (event.data.size) {
        chunksRef.current.push(event.data);
      }
    });
    recorder.addEventListener("stop", finishRecording);
    recorder.start();
    startedAt.current = Date.now();
    setSeconds(0);
    setRecording(true);
    tickTimer.current = window.setInterval(() => {
      setSeconds((Date.now() - startedAt.current) / 1000);
    }, 100);
    stopTimer.current = window.setTimeout(() => {
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    }, MAX_SECONDS * 1000);
  }

  function stop() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }
  }

  function cancel() {
    discardRef.current = true;
    stop();
  }

  async function save() {
    const take = takeRef.current;
    if (!take || saving || busy) {
      return;
    }
    setSaving(true);
    setError("");
    setSaved(null);
    try {
      const savedQuestion = await saveRecordedSoundbite(take, notes);
      if (alive.current) {
        takeRef.current = null;
        setResult(null);
        setNotes("");
        setSaved(savedQuestion);
      }
    } catch (err) {
      if (alive.current) {
        setError(err instanceof Error ? err.message : "Could not save the recording.");
      }
    } finally {
      if (alive.current) {
        setSaving(false);
      }
    }
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1>Record Thai Language</h1>
          <p>
            Record up to {MAX_SECONDS} seconds. Save adds the take to the{" "}
            {RECORDED_DECK_NAME} deck on the home quiz list.
          </p>
        </div>
        <div className="header-actions">
          <button
            className="link-button"
            onClick={() => navigate(`/quiz/${RECORDED_DECK_ID}`)}
          >
            Practice {RECORDED_DECK_NAME}
          </button>
          <button className="link-button" onClick={() => navigate("/")}>
            &larr; Back
          </button>
        </div>
      </header>

      <section className="question-card">
        <label className="field" htmlFor="usage-note">
          <span className="label">Notes</span>
          <textarea
            id="usage-note"
            className="text-input notes-input"
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="What this phrase means in use, and when to use it"
            maxLength={4000}
            disabled={saving}
          />
        </label>
        <div className="heard-actions">
          {recording ? (
            <>
              <button type="button" onClick={stop}>
                Stop
              </button>
              <button type="button" className="heard-cancel" onClick={cancel}>
                Cancel
              </button>
            </>
          ) : (
            <button type="button" onClick={start} disabled={busy || saving}>
              Record
            </button>
          )}
          {recording && (
            <span className="heard-timer">
              {Math.min(seconds, MAX_SECONDS).toFixed(1)}s
            </span>
          )}
          {busy && <span className="heard-timer">Reading the recording…</span>}
        </div>
        {saved && (
          <div className="success-message">
            <p>
              Saved
              {saved.answerText ? ` "${saved.answerText}"` : ""} to the{" "}
              {RECORDED_DECK_NAME} deck. It is on the home page quiz list under
              that name.
            </p>
            <button
              type="button"
              className="primary-button"
              onClick={() =>
                navigate(
                  saved.questionId
                    ? `/quiz/${RECORDED_DECK_ID}/${saved.questionId}`
                    : `/quiz/${RECORDED_DECK_ID}`
                )
              }
            >
              Practice this recording
            </button>
          </div>
        )}
        {error && <p className="breakdown-error">{error}</p>}
        {result && (
          <>
            {result.breakdown.words.length > 0 && (
              <WordBreakdown breakdown={result.breakdown} />
            )}
            <button
              className="primary-button"
              type="button"
              onClick={save}
              disabled={saving || busy}
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </>
        )}
      </section>
    </div>
  );
}

export default RecordThaiPage;
