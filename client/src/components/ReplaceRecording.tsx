import { useEffect, useRef, useState } from "react";

const MAX_SECONDS = 15;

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

function ReplaceRecording({
  label,
  currentSrc,
  previewSrc,
  disabled = false,
  onTake,
}: {
  label: string;
  currentSrc?: string;
  previewSrc?: string;
  disabled?: boolean;
  onTake: (take: Blob) => void;
}) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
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
    onTake(blob);
  }

  async function start() {
    if (recording || disabled) {
      return;
    }
    setError("");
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

  const playSrc = previewSrc || currentSrc;

  return (
    <div className="field replace-recording">
      <span className="label">{label}</span>
      {playSrc && (
        <audio
          key={playSrc}
          className="question-audio"
          controls
          preload="none"
          src={playSrc}
        >
          Your browser cannot play this audio.
        </audio>
      )}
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
          <button type="button" onClick={start} disabled={disabled}>
            {currentSrc || previewSrc ? "Record new take" : "Record"}
          </button>
        )}
        {recording && (
          <span className="heard-timer">
            {Math.min(seconds, MAX_SECONDS).toFixed(1)}s
          </span>
        )}
      </div>
      {previewSrc && <p className="hint">New recording ready to save.</p>}
      {error && <p className="breakdown-error">{error}</p>}
    </div>
  );
}

export default ReplaceRecording;
