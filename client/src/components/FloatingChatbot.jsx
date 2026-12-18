import { useState } from 'react';
import { Bot, Send, X, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const FloatingChatbot = () => {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Namaste! Ask me about crops, mandi prices, weather advisories, livestock care, or using AgriTech.',
    },
  ]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input.trim() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: userMsg.content,
        history: updated,
        language,
      });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply || 'Unable to process request right now.' },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Connection issue. Please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-emerald-200 overflow-hidden flex flex-col max-h-[500px]">
          <div className="bg-[#166534] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#22C55E]" />
              <div>
                <h4 className="font-semibold text-sm">AgriTech AI Assistant</h4>
                <p className="text-[11px] text-emerald-100">Smart Farming Guidance</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded hover:bg-emerald-800"
              aria-label="Close chatbot"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-[#F8FAF5] min-h-[260px]">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#166534] text-white rounded-br-none'
                      : 'bg-white border border-emerald-100 text-slate-800 rounded-bl-none shadow-xs'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-emerald-700 italic px-2">Thinking...</div>
            )}
          </div>

          <form onSubmit={sendMessage} className="p-2.5 bg-white border-t border-emerald-100 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about crops, weather, prices..."
              className="flex-1 text-xs border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#166534]"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-[#166534] hover:bg-[#14532d] text-white px-3 py-2 rounded-xl disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 bg-[#166534] hover:bg-[#14532d] text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition"
        >
          <Bot className="w-5 h-5 text-[#22C55E]" />
          <span className="text-sm font-semibold hidden sm:inline">AI Agri Chat</span>
        </button>
      )}
    </div>
  );
};

export default FloatingChatbot;
