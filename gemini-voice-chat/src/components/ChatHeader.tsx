import React from 'react';
import { Cog6ToothIcon, SunIcon, MoonIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline';
import { useThemeStore } from '../stores/themeStore';
import { useThreadStore } from '../stores/threadStore';

interface ChatHeaderProps {
  onSettingsClick: () => void;
  onClearHistory: () => void;
  onThreadsClick: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  onSettingsClick,
  onClearHistory,
  onThreadsClick,
}) => {
  const { theme, toggleTheme } = useThemeStore();
  const activeThread = useThreadStore(state => state.getActiveThread());

  return (
    <div className="fixed top-0 left-0 right-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 z-10">
      <div className="max-w-4xl mx-auto px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={onThreadsClick}
              className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
              title="Chat Threads"
            >
              <ChatBubbleLeftIcon className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-semibold text-gray-800 dark:text-gray-200 truncate">
              {activeThread?.name || 'New Chat'}
            </h1>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={toggleTheme}
              className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
              title={theme.mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme.mode === 'dark' ? (
                <SunIcon className="w-6 h-6" />
              ) : (
                <MoonIcon className="w-6 h-6" />
              )}
            </button>

            <button
              onClick={onSettingsClick}
              className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
              title="Settings"
            >
              <Cog6ToothIcon className="w-6 h-6" />
            </button>

            <button
              onClick={onClearHistory}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              Clear Chat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
