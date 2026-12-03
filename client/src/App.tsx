import { useEffect, useState } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import DatabaseListPage from "./pages/DatabaseListPage";
import DeckListPage from "./pages/DeckListPage";
import QuizPage from "./pages/QuizPage";
import WriteUpPage from "./pages/WriteUpPage";
import QuestionManagerPage from "./pages/QuestionManagerPage";
import QuestionListPage from "./pages/QuestionListPage";
import ThaiAddPage from "./pages/ThaiAddPage";
import RecordThaiPage from "./pages/RecordThaiPage";
import LoginPage from "./pages/LoginPage";
import "./App.css";

function RequireAuth() {
  const [status, setStatus] = useState<"loading" | "in" | "out">("loading");

  useEffect(() => {
    let cancelled = false;
    fetch("/auth/me")
      .then((response) => {
        if (!cancelled) {
          setStatus(response.ok ? "in" : "out");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("out");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === "loading") {
    return null;
  }
  if (status === "out") {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/" element={<DatabaseListPage />} />
        <Route path="/list/:databaseId" element={<DeckListPage />} />
        <Route path="/quiz/:databaseId/:questionId?" element={<QuizPage />} />
        <Route path="/write-up-notes/:writeUpId" element={<WriteUpPage />} />
        <Route path="/thai" element={<ThaiAddPage />} />
        <Route path="/thai/record" element={<RecordThaiPage />} />
        <Route path="/question-manager" element={<QuestionManagerPage />} />
        <Route path="/question-manager/:databaseId" element={<QuestionManagerPage />} />
        <Route path="/question-manager/:databaseId/questions/:questionId?" element={<QuestionListPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
