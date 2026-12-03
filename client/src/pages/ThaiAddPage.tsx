import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import HeardSoundex from "../components/HeardSoundex";
import {
  createThaiConversation,
  createThaiPhrase,
  createThaiSoundbite,
  fetchThaiConversations,
  fetchThaiSoundbites,
  replaceThaiConversationAudio,
  replaceThaiSoundbiteAudio,
} from "../api/examApi";
import type { Question } from "../types";
import "../App.css";

function isM4aFile(file: File): boolean {
  const name = file.name.toLowerCase();
  return (
    name.endsWith(".m4a") ||
    file.type === "audio/mp4" ||
    file.type === "audio/x-m4a" ||
    file.type === "audio/m4a" ||
    file.type === "audio/aac"
  );
}

function thaiPreview(answerText: string): string {
  const line = answerText.split("\n").find((part) => part.trim());
  return line?.trim() || answerText;
}

function ThaiAddPage() {
  const navigate = useNavigate();

  const [english, setEnglish] = useState("");
  const [thai, setThai] = useState("");
  const [phonetic, setPhonetic] = useState("");
  const [romanization, setRomanization] = useState("");
  const [phraseSaving, setPhraseSaving] = useState(false);
  const [phraseMessage, setPhraseMessage] = useState("");
  const [phraseError, setPhraseError] = useState("");

  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("");
  const [promptAudio, setPromptAudio] = useState<File | null>(null);
  const [replyAudio, setReplyAudio] = useState<File | null>(null);
  const [promptAudioKey, setPromptAudioKey] = useState(0);
  const [replyAudioKey, setReplyAudioKey] = useState(0);
  const [conversationSaving, setConversationSaving] = useState(false);
  const [conversationMessage, setConversationMessage] = useState("");
  const [conversationError, setConversationError] = useState("");
  const [conversations, setConversations] = useState<Question[]>([]);
  const [conversationListError, setConversationListError] = useState("");

  const [biteThai, setBiteThai] = useState("");
  const [gloss, setGloss] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioInputKey, setAudioInputKey] = useState(0);
  const [biteSaving, setBiteSaving] = useState(false);
  const [biteMessage, setBiteMessage] = useState("");
  const [biteError, setBiteError] = useState("");

  const [soundbites, setSoundbites] = useState<Question[]>([]);
  const [listError, setListError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchThaiSoundbites()
      .then((items) => {
        if (!cancelled) {
          setSoundbites(items);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          const message =
            error instanceof Error ? error.message : "Failed to load sound bites";
          setListError(message);
        }
      });
    fetchThaiConversations()
      .then((items) => {
        if (!cancelled) {
          setConversations(items);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          const message =
            error instanceof Error
              ? error.message
              : "Failed to load conversations";
          setConversationListError(message);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePhraseSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setPhraseMessage("");
    setPhraseError("");
    if (!english.trim() || !thai.trim()) {
      setPhraseError("English and Thai script are required");
      return;
    }
    setPhraseSaving(true);
    try {
      await createThaiPhrase({
        english,
        thai,
        phonetic,
        romanization,
      });
      setEnglish("");
      setThai("");
      setPhonetic("");
      setRomanization("");
      setPhraseMessage("Added a card to Thai Phrases.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to add the phrase";
      setPhraseError(message);
    } finally {
      setPhraseSaving(false);
    }
  };

  const handleConversationSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setConversationMessage("");
    setConversationError("");
    if (!prompt.trim() || !reply.trim()) {
      setConversationError("Prompt and reply Thai are required");
      return;
    }
    if (!promptAudio || !replyAudio) {
      setConversationError("Choose an M4A for the prompt and an M4A for the reply");
      return;
    }
    if (!isM4aFile(promptAudio) || !isM4aFile(replyAudio)) {
      setConversationError("Both files must be M4A");
      return;
    }
    setConversationSaving(true);
    try {
      const created = await createThaiConversation({
        prompt,
        reply,
        promptAudio,
        replyAudio,
      });
      setConversations((current) => [created, ...current]);
      setPrompt("");
      setReply("");
      setPromptAudio(null);
      setReplyAudio(null);
      setPromptAudioKey((key) => key + 1);
      setReplyAudioKey((key) => key + 1);
      setConversationMessage("Added a card to Thai Conversations.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to add the conversation";
      setConversationError(message);
    } finally {
      setConversationSaving(false);
    }
  };

  const handleConversationReplaced = (updated: Question) => {
    setConversations((current) =>
      current.map((item) =>
        item.questionId === updated.questionId ? updated : item
      )
    );
  };

  const handleSoundbiteSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBiteMessage("");
    setBiteError("");
    if (!biteThai.trim()) {
      setBiteError("Thai script is required");
      return;
    }
    if (!audioFile) {
      setBiteError("Choose an M4A file");
      return;
    }
    if (!isM4aFile(audioFile)) {
      setBiteError("File must be an M4A");
      return;
    }
    setBiteSaving(true);
    try {
      const created = await createThaiSoundbite({
        thai: biteThai,
        englishGloss: gloss,
        audio: audioFile,
      });
      setSoundbites((current) => [created, ...current]);
      setBiteThai("");
      setGloss("");
      setAudioFile(null);
      setAudioInputKey((key) => key + 1);
      setBiteMessage("Added a sound bite.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to add the sound bite";
      setBiteError(message);
    } finally {
      setBiteSaving(false);
    }
  };

  const handleReplaced = (updated: Question) => {
    setSoundbites((current) =>
      current.map((item) =>
        item.questionId === updated.questionId ? updated : item
      )
    );
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1>Add Thai cards</h1>
          <p>Each save is ready in the next quiz. Scores you already recorded stay put.</p>
        </div>
        <button className="link-button" onClick={() => navigate("/")}>
          &larr; Back
        </button>
      </header>

      <div className="thai-stack">
        <form className="question-card" onSubmit={handlePhraseSubmit}>
          <h2>Phrase</h2>
          <p className="hint">
            One card. The question shows the English phrase and the phonetic spelling. The answer is the Thai script, then the romanization.
          </p>
          {phraseMessage && <p className="success-message">{phraseMessage}</p>}
          {phraseError && <p className="error-message">{phraseError}</p>}
          <label className="field">
            <span className="label">English</span>
            <input
              className="line-input"
              value={english}
              onChange={(event) => setEnglish(event.target.value)}
              autoComplete="off"
            />
          </label>
          <label className="field">
            <span className="label">Thai script</span>
            <input
              className="line-input"
              value={thai}
              onChange={(event) => setThai(event.target.value)}
              autoComplete="off"
            />
          </label>
          <label className="field">
            <span className="label">Phonetic spelling</span>
            <input
              className="line-input"
              value={phonetic}
              onChange={(event) => setPhonetic(event.target.value)}
              autoComplete="off"
            />
          </label>
          <label className="field">
            <span className="label">Romanization</span>
            <input
              className="line-input"
              value={romanization}
              onChange={(event) => setRomanization(event.target.value)}
              autoComplete="off"
            />
          </label>
          <button className="primary-button" type="submit" disabled={phraseSaving}>
            {phraseSaving ? "Saving..." : "Add phrase"}
          </button>
        </form>

        <section className="question-card">
          <h2>Conversation</h2>
          <p className="hint">
            Two Thai lines, each with a clip. The quiz plays the first line as the question, then the second line as the answer.
          </p>
          <form className="thai-form" onSubmit={handleConversationSubmit}>
            {conversationMessage && (
              <p className="success-message">{conversationMessage}</p>
            )}
            {conversationError && (
              <p className="error-message">{conversationError}</p>
            )}
            <label className="field">
              <span className="label">Prompt, Thai script</span>
              <input
                className="line-input"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                autoComplete="off"
              />
            </label>
            <label className="field">
              <span className="label">Prompt M4A</span>
              <input
                key={promptAudioKey}
                type="file"
                accept="audio/mp4,audio/x-m4a,.m4a"
                onChange={(event) => setPromptAudio(event.target.files?.[0] ?? null)}
              />
            </label>
            <label className="field">
              <span className="label">Reply, Thai script</span>
              <input
                className="line-input"
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                autoComplete="off"
              />
            </label>
            <label className="field">
              <span className="label">Reply M4A</span>
              <input
                key={replyAudioKey}
                type="file"
                accept="audio/mp4,audio/x-m4a,.m4a"
                onChange={(event) => setReplyAudio(event.target.files?.[0] ?? null)}
              />
            </label>
            <button className="primary-button" type="submit" disabled={conversationSaving}>
              {conversationSaving ? "Saving..." : "Add conversation"}
            </button>
          </form>

          <h3>Saved conversations</h3>
          {conversationListError && (
            <p className="error-message">{conversationListError}</p>
          )}
          {conversations.length === 0 && !conversationListError && (
            <p className="hint">No conversations yet.</p>
          )}
          <div className="soundbite-list">
            {conversations.map((question) => (
              <ConversationRow
                key={`${question.questionId}-${question.questionAudio ?? ""}-${question.answerAudio ?? ""}`}
                question={question}
                onReplaced={handleConversationReplaced}
              />
            ))}
          </div>
        </section>

        <section className="question-card">
          <h2>Sound bite</h2>
          <p className="hint">
            Upload an M4A. The question plays the clip. The answer is the Thai script of what was said.
          </p>
          <form className="thai-form" onSubmit={handleSoundbiteSubmit}>
            {biteMessage && <p className="success-message">{biteMessage}</p>}
            {biteError && <p className="error-message">{biteError}</p>}
            <label className="field">
              <span className="label">M4A</span>
              <input
                key={audioInputKey}
                type="file"
                accept="audio/mp4,audio/x-m4a,.m4a"
                onChange={(event) => setAudioFile(event.target.files?.[0] ?? null)}
              />
            </label>
            <label className="field">
              <span className="label">Thai script</span>
              <input
                className="line-input"
                value={biteThai}
                onChange={(event) => setBiteThai(event.target.value)}
                autoComplete="off"
              />
            </label>
            <label className="field">
              <span className="label">English gloss</span>
              <input
                className="line-input"
                value={gloss}
                onChange={(event) => setGloss(event.target.value)}
                autoComplete="off"
              />
            </label>
            <button className="primary-button" type="submit" disabled={biteSaving}>
              {biteSaving ? "Saving..." : "Add sound bite"}
            </button>
          </form>

          <h3>Saved sound bites</h3>
          {listError && <p className="error-message">{listError}</p>}
          {soundbites.length === 0 && !listError && (
            <p className="hint">No sound bites yet.</p>
          )}
          <div className="soundbite-list">
            {soundbites.map((question) => (
              <SoundbiteRow
                key={`${question.questionId}-${question.questionAudio ?? ""}`}
                question={question}
                onReplaced={handleReplaced}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function ConversationRow({
  question,
  onReplaced,
}: {
  question: Question;
  onReplaced: (question: Question) => void;
}) {
  return (
    <div className="soundbite-row">
      <div className="field">
        <span className="label">Prompt</span>
        <strong>{thaiPreview(question.questionText)}</strong>
      </div>
      {question.questionAudio && (
        <audio
          className="question-audio"
          controls
          preload="none"
          src={question.questionAudio}
        />
      )}
      <ReplaceAudio
        questionId={question.questionId}
        side="prompt"
        onReplaced={onReplaced}
      />
      <div className="field">
        <span className="label">Reply</span>
        <strong>{thaiPreview(question.answerText)}</strong>
      </div>
      {question.answerAudio && (
        <audio
          className="question-audio"
          controls
          preload="none"
          src={question.answerAudio}
        />
      )}
      <ReplaceAudio
        questionId={question.questionId}
        side="reply"
        onReplaced={onReplaced}
      />
    </div>
  );
}

function ReplaceAudio({
  questionId,
  side,
  onReplaced,
}: {
  questionId: string;
  side: "prompt" | "reply";
  onReplaced: (question: Question) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [inputKey, setInputKey] = useState(0);

  const handleReplace = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!file) {
      setError("Choose an M4A file");
      return;
    }
    if (!isM4aFile(file)) {
      setError("File must be an M4A");
      return;
    }
    setSaving(true);
    try {
      const updated = await replaceThaiConversationAudio(questionId, side, file);
      onReplaced(updated);
      setFile(null);
      setInputKey((key) => key + 1);
    } catch (replaceError) {
      const message =
        replaceError instanceof Error
          ? replaceError.message
          : "Failed to replace the audio";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const label = side === "prompt" ? "Replace prompt M4A" : "Replace reply M4A";

  return (
    <form className="thai-form" onSubmit={handleReplace}>
      <label className="field">
        <span className="label">{label}</span>
        <input
          key={inputKey}
          type="file"
          accept="audio/mp4,audio/x-m4a,.m4a"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
      </label>
      {error && <p className="error-message">{error}</p>}
      <button className="table-button" type="submit" disabled={saving || !file}>
        {saving ? "Replacing..." : "Replace audio"}
      </button>
    </form>
  );
}

function SoundbiteRow({
  question,
  onReplaced,
}: {
  question: Question;
  onReplaced: (question: Question) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [inputKey, setInputKey] = useState(0);

  const handleReplace = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!file) {
      setError("Choose an M4A file");
      return;
    }
    if (!isM4aFile(file)) {
      setError("File must be an M4A");
      return;
    }
    setSaving(true);
    try {
      const updated = await replaceThaiSoundbiteAudio(question.questionId, file);
      onReplaced(updated);
      setFile(null);
      setInputKey((key) => key + 1);
    } catch (replaceError) {
      const message =
        replaceError instanceof Error
          ? replaceError.message
          : "Failed to replace the audio";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="soundbite-row" onSubmit={handleReplace}>
      <strong>{thaiPreview(question.answerText)}</strong>
      {question.questionAudio && (
        <audio
          className="question-audio"
          controls
          preload="none"
          src={question.questionAudio}
        />
      )}
      {question.wordBreakdown && question.wordBreakdown.words.length > 0 && (
        <HeardSoundex
          key={question.questionId}
          expected={question.wordBreakdown.words}
        />
      )}
      <label className="field">
        <span className="label">Replace M4A</span>
        <input
          key={inputKey}
          type="file"
          accept="audio/mp4,audio/x-m4a,.m4a"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
      </label>
      {error && <p className="error-message">{error}</p>}
      <button className="table-button" type="submit" disabled={saving || !file}>
        {saving ? "Replacing..." : "Replace audio"}
      </button>
    </form>
  );
}

export default ThaiAddPage;
