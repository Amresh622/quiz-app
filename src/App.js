import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import questionsData from "./questions.json";

function App() {
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [userAnswers, setUserAnswers] = useState([]);
  const [timer, setTimer] = useState(30);
  const [disabled, setDisabled] = useState(false);
  const [start, setStart] = useState(false);
  const [difficulty, setDifficulty] = useState(""); // ✅ new state

  const handleAnswer = useCallback(
    (option) => {
      if (disabled) return;
      setDisabled(true);

      const correct = option === questions[currentQ].answer;
      if (correct) {
        setScore((prev) => prev + 1);
      }

      setUserAnswers((prev) => [
        ...prev,
        {
          question: questions[currentQ].question,
          selected: option || "No Answer",
          correct: questions[currentQ].answer,
        },
      ]);

      setTimeout(() => {
        const nextQ = currentQ + 1;
        if (nextQ < questions.length) {
          setCurrentQ(nextQ);
          setTimer(30);
          setDisabled(false);
        } else {
          setShowResult(true);
        }
      }, 1000);
    },
    [currentQ, disabled, questions]
  );

  useEffect(() => {
    if (start && !showResult && questions.length > 0) {
      if (timer === 0) {
        handleAnswer(null);
        return;
      }
      const countdown = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(countdown);
    }
  }, [timer, showResult, start, questions.length, handleAnswer]);

  const restartQuiz = () => {
    setScore(0);
    setCurrentQ(0);
    setShowResult(false);
    setUserAnswers([]);
    setTimer(30);
    setDisabled(false);
    setStart(false);
    setDifficulty("");
  };

  const startQuiz = () => {
    if (!difficulty) return; // ✅ ensure difficulty is chosen
    setQuestions(questionsData[difficulty]); // ✅ load questions by difficulty
    setStart(true);
    setScore(0);
    setCurrentQ(0);
    setUserAnswers([]);
    setTimer(30);
    setShowResult(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white shadow-xl rounded-2xl w-full max-w-2xl p-8"
      >
        <h1 className="text-3xl font-bold text-center mb-6 text-indigo-600">
          🎯 Quiz App
        </h1>

        {!start ? (
          // ✅ Start Screen with Difficulty Selector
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
              whileTap={{ scale: 0.9 }}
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
          // ✅ Results Screen
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h2 className="text-2xl font-semibold mb-4">
              Final Score: {score}/{questions.length}
            </h2>
            <h3 className="text-xl font-medium mb-4">Results:</h3>
            <ul className="text-left space-y-4">
              {userAnswers.map((ans, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 border rounded-lg shadow-sm bg-gray-50"
                >
                  <strong className="block mb-1">
                    Q{index + 1}: {ans.question}
                  </strong>
                  <p>
                    Your Answer:{" "}
                    <span
                      className={
                        ans.selected === ans.correct
                          ? "text-green-600 font-semibold"
                          : "text-red-600 font-semibold"
                      }
                    >
                      {ans.selected}
                    </span>
                  </p>
                  <p>
                    Correct Answer:{" "}
                    <span className="font-bold text-indigo-600">
                      {ans.correct}
                    </span>
                  </p>
                </motion.li>
              ))}
            </ul>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={restartQuiz}
              className="mt-6 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              Restart Quiz
            </motion.button>
          </motion.div>
        ) : (
          // ✅ Quiz Screen
          questions.length > 0 && (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.5 }}
              >
                {/* Progress Indicator */}
                <div className="flex justify-between mb-2">
                  <p>
                    Question {currentQ + 1} of {questions.length}
                  </p>
                  <p className="font-semibold text-red-500">⏳ {timer}s</p>
                </div>
                <div className="w-full bg-gray-200 h-3 rounded-full mb-6">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${((currentQ + 1) / questions.length) * 100}%`,
                    }}
                    transition={{ duration: 0.5 }}
                    className="bg-green-500 h-3 rounded-full"
                  />
                </div>

                {/* Question */}
                <h2 className="text-xl font-semibold mb-6">
                  {questions[currentQ].question}
                </h2>

                {/* Options */}
                <div className="grid gap-3">
                  {questions[currentQ].options.map((opt, index) => (
                    <motion.button
                      key={index}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAnswer(opt)}
                      disabled={disabled}
                      className={`py-3 px-4 rounded-lg border transition ${
                        disabled
                          ? "bg-gray-300 cursor-not-allowed"
                          : "bg-indigo-50 hover:bg-indigo-100 border-indigo-300"
                      }`}
                    >
                      {opt}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          )
        )}
      </motion.div>
    </div>
  );
}

export default App;
