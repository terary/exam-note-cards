import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DifficultyMoreInfo from "../components/DifficultyMoreInfo";
import HeardSoundex from "../components/HeardSoundex";
import QuizStats from "../components/QuizStats";
import WordBreakdown from "../components/WordBreakdown";
import { useAppDispatch, useAppSelector } from "../hooks";
import {
  hideAnswer,
  revealAnswer,
  resetQuiz,
  startQuiz,
  submitAnswer,
} from "../store/quizSlice";
import { fetchDeckList, fetchQuestion } from "../api/examApi";
import type { Question } from "../types";
import "../App.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

function phraseMeaning(questionText: string): string | undefined {
  const match = questionText.match(/How to say in Thai "([^"]*)"/);
  const english = match?.[1]?.trim();
  return english || undefined;
}

function QuizPage() {
  const { databaseId, questionId } = useParams<{
    databaseId: string;
    questionId?: string;
  }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const quizState = useAppSelector((state) => state.quiz);

  const [correctnessInput, setCorrectnessInput] = useState<number>(0);
  const [hasAdjustedSlider, setHasAdjustedSlider] = useState<boolean>(false);
  const [userAnswerInput, setUserAnswerInput] = useState<string>("");
  const [answerNotes, setAnswerNotes] = useState<string>("");
  const [specificQuestion, setSpecificQuestion] = useState<Question | null>(
    null
  );
  const [loadingSpecificQuestion, setLoadingSpecificQuestion] =
    useState<boolean>(false);
  const [specificQuestionError, setSpecificQuestionError] = useState<
    string | null
  >(null);
  const [advancing, setAdvancing] = useState(false);
  const promptAudioRef = useRef<HTMLAudioElement>(null);
  const replyAudioRef = useRef<HTMLAudioElement>(null);

  // Handle loading a specific question by ID
  useEffect(() => {
    if (!databaseId || !questionId) {
      // Clear specific question state when questionId is removed
      setSpecificQuestion(null);
      setSpecificQuestionError(null);
      return;
    }

    // TypeScript narrowing - we know both are defined at this point
    const dbId = databaseId;
    const qId = questionId;

    // If we already have this question loaded and it matches, don't reload
    if (specificQuestion?.questionId === questionId) return;

    async function loadSpecificQuestion() {
      setLoadingSpecificQuestion(true);
      setSpecificQuestionError(null);
      try {
        // Ensure we have database info and session for stats/recording
        // Initialize quiz state if not already initialized for this database
        if (
          quizState.status !== "loading" &&
          (!quizState.databaseId ||
            quizState.databaseId !== dbId ||
            quizState.status === "idle")
        ) {
          dispatch(startQuiz({ databaseId: dbId }));
        }

        // Fetch the specific question
        const question = await fetchQuestion(qId);
        setSpecificQuestion(question);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to load question";
        setSpecificQuestionError(message);
      } finally {
        setLoadingSpecificQuestion(false);
      }
    }

    loadSpecificQuestion();
  }, [
    databaseId,
    questionId,
    specificQuestion?.questionId,
    quizState.databaseId,
    quizState.status,
    dispatch,
  ]);

  // Handle normal quiz flow (no specific questionId)
  useEffect(() => {
    if (!databaseId || questionId) return; // Skip if questionId is provided

    if (quizState.status === "idle" || quizState.databaseId !== databaseId) {
      dispatch(startQuiz({ databaseId }));
    }
  }, [
    databaseId,
    questionId,
    quizState.status,
    quizState.databaseId,
    dispatch,
  ]);

  // Clear all input state whenever question changes
  // Don't restore previous answers - each question should start fresh
  useEffect(() => {
    // Reset all inputs when question changes
    setUserAnswerInput("");
    setAnswerNotes("");
    setCorrectnessInput(0);
    setHasAdjustedSlider(false);
    if (questionId) {
      // A card picked from the list always starts with its answer hidden.
      dispatch(hideAnswer());
    }
  }, [
    dispatch,
    quizState.currentQuestion?.questionId,
    questionId,
    quizState.submissionCount,
  ]);

  useEffect(() => {
    if (quizState.status === "error") {
      navigate("/");
    }
  }, [quizState.status, navigate]);

  const isPronunciation = databaseId === "database-thai-pronunciation";
  const isConversation = databaseId === "database-thai-conversations";
  const isPhrase = databaseId === "database-thai-phrases";
  const isDifficulty = databaseId === "database-thai-difficulty";

  const currentQuestion = questionId
    ? specificQuestion
    : quizState.currentQuestion;
  const answerRevealed = quizState.answerRevealed;

  if (!databaseId) {
    return (
      <div className="page-container">
        <p>Missing database ID. Returning to list.</p>
        <button onClick={() => navigate("/")}>Back to databases</button>
      </div>
    );
  }

  const correctnessAverage =
    quizState.questionsAnswered > 0
      ? Math.round(
          (quizState.correctnessSum / quizState.questionsAnswered) * 100
        ) / 100
      : 0;

  const handleRevealAnswer = () => {
    promptAudioRef.current?.pause();
    const reply = replyAudioRef.current;
    if (reply) {
      reply.currentTime = 0;
      void reply.play().catch(() => undefined);
    }
    dispatch(revealAnswer());
  };

  const handleSubmitAnswer = async () => {
    if (!databaseId || advancing) return;
    setAdvancing(true);
    try {
      const result = await dispatch(
        submitAnswer({
          correctnessPercentage: correctnessInput,
          userAnswerText: userAnswerInput,
          answerNotes: answerNotes,
          question: questionId ? (specificQuestion ?? undefined) : undefined,
        })
      );
      if (!questionId || !submitAnswer.fulfilled.match(result)) {
        return;
      }

      let orderedIds = quizState.questions.map((question) => question.questionId);
      if (!orderedIds.length) {
        const deck = await fetchDeckList(databaseId);
        orderedIds = deck.items.map((item) => item.questionId);
      }
      const index = orderedIds.indexOf(questionId);
      const nextId = index >= 0 ? orderedIds[index + 1] : undefined;
      if (nextId) {
        navigate(`/quiz/${databaseId}/${nextId}`);
      } else {
        navigate(`/list/${databaseId}`);
      }
    } finally {
      setAdvancing(false);
    }
  };

  const handleBackToDatabases = () => {
    dispatch(resetQuiz());
    navigate("/");
  };

  const handleBackToList = () => {
    navigate(`/list/${databaseId}`);
  };

  const isLoading = questionId
    ? loadingSpecificQuestion
    : quizState.status === "loading";

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Quiz Session</h1>
        {questionId ? (
          <button className="link-button" onClick={handleBackToList}>
            &larr; Back to list
          </button>
        ) : (
          <button className="link-button" onClick={handleBackToDatabases}>
            &larr; Back to databases
          </button>
        )}
      </header>

      {quizState.error && quizState.status === "ready" && (
        <div className="error-message">
          <p>{quizState.error}</p>
        </div>
      )}

      <QuizStats
        databaseName={quizState.databaseName}
        questionsAsked={quizState.questionsAsked}
        questionsAnswered={quizState.questionsAnswered}
        correctnessAverage={correctnessAverage}
      />

      {isLoading && <p>Loading quiz...</p>}

      {specificQuestionError && (
        <div className="error-message">
          <p>{specificQuestionError}</p>
          <button onClick={handleBackToDatabases}>Back to databases</button>
        </div>
      )}

      {!isLoading && !currentQuestion && !specificQuestionError && (
        <div className="info-message">
          <p>No questions available in this quiz.</p>
          <button onClick={handleBackToDatabases}>Choose another quiz</button>
        </div>
      )}

      {!isLoading && currentQuestion && (
        <section className="question-card">
          <h2>
            Question
            {currentQuestion.questionId
              ? ` (questionId: ${currentQuestion.questionId})`
              : " (questionId: missing)"}
          </h2>
          {isConversation && (
            <p className="hint">
              This line is what you hear. Say the reply, then reveal it to hear that line too.
            </p>
          )}
          <div className="question-text markdown-body">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSanitize]}
            >
              {currentQuestion.questionText}
            </ReactMarkdown>
          </div>

          {currentQuestion.questionAudio && (
            <audio
              ref={promptAudioRef}
              key={currentQuestion.questionId}
              className="question-audio"
              controls
              autoPlay={Boolean(currentQuestion.answerAudio)}
              preload="auto"
              src={currentQuestion.questionAudio}
            >
              Your browser cannot play this audio.
            </audio>
          )}

          {(isConversation || isPhrase) && currentQuestion.wordBreakdown && (
            <WordBreakdown
              breakdown={currentQuestion.wordBreakdown}
              usageNote={currentQuestion.usageNote}
              meaning={
                isPhrase
                  ? phraseMeaning(currentQuestion.questionText)
                  : currentQuestion.wordBreakdown.meaning ||
                    currentQuestion.questionMeaning
              }
            />
          )}

          {isDifficulty && currentQuestion.wordBreakdown && (
            <DifficultyMoreInfo
              breakdown={currentQuestion.wordBreakdown}
              usageNote={currentQuestion.usageNote}
            />
          )}

          {!isDifficulty &&
          !isConversation &&
          currentQuestion.questionAudio &&
          currentQuestion.wordBreakdown ? (
            <WordBreakdown
              breakdown={currentQuestion.wordBreakdown}
              answerText={currentQuestion.answerText}
              usageNote={currentQuestion.usageNote}
              prompt={isPronunciation}
              heard={
                <HeardSoundex
                  key={currentQuestion.questionId}
                  expected={currentQuestion.wordBreakdown.words}
                />
              }
            />
          ) : (
            !isDifficulty &&
            !isConversation &&
            currentQuestion.wordBreakdown && (
              <HeardSoundex
                key={currentQuestion.questionId}
                expected={currentQuestion.wordBreakdown.words}
              />
            )
          )}

          <div className="correctness-section">
            <label htmlFor="user-answer-input" className="label">
              Your answer
            </label>
            <textarea
              id="user-answer-input"
              className="text-input"
              rows={4}
              value={userAnswerInput}
              onChange={(event) => setUserAnswerInput(event.target.value)}
              placeholder={
                isConversation
                  ? "Write the reply before you reveal it"
                  : "Write your answer before revealing the official solution"
              }
            />
          </div>

          {!answerRevealed && (
            <button className="primary-button" onClick={handleRevealAnswer}>
              See answer
            </button>
          )}

          {(answerRevealed || currentQuestion.answerAudio) && (
            <>
              {answerRevealed && !isPronunciation && (
                <div className="answer-section">
                  <h3>Answer</h3>
                  <div className="answer-text markdown-body">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeSanitize]}
                    >
                      {currentQuestion.answerText}
                    </ReactMarkdown>
                  </div>
                  {isConversation && currentQuestion.answerBreakdown && (
                    <WordBreakdown
                      breakdown={currentQuestion.answerBreakdown}
                      meaning={
                        currentQuestion.answerBreakdown.meaning ||
                        currentQuestion.answerMeaning
                      }
                    />
                  )}
                </div>
              )}

              {currentQuestion.answerAudio && (
                <audio
                  ref={replyAudioRef}
                  key={`${currentQuestion.questionId}-reply`}
                  className="question-audio"
                  controls
                  hidden={!answerRevealed}
                  preload="auto"
                  src={currentQuestion.answerAudio}
                >
                  Your browser cannot play this audio.
                </audio>
              )}

              {answerRevealed && (
                <>
                  <div className="correctness-section">
                    <label htmlFor="correctness-input" className="label">
                      How close were you? ({correctnessInput}%)
                    </label>
                    <input
                      id="correctness-input"
                      type="range"
                      min={-1}
                      max={100}
                      value={correctnessInput}
                      onChange={(event) => {
                        setCorrectnessInput(Number(event.target.value));
                        setHasAdjustedSlider(true);
                      }}
                    />
                    <div className="slider-values">
                      <span>-1%</span>
                      <span>100%</span>
                    </div>
                  </div>

                  <div className="correctness-section">
                    <label htmlFor="answer-notes-input" className="label">
                      Answer Notes
                    </label>
                    <textarea
                      id="answer-notes-input"
                      className="text-input"
                      rows={4}
                      value={answerNotes}
                      onChange={(event) => setAnswerNotes(event.target.value)}
                      placeholder="Add notes about your answer or the solution"
                    />
                  </div>

                  <button
                    className="primary-button"
                    onClick={handleSubmitAnswer}
                    disabled={!hasAdjustedSlider || advancing}
                  >
                    {advancing ? "Saving..." : "Record & Next"}
                  </button>
                </>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}

export default QuizPage;
