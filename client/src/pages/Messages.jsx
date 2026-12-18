import { useEffect, useState } from 'react';
import { Send, Flag, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Messages = () => {
  const { user, socket } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  const loadConversations = async () => {
    try {
      const { data } = await api.get('/messages/conversations');
      setConversations(data.conversations || []);
      if (!activeUser && data.conversations?.length > 0) {
        selectConversation(data.conversations[0].otherUser);
      }
    } catch {
      // ignore
    }
  };

  const selectConversation = async (other) => {
    if (!other?._id) return;
    setActiveUser(other);
    try {
      const { data } = await api.get(`/messages/with/${other._id}`);
      setMessages(data.messages || []);
    } catch {
      toast.error('Failed to load messages');
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handler = (incoming) => {
      if (
        activeUser &&
        (incoming.sender?._id === activeUser._id || incoming.receiver?._id === activeUser._id)
      ) {
        setMessages((prev) => [...prev, incoming]);
      }
      loadConversations();
    };
    socket.on('new_message', handler);
    return () => socket.off('new_message', handler);
  }, [socket, activeUser?._id]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeUser) return;
    try {
      const { data } = await api.post('/messages', {
        receiverId: activeUser._id,
        content: text.trim(),
      });
      setMessages((prev) => [...prev, data.message]);
      setText('');
      loadConversations();
    } catch {
      toast.error('Failed to send message');
    }
  };

  const handleReport = async (msgId) => {
    try {
      await api.put(`/messages/${msgId}/report`, { reason: 'Inappropriate message' });
      toast.success('Message reported to administrator');
    } catch {
      toast.error('Could not report message');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-5">
        Buyer & Farmer Communication
      </h1>

      <div className="bg-white rounded-3xl border border-emerald-100 shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[520px]">
        <div className="md:col-span-4 border-r border-emerald-100 bg-[#F8FAF5]">
          <div className="p-4 border-b border-emerald-100 font-bold text-sm text-[#166534]">
            Conversations
          </div>
          {conversations.length === 0 ? (
            <p className="p-6 text-xs text-slate-500">
              No messages yet. Send an enquiry from any product page to start chatting with a
              farmer.
            </p>
          ) : (
            <div className="divide-y divide-emerald-100">
              {conversations.map((c) => (
                <button
                  key={c.conversationId}
                  type="button"
                  onClick={() => selectConversation(c.otherUser)}
                  className={`w-full text-left p-4 hover:bg-emerald-50 transition ${
                    activeUser?._id === c.otherUser?._id ? 'bg-emerald-100/70' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">
                      {c.otherUser?.fullName}
                    </span>
                    {c.unreadCount > 0 && (
                      <span className="bg-[#22C55E] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-1">{c.lastMessage}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-8 flex flex-col">
          {activeUser ? (
            <>
              <div className="p-4 border-b border-emerald-100 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">{activeUser.fullName}</p>
                  <p className="text-xs text-slate-500 capitalize">
                    {activeUser.role?.replace('_', ' ')} • {activeUser.district}, {activeUser.state}
                  </p>
                </div>
              </div>

              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[380px]">
                {messages.map((m) => {
                  const mine = m.sender?._id === user?._id;
                  return (
                    <div
                      key={m._id}
                      className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                          mine
                            ? 'bg-[#166534] text-white rounded-br-none'
                            : 'bg-emerald-50 text-slate-900 rounded-bl-none'
                        }`}
                      >
                        <p>{m.content}</p>
                        <div className="flex items-center justify-between gap-3 mt-1 text-[10px] opacity-75">
                          <span>{new Date(m.createdAt).toLocaleTimeString('en-IN')}</span>
                          {!mine && (
                            <button
                              type="button"
                              onClick={() => handleReport(m._id)}
                              className="inline-flex items-center gap-0.5 hover:underline"
                            >
                              <Flag className="w-2.5 h-2.5" /> Report
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSend} className="p-4 border-t border-emerald-100 flex gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#166534]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#166534] text-white font-semibold text-sm inline-flex items-center gap-1"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-400">
              <MessageSquare className="w-10 h-10 mb-2" />
              <p className="text-sm">Select a conversation to view messages</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;
