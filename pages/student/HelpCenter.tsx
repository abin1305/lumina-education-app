import React, { useState } from "react";
import { Search, MessageSquare, Send } from "lucide-react";
import Slidebar from "../../src/components/Sidebar";

const FAQ_DATA = [
  { q: "How do I reset my password?", a: "Go to Settings → Account → Reset Password." },
  { q: "How do I download my certificate?", a: "Open Dashboard → Completed Courses → Download Certificate." },
  { q: "Why is my payment failing?", a: "Check your card details or try another payment method." },
  { q: "How can I contact support?", a: "Submit a ticket using the form below." },
];

const HelpCenter = () => {
  const [search, setSearch] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! How can I help you today? 😊" },
  ]);

  const filteredFAQ = FAQ_DATA.filter(f =>
    f.q.toLowerCase().includes(search.toLowerCase())
  );

  const sendChatMessage = () => {
    if (!chatInput.trim()) return;

    setMessages([...messages, { from: "user", text: chatInput }]);

    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        { from: "bot", text: "Thanks for your message! Our team will get back soon." },
      ]);
    }, 800);

    setChatInput("");
  };
if (loading) {
  return (
 <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex gap-3">
        <span className="dot dot-1"></span>
        <span className="dot dot-2"></span>
        <span className="dot dot-3"></span>
        <span className="dot dot-4"></span>
      </div>

      <style>
        {`
          .dot {
            width: 12px;
            height: 12px;
            border-radius: 9999px;
            background-color: #bfdbfe; /* light blue */
            animation: dotWave 1.4s ease-in-out infinite;
          }

          .dot-1 { animation-delay: 0s; }
          .dot-2 { animation-delay: 0.15s; }
          .dot-3 { animation-delay: 0.3s; }
          .dot-4 { animation-delay: 0.45s; }

          @keyframes dotWave {
            0% {
              transform: scale(1);
              background-color: #bfdbfe;
            }
            30% {
              transform: scale(1.6);
              background-color: #3b82f6; /* blue */
            }
            60% {
              transform: scale(1);
              background-color: #bfdbfe;
            }
            100% {
              transform: scale(1);
              background-color: #bfdbfe;
            }
          }
        `}
      </style>
    </div>
  );
}
  return (
    <div className=" ">
      <Slidebar/>
      <div className="p-8 ml-60">
      <h1 className="text-3xl font-bold mb-6">Help Center</h1>

      {/* Search FAQ */}
      <div className="mb-8">
        <div className="flex items-center border p-3 rounded-lg bg-white shadow-sm">
          <Search className="text-gray-400 mr-2" />
          <input
            className="w-full outline-none"
            placeholder="Search help articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="mt-4 bg-white p-6 rounded-xl shadow">
          <h2 className="text-xl font-bold mb-4">Frequently Asked Questions</h2>

          {filteredFAQ.length > 0 ? (
            filteredFAQ.map((f, i) => (
              <div key={i} className="mb-4 border-b pb-3">
                <p className="font-semibold">{f.q}</p>
                <p className="text-gray-600">{f.a}</p>
              </div>
            ))
          ) : (
            <p className="text-gray-400">No results found.</p>
          )}
        </div>
      </div>

      {/* Support Ticket */}
      <div className="bg-white p-6 rounded-xl shadow mb-10">
        <h2 className="text-xl font-bold mb-4">Create Support Ticket</h2>

        <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input className="border p-2 rounded" placeholder="Your Name" />
          <input className="border p-2 rounded" placeholder="Email" type="email" />
          <select className="border p-2 rounded col-span-2">
            <option>Issue Type</option>
            <option>Payment Problem</option>
            <option>Login Issue</option>
            <option>Course Issue</option>
            <option>Certificate Issue</option>
          </select>

          <textarea
            className="border p-2 rounded col-span-2"
            rows={4}
            placeholder="Describe your problem..."
          ></textarea>

          <button className="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700 col-span-2">
            Submit Ticket
          </button>
        </form>
      </div>

      {/* Live Chat */}
      <div className="bg-white p-6 rounded-xl shadow mb-10">
        <h2 className="text-xl font-bold mb-4 flex items-center">
          <MessageSquare className="mr-2" /> Live Chat Support (Bot)
        </h2>

        <div className="h-64 overflow-y-auto border rounded p-4 bg-gray-50 mb-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`mb-3 p-2 rounded-lg max-w-xs ${
                msg.from === "bot"
                  ? "bg-indigo-100 text-indigo-900"
                  : "bg-green-100 text-green-900 ml-auto"
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>

        <div className="flex items-center border rounded-lg p-2">
          <input
            className="flex-1 outline-none"
            placeholder="Type your message..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
          />
          <button onClick={sendChatMessage} className="p-2 text-indigo-600">
            <Send />
          </button>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          "Refund Policy",
          "Terms & Conditions",
          "Privacy Policy",
          "Contact Support",
        ].map((item, i) => (
          <button
            key={i}
            className="bg-white p-4 rounded-xl shadow hover:bg-indigo-50 text-center font-medium"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
    </div>
  );
};

export default HelpCenter;
