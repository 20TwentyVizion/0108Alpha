import React from 'react';
import { ExclamationTriangleIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { useThemeStore } from '../stores/themeStore';
import type { ChatMessage } from '../stores/threadStore';

interface ChatBubbleProps {
  message: ChatMessage;
  onRetry?: () => void;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, onRetry }) => {
  const theme = useThemeStore(state => state.theme);
  const isUser = message.sender === 'user';
  const isError = message.status === 'error';
  const isLoading = message.status === 'sending';

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2 ${
          isUser
            ? 'bg-blue-600 dark:bg-blue-500 text-white'
            : isError
            ? 'bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800'
            : 'bg-gray-100 dark:bg-gray-800'
        } ${!isUser && !isError && 'text-gray-900 dark:text-gray-100'}`}
      >
        {isError ? (
          <div className="flex items-start space-x-2 text-red-600 dark:text-red-400">
            <ExclamationTriangleIcon className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium">Error sending message</p>
              <p className="text-sm mt-1">{message.error}</p>
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="mt-2 flex items-center space-x-1 text-sm font-medium hover:text-red-700 dark:hover:text-red-300"
                >
                  <ArrowPathIcon className="w-4 h-4" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="relative">
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
            {isLoading && (
              <div className="absolute -bottom-6 left-0">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
