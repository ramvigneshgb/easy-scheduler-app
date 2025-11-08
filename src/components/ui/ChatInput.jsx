'use client';

import { useState } from 'react';
import { Send } from 'lucide-react'; // We'll use the Send icon

export const ChatInput = ({ onSend, disabled }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent the form from refreshing the page
    if (!text.trim()) return; // Don't send empty messages

    onSend(text); // Send the text up to the page
    setText(''); // Clear the input field
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type your command..."
        disabled={disabled}
        className="flex-1 p-3 rounded-lg bg-white/20 text-white placeholder-white/50 border-none outline-none focus:ring-2 focus:ring-blue-400"
      />
      <button
        type="submit"
        disabled={disabled}
        className="p-3 rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-500"
      >
        <Send size={20} />
      </button>
    </form>
  );
};