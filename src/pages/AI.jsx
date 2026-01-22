import React, { useState, useRef, useEffect } from "react";
import BottomNav from "../components/BottomNav";
import { getBloomAIResponse } from "../utils/aiClient";
import { checkAndUnlockBadge } from "../utils/gamification";

const AI = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "bot",
      text: "Hey there! 💜 I'm Bloom, your cozy friend. I'm here to chat about anything on your mind—whether it's moods, period stuff, feelings, or just needing someone to listen. What's up today?",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesContainerRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    // Scroll the container to the end-marker using 'center' alignment
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    // Gamification: "BFF Energy" badge check
    checkAndUnlockBadge('chat');

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      type: "user",
      text: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    // If the user is clearly asking for medical or medication advice,
    // skip the AI call and answer with a safe, static message.
    const lower = userMessage.text.toLowerCase();
    const medicalKeywords = [
      "diagnose",
      "diagnosis",
      "prescribe",
      "prescription",
      "medication",
      "medicine",
      "pill",
      "tablet",
      "capsule",
      "antibiotic",
      "dose",
      "dosage",
      "mg ",
      "milligram",
      "treatment plan",
      "therapy plan",
      "side effect",
    ];

    const askingMedicalHelp = medicalKeywords.some((k) => lower.includes(k));

    if (askingMedicalHelp) {
      const safeResponse = {
        id: Date.now(),
        type: "bot",
        text:
          "I'm here to support your feelings, but I can't give medical advice, diagnoses, or talk about specific medicines or doses. 💜 If something feels wrong with your body, please talk to a trusted adult or a healthcare professional. You matter and deserve proper care.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, safeResponse]);
      setIsLoading(false);
      return;
    }

    try {
      const replyText = await getBloomAIResponse(userMessage.text);

      const botResponse = {
        id: Date.now(),
        type: "bot",
        text: replyText,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botResponse]);
    } catch (error) {
      console.error("Bloom AI error", error);
      const fallbackResponse = {
        id: Date.now(),
        type: "bot",
        text:
          "Hmm, my brain is a little fuzzy right now and I can't reach my server. 💜 Could you try again in a bit? If it's something important, please talk to a trusted adult too.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, fallbackResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="ai-page">
      <div className="ai-chat-shell">
        <div className="ai-header">
          <h1>💜 Chat with Bloom</h1>
          <p className="ai-subtitle">Your cozy friend who gets it</p>
        </div>

        <div className="ai-messages-container" ref={messagesContainerRef}>
          {messages.map((message) => (
            <div
              key={message.id}
              className={`message-wrapper ${message.type === "bot" ? "bot-message" : "user-message"}`}
            >
              <div className="message-content">
                {message.type === "bot" && <span className="bot-avatar">🌸</span>}
                <div
                  className={`message-bubble ${message.type === "bot" ? "bot-bubble" : "user-bubble"}`}
                >
                  {message.text}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message-wrapper bot-message">
              <div className="message-content">
                <span className="bot-avatar">🌸</span>
                <div className="message-bubble bot-bubble loading">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="ai-input-container">
        <textarea
          className="ai-input"
          placeholder="Tell me what's on your mind... 💭"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          rows="3"
        />
        <button
          className="ai-send-btn"
          onClick={handleSendMessage}
          disabled={!inputValue.trim() || isLoading}
          aria-label="Send message"
        >
          <svg
            className="ai-send-icon"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M22 2L11 13" />
            <path d="M22 2L15 22L11 13L2 9L22 2Z" />
          </svg>
        </button>
      </div>



      <BottomNav />
    </div>
  );
};

export default AI;
