import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  compareSoundex,
  postHeardSoundex,
  type HeardSoundexResponse,
} from "../heardSoundex";
import type { ThaiWordBreakdown } from "../types";

const MAX_SECONDS = 5;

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

function HeardSoundex({
  expected,
  children,
}: {
  expected: ThaiWordBreakdown[];
  children?: ReactNode;
}) {
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState<HeardSoundexResponse | null>(null);
  const alive = useRef(true);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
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
    try {
      const heard = await postHeardSoundex(blob);
      if (alive.current) {
        setResult(heard);
      }
    } catch (err) {
      if (alive.current) {
        setResult(null);
        setError(
          err instanceof Error ? err.message : "Could not read the recording.",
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
    if (recording || busy) {
      return;
    }
    setError("");
    setResult(null);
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

  const rows = result ? compareSoundex(expected, result.words) : [];
  const syllables = rows.flatMap((row) => row.syllables);
  const matched = syllables.filter((syllable) => syllable.match).length;

  return (
    <section className="heard-soundex">
      <h3>What you said</h3>
      <p className="heard-note">
        Record up to {MAX_SECONDS} seconds. The codes are compared with the
        expected soundex on this card.
      </p>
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
          <button type="button" onClick={start} disabled={busy}>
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
      {error && <p className="breakdown-error">{error}</p>}
      {children}
      {result && (
        <div className="heard-result">
          <p>
            {result.transcript
              ? `Heard: ${result.transcript}`
              : result.message || "No speech recognized."}
          </p>
          {syllables.length > 0 && (
            <p>
              {matched} of {syllables.length} syllables match all three codes.
            </p>
          )}
          {rows.map((row, index) => (
            <section key={index} className="heard-word">
              <p>
                <span className="breakdown-label">Expected </span>
                {row.expectedWord ?? "missing"}
                <span className="breakdown-label"> Heard </span>
                {row.heardWord ?? "missing"}
              </p>
              {row.syllables.map((syllable, syllableIndex) => (
                <table key={syllableIndex} className="heard-table">
                  <thead>
                    <tr>
                      <th></th>
                      <th>expected</th>
                      <th>heard</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th>syllable</th>
                      <td>{syllable.expectedText ?? "missing"}</td>
                      <td
                        className={
                          syllable.expectedText !== null &&
                          syllable.expectedText === syllable.heardText
                            ? "heard-match"
                            : "heard-miss"
                        }
                      >
                        {syllable.heardText ?? "missing"}
                      </td>
                    </tr>
                    <tr>
                      <th>romanization</th>
                      <td>
                        {syllable.expectedReading ? (
                          <span
                            className={
                              syllable.expectedTone
                                ? `tone tone-${syllable.expectedTone}`
                                : undefined
                            }
                          >
                            {syllable.expectedReading}
                          </span>
                        ) : (
                          "missing"
                        )}
                      </td>
                      <td
                        className={
                          syllable.expectedReading &&
                          syllable.expectedReading === syllable.heardReading
                            ? "heard-match"
                            : syllable.expectedReading || syllable.heardReading
                              ? "heard-miss"
                              : undefined
                        }
                      >
                        {syllable.heardReading ?? "missing"}
                      </td>
                    </tr>
                    {syllable.codes.map((code) => (
                      <tr key={code.engine}>
                        <th>{code.engine}</th>
                        <td>{code.expectedCode || "—"}</td>
                        <td className={code.match ? "heard-match" : "heard-miss"}>
                          {code.heardCode || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}
            </section>
          ))}
        </div>
      )}
    </section>
  );
}

export default HeardSoundex;
