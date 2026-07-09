import React, { useState } from "react";
import Layout from "../../layout/Layout";
import "./AIAssistant.css";
import api from "../../api/Axios";

const AIAssistant = () => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!question.trim()) return;

    try {
      setLoading(true);
      setAnswer("");

      const response = await api.post("/ai/ask", {
        question,
      });

      setAnswer(response.data.answer);
    } catch (error) {
      console.error(error);
      setAnswer("Sorry, something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="ai-container">
        <h1>🤖 AI Assistant</h1>

        <p>
          Ask anything about repositories, CodeDock, coding, or your project.
        </p>

        <div className="ai-chat">
          <textarea
            placeholder="Type your question here..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />

          <button onClick={handleAsk} disabled={loading}>
            {loading ? "Thinking..." : "Ask AI"}
          </button>

          {answer && (
            <div className="ai-response">
              <h3>Answer</h3>
              <p>{answer}</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AIAssistant;