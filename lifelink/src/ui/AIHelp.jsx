import React, { useState } from "react";
import { useAuth } from "../auth/AuthContext.jsx";

export default function AIHelp() {
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [report, setReport] = useState(null);

  // ✅ AI predefined responses
  const aiResponses = {
    default: "I am your AI First-Aid Guide. Tell me what you see.",
    bleeding:
      "Apply firm pressure to the wound using a clean cloth. Do not remove deeply stuck objects.",
    unconscious:
      "Check breathing. If none, start chest compressions. Tilt the head and lift the chin slightly.",
    fracture:
      "Immobilize the injured area using a splint or cloth. Avoid moving the limb too much.",
    burn:
      "Cool the burn with running tap water for 20 minutes. Do not apply ice or toothpaste.",
  };

  // ✅ Handle message sending
  const sendMessage = () => {
    if (!input.trim()) return;

    const userMsg = { sender: "user", text: input };
    let botReply = aiResponses.default;

    const text = input.toLowerCase();
    if (text.includes("bleed")) botReply = aiResponses.bleeding;
    else if (text.includes("unconscious")) botReply = aiResponses.unconscious;
    else if (text.includes("fracture")) botReply = aiResponses.fracture;
    else if (text.includes("burn")) botReply = aiResponses.burn;

    const botMsg = { sender: "bot", text: botReply };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  // ✅ Generate and store report
  const endConversation = () => {
    if (messages.length === 0) {
      alert("No conversation to generate report from!");
      return;
    }

    const symptoms = messages
      .filter((m) => m.sender === "user")
      .map((m) => m.text)
      .join(", ");

    const aiAdvice = messages
      .filter((m) => m.sender === "bot")
      .map((m) => m.text)
      .join("\n");

    const reportText = `🩺 Patient Report Summary
----------------------------------
🗓️ Date: ${new Date().toLocaleString()}

🧍 Symptoms Noted:
${symptoms || "No symptoms reported."}

🤖 AI Suggestions:
${aiAdvice || "No AI advice provided."}
`;

    setReport(reportText);

    // ✅ Save user-specific report
    if (user && user.email) {
      const userKey = `reports_${user.email}`;
      const existing = JSON.parse(localStorage.getItem(userKey) || "[]");

      const newReport = {
        date: new Date().toLocaleString(),
        content: reportText,
      };

      existing.push(newReport);
      localStorage.setItem(userKey, JSON.stringify(existing));
      alert("✅ Report saved to your account successfully!");
    } else {
      alert("⚠️ You must be logged in to save your report.");
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-glow ring-1 ring-white">
      <h2 className="text-lg font-semibold mb-4 text-emerald-700">
        🤖 AI First-Aid Assistant
      </h2>

      {/* 💬 Chat Section */}
      <div className="h-64 overflow-y-auto bg-white border border-slate-200 rounded-xl p-3 mb-3">
        {messages.length === 0 ? (
          <p className="text-slate-400 text-sm">
            AI: I am your AI First-Aid Guide. Describe the patient’s condition
            (e.g., bleeding, burn, unconscious).
          </p>
        ) : (
          messages.map((m, i) => (
            <div
              key={i}
              className={`my-1 p-2 rounded-xl max-w-[80%] ${
                m.sender === "user"
                  ? "bg-emerald-100 self-end ml-auto text-right"
                  : "bg-slate-100 text-left"
              }`}
            >
              <span className="text-sm">{m.text}</span>
            </div>
          ))
        )}
      </div>

      {/* ✏️ Input Box */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Describe symptoms..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
        <button
          onClick={sendMessage}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-md hover:shadow-lg transition-all"
        >
          Send
        </button>
      </div>

      {/* 🧾 Generate Report */}
      <button
        onClick={endConversation}
        className="mt-5 w-full bg-rose-500 hover:bg-rose-600 text-white py-2 rounded-xl text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg"
      >
        📋 End Conversation & Generate Report
      </button>

      {/* 🗂️ Report Preview */}
      {report && (
        <div className="mt-5 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <pre className="text-xs whitespace-pre-wrap">{report}</pre>
        </div>
      )}
    </div>
  );
}
