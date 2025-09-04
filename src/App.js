import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import questionsData from "./questions.json";

function App() {
  const [questions, setQuestions] = useState([]);
  const [questionTimers, setQuestionTimers] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [start, setStart] = useState(false);
  const [difficulty, setDifficulty] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  // ✅ Restart Quiz
  const restartQuiz = useCallback(() => {
    setQuestions([]);
    setQuestionTimers([]);
    setUserAnswers([]);
    setCurrentQ(0);
    setDifficulty("");
    setStart(false);
    setShowResult(false);
    setScore(0);
  }, []);

  // ✅ Start Quiz
  const startQuiz = useCallback(() => {
    if (!difficulty) return;
    const qs = questionsData[difficulty] || [];
    setQuestions(qs);

    // Initialize timers (30s default, or use q.time if available)
    const initTimers = qs.map((q) =>
      q.time && Number.isInteger(q.time) ? q.time : 30
    );
    setQuestionTimers(initTimers);

    setUserAnswers(Array(qs.length).fill(null));
    setCurrentQ(0);
    setShowResult(false);
    setScore(0);
    setStart(true);
  }, [difficulty]);

  // ✅ Save Answer
  const handleAnswerSelect = useCallback(
    (opt) => {
      setUserAnswers((prev) => {
        const copy = [...prev];
        copy[currentQ] = {
          question: questions[currentQ].question,
          selected: opt,
          correct: questions[currentQ].answer,
        };
        return copy;
      });
    },
    [currentQ, questions]
  );

  // ✅ Submit Quiz
  const handleSubmit = useCallback(() => {
    const finalScore = (userAnswers || []).filter(
      (ans) => ans && ans.selected === ans.correct
    ).length;
    setScore(finalScore);
    setShowResult(true);
  }, [userAnswers]);

  // ✅ Navigation
  const goNext = useCallback(() => {
    if (currentQ < questions.length - 1) {
      setCurrentQ((p) => p + 1);
    }
  }, [currentQ, questions.length]);

  const goBack = useCallback(() => {
    if (currentQ > 0) {
      setCurrentQ((p) => p - 1);
    }
  }, [currentQ]);

  // ✅ Timer Effect (per-question)
  useEffect(() => {
    if (!start || showResult || questions.length === 0) return;

    const remaining = questionTimers[currentQ];
    if (remaining === undefined) return;

    if (remaining <= 0) {
      setUserAnswers((prev) => {
        const copy = [...prev];
        if (!copy[currentQ]) {
          copy[currentQ] = {
            question: questions[currentQ].question,
            selected: "No Answer",
            correct: questions[currentQ].answer,
          };
        }
        return copy;
      });

      if (currentQ < questions.length - 1) {
        setCurrentQ((prev) => prev + 1);
      } else {
        setUserAnswers((prev) => {
          const copy = [...prev];
          if (!copy[currentQ]) {
            copy[currentQ] = {
              question: questions[currentQ].question,
              selected: "No Answer",
              correct: questions[currentQ].answer,
            };
          }
          const finalScore = copy.filter(
            (a) => a && a.selected === a.correct
          ).length;
          setScore(finalScore);
          setShowResult(true);
          return copy;
        });
      }
      return;
    }

    const timerId = setTimeout(() => {
      setQuestionTimers((prev) => {
        const copy = [...prev];
        copy[currentQ] = Math.max(0, (copy[currentQ] || 0) - 1);
        return copy;
      });
    }, 1000);

    return () => clearTimeout(timerId);
  }, [questionTimers, currentQ, start, showResult, questions]);

  // ✅ Keyboard Navigation
  useEffect(() => {
    if (!start || showResult || questions.length === 0) return;

    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") {
        goNext();
      } else if (e.key === "ArrowLeft") {
        goBack();
      } else if (["1", "2", "3", "4"].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (questions[currentQ]?.options[idx]) {
          handleAnswerSelect(questions[currentQ].options[idx]);
        }
      } else if (e.key === "Enter") {
        if (currentQ === questions.length - 1) {
          handleSubmit();
        } else {
          goNext();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    start,
    showResult,
    currentQ,
    questions,
    goNext,
    goBack,
    handleAnswerSelect,
    handleSubmit,
  ]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-4">
      <div className="bg-white shadow-xl rounded-2xl w-full max-w-2xl p-8">
        <h1 className="text-3xl font-bold text-center mb-6 text-indigo-600">
          🎯 Quiz App
        </h1>

        {/* Start Screen */}
        {!start ? (
          <div className="text-center">
            <p className="mb-6 text-lg text-gray-600">
              Choose your difficulty and test your knowledge!
            </p>
            <div className="flex justify-center gap-4 mb-6">
              {["easy", "medium", "hard"].map((level) => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`px-4 py-2 rounded-lg border ${
                    difficulty === level
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={startQuiz}
              disabled={!difficulty}
              className={`px-8 py-3 rounded-lg text-lg ${
                difficulty
                  ? "bg-indigo-600 text-white hover:bg-indigo-700"
                  : "bg-gray-300 text-gray-600 cursor-not-allowed"
              }`}
            >
              Start Quiz
            </motion.button>
          </div>
        ) : showResult ? (
          // Results Screen
          <div className="text-center">
            <h2 className="text-2xl font-semibold mb-4">
              Final Score: {score}/{questions.length}
            </h2>
            <ul className="text-left space-y-4 max-h-80 overflow-y-auto">
              {userAnswers.map((ans, idx) => (
                <li key={idx} className="p-4 border rounded-lg bg-gray-50">
                  <strong>
                    Q{idx + 1}: {ans?.question}
                  </strong>
                  <p>
                    Your Answer:{" "}
                    <span
                      className={
                        ans?.selected === ans?.correct
                          ? "text-green-600 font-semibold"
                          : "text-red-600 font-semibold"
                      }
                    >
                      {ans?.selected || "No Answer"}
                    </span>
                  </p>
                  <p>
                    Correct Answer:{" "}
                    <span className="text-indigo-600 font-bold">
                      {ans?.correct}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={restartQuiz}
              className="mt-6 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              Restart Quiz
            </motion.button>
          </div>
        ) : (
          // Quiz Screen
          <div>
            <div className="flex justify-between mb-2">
              <p>
                Question {currentQ + 1} of {questions.length}
              </p>
              <p className="font-semibold text-red-500">
                ⏳ {questionTimers[currentQ] ?? 0}s
              </p>
            </div>
            <div className="w-full bg-gray-200 h-3 rounded-full mb-6">
              <div
                style={{
                  width: `${((currentQ + 1) / questions.length) * 100}%`,
                }}
                className="bg-green-500 h-3 rounded-full transition-all"
              />
            </div>
            <h2 className="text-xl font-semibold mb-6">
              {questions[currentQ].question}
            </h2>
            <div className="grid gap-3 mb-6">
              {questions[currentQ].options.map((opt, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(opt)}
                  className={`py-3 px-4 rounded-lg border transition ${
                    userAnswers[currentQ]?.selected === opt
                      ? "bg-indigo-600 text-white border-indigo-700"
                      : "bg-indigo-50 hover:bg-indigo-100 border-indigo-300"
                  }`}
                >
                  {index + 1}. {opt}
                </button>
              ))}
            </div>
            <div className="flex justify-between">
              <button
                onClick={goBack}
                disabled={currentQ === 0}
                className={`px-6 py-2 rounded-lg ${
                  currentQ === 0
                    ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                    : "bg-gray-200 hover:bg-gray-300"
                }`}
              >
                ⬅ Back
              </button>
              {currentQ < questions.length - 1 ? (
                <button
                  onClick={goNext}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Next ➡
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Submit ✅
                </button>
              )}
            </div>
            <p className="mt-4 text-gray-500 text-sm text-center">
              ⌨️ Use ← → to navigate, 1-4 to select, Enter to submit
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

