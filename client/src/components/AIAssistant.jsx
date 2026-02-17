import { useState, useRef, useEffect } from 'react';
import { FiMessageCircle, FiX, FiSend, FiRefreshCw, FiCopy, FiCheck } from 'react-icons/fi';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import api from '../services/api';

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(true);
  const messagesEndRef = useRef(null);

  const suggestedQuestions = [
    "How many deliveries this month?",
    "Which company has the most orders?",
    "What's the total pending revenue?",
    "Show top selling spool sizes",
    "Revenue trend this month"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const chatMutation = useMutation({
    mutationFn: async (query) => {
      const response = await api.post('/ai/chat', { query });
      return response.data;
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, {
        type: 'ai',
        text: data.answer,
        timestamp: new Date()
      }]);
    },
    onError: (error) => {
      if (error.response?.status === 404) {
        setAiEnabled(false);
        setMessages(prev => [...prev, {
          type: 'ai',
          text: 'AI features are not configured yet. Please check the AI_SETUP_GUIDE.md for setup instructions.',
          timestamp: new Date(),
          isError: true
        }]);
      } else {
        setMessages(prev => [...prev, {
          type: 'ai',
          text: error.response?.data?.fallback || 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date(),
          isError: true
        }]);
      }
    }
  });

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = {
      type: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    chatMutation.mutate(input);
    setInput('');
  };

  const handleSuggestedQuestion = (question) => {
    setInput(question);
    handleSend();
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Don't render if AI is disabled
  if (!aiEnabled && messages.length === 0) {
    return null;
  }

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-primary-600 hover:bg-primary-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 z-50"
          title="AI Assistant"
        >
          <FiMessageCircle size={24} />
        </button>
      )}

      {/* Chat Widget */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white dark:bg-gray-800 rounded-lg shadow-2xl flex flex-col z-50 border border-gray-200 dark:border-gray-700">
          {/* Header */}
          <div className="bg-primary-600 text-white p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FiMessageCircle size={20} />
              <div>
                <h3 className="font-semibold">AI Assistant</h3>
                <p className="text-xs opacity-90">Ask me about your business</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-primary-700 p-1 rounded transition-colors"
            >
              <FiX size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
                <FiMessageCircle size={48} className="mx-auto mb-4 opacity-50" />
                <p className="text-sm">Ask me anything about your deliveries, companies, or revenue!</p>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.type === 'user'
                      ? 'bg-primary-600 text-white'
                      : message.isError
                      ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                  {message.type === 'ai' && !message.isError && (
                    <button
                      onClick={() => copyToClipboard(message.text)}
                      className="mt-2 text-xs opacity-70 hover:opacity-100 flex items-center space-x-1"
                    >
                      {copied ? <FiCheck size={12} /> : <FiCopy size={12} />}
                      <span>{copied ? 'Copied!' : 'Copy'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}

            {chatMutation.isPending && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
                  <FiRefreshCw className="animate-spin" size={20} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions */}
          {messages.length === 0 && aiEnabled && (
            <div className="px-4 pb-2">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Suggested questions:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setInput(question);
                      setTimeout(() => handleSend(), 100);
                    }}
                    className="text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 px-2 py-1 rounded transition-colors"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question..."
                className="flex-1 input text-sm"
                disabled={chatMutation.isPending || !aiEnabled}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || chatMutation.isPending || !aiEnabled}
                className="btn btn-primary px-3"
              >
                <FiSend size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AIAssistant;
