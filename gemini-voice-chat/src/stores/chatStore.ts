import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
  status?: 'sending' | 'sent' | 'error';
  error?: string;
}

interface ChatState {
  messages: ChatMessage[];
  addMessage: (text: string, sender: 'user' | 'bot') => string; // returns message id
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
  setMessageError: (id: string, error: string) => void;
  clearMessages: () => void;
  deleteMessage: (id: string) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: [],
      
      addMessage: (text, sender) => {
        const id = uuidv4();
        const message: ChatMessage = {
          id,
          text,
          sender,
          timestamp: new Date().toISOString(),
          status: sender === 'user' ? 'sent' : 'sending'
        };
        
        set(state => ({
          messages: [...state.messages, message]
        }));
        
        return id;
      },
      
      updateMessage: (id, updates) => {
        set(state => ({
          messages: state.messages.map(msg =>
            msg.id === id ? { ...msg, ...updates } : msg
          )
        }));
      },
      
      setMessageError: (id, error) => {
        set(state => ({
          messages: state.messages.map(msg =>
            msg.id === id ? { ...msg, status: 'error', error } : msg
          )
        }));
      },
      
      clearMessages: () => {
        set({ messages: [] });
      },
      
      deleteMessage: (id) => {
        set(state => ({
          messages: state.messages.filter(msg => msg.id !== id)
        }));
      },
    }),
    {
      name: 'gemini-chat-storage',
      partialize: (state) => ({ messages: state.messages }),
    }
  )
);
