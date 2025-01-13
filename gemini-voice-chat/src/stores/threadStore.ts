import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { ChatMessage } from './chatStore';

export interface Thread {
  id: string;
  name: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

interface ThreadState {
  threads: Thread[];
  activeThreadId: string | null;
  createThread: (name?: string) => string;
  deleteThread: (id: string) => void;
  setActiveThread: (id: string) => void;
  renameThread: (id: string, name: string) => void;
  addMessageToThread: (threadId: string, message: ChatMessage) => void;
  updateMessageInThread: (threadId: string, messageId: string, updates: Partial<ChatMessage>) => void;
  clearThreadMessages: (threadId: string) => void;
  getThread: (id: string) => Thread | undefined;
  getActiveThread: () => Thread | undefined;
}

export const useThreadStore = create<ThreadState>()(
  persist(
    (set, get) => ({
      threads: [],
      activeThreadId: null,

      createThread: (name?: string) => {
        const id = uuidv4();
        const thread: Thread = {
          id,
          name: name || `Chat ${get().threads.length + 1}`,
          messages: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set(state => ({
          threads: [...state.threads, thread],
          activeThreadId: id,
        }));

        return id;
      },

      deleteThread: (id: string) => {
        set(state => {
          const newThreads = state.threads.filter(t => t.id !== id);
          let newActiveId = state.activeThreadId;

          // If we're deleting the active thread, switch to another one
          if (state.activeThreadId === id) {
            newActiveId = newThreads.length > 0 ? newThreads[0].id : null;
          }

          return {
            threads: newThreads,
            activeThreadId: newActiveId,
          };
        });
      },

      setActiveThread: (id: string) => {
        set({ activeThreadId: id });
      },

      renameThread: (id: string, name: string) => {
        set(state => ({
          threads: state.threads.map(thread =>
            thread.id === id
              ? { ...thread, name, updatedAt: new Date().toISOString() }
              : thread
          ),
        }));
      },

      addMessageToThread: (threadId: string, message: ChatMessage) => {
        set(state => ({
          threads: state.threads.map(thread =>
            thread.id === threadId
              ? {
                  ...thread,
                  messages: [...thread.messages, message],
                  updatedAt: new Date().toISOString(),
                }
              : thread
          ),
        }));
      },

      updateMessageInThread: (threadId: string, messageId: string, updates: Partial<ChatMessage>) => {
        set(state => ({
          threads: state.threads.map(thread =>
            thread.id === threadId
              ? {
                  ...thread,
                  messages: thread.messages.map(msg =>
                    msg.id === messageId
                      ? { ...msg, ...updates }
                      : msg
                  ),
                  updatedAt: new Date().toISOString(),
                }
              : thread
          ),
        }));
      },

      clearThreadMessages: (threadId: string) => {
        set(state => ({
          threads: state.threads.map(thread =>
            thread.id === threadId
              ? {
                  ...thread,
                  messages: [],
                  updatedAt: new Date().toISOString(),
                }
              : thread
          ),
        }));
      },

      getThread: (id: string) => {
        return get().threads.find(t => t.id === id);
      },

      getActiveThread: () => {
        const { threads, activeThreadId } = get();
        return threads.find(t => t.id === activeThreadId);
      },
    }),
    {
      name: 'gemini-chat-threads',
    }
  )
);
