import React, { useState } from 'react';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useThreadStore } from '../stores/threadStore';
import { useThemeStore } from '../stores/themeStore';

export const ThreadSelector: React.FC = () => {
  const {
    threads,
    activeThreadId,
    createThread,
    deleteThread,
    setActiveThread,
    renameThread,
  } = useThreadStore();
  const theme = useThemeStore(state => state.theme);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');

  const handleCreateThread = () => {
    createThread();
  };

  const handleStartRename = (id: string, currentName: string) => {
    setEditingId(id);
    setNewName(currentName);
  };

  const handleRename = (id: string) => {
    if (newName.trim()) {
      renameThread(id, newName.trim());
    }
    setEditingId(null);
    setNewName('');
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this chat thread?')) {
      deleteThread(id);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
          Chat Threads
        </h2>
        <button
          onClick={handleCreateThread}
          className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <PlusIcon className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {threads.map(thread => (
          <div
            key={thread.id}
            className={`flex items-center justify-between p-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 ${
              thread.id === activeThreadId
                ? 'bg-blue-50 dark:bg-blue-900/30'
                : ''
            }`}
            onClick={() => thread.id !== activeThreadId && setActiveThread(thread.id)}
          >
            {editingId === thread.id ? (
              <input
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onBlur={() => handleRename(thread.id)}
                onKeyPress={e => e.key === 'Enter' && handleRename(thread.id)}
                className="flex-1 px-2 py-1 mr-2 rounded border dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                autoFocus
              />
            ) : (
              <div className="flex-1 truncate text-gray-800 dark:text-gray-200">
                {thread.name}
              </div>
            )}

            <div className="flex items-center space-x-2">
              <button
                onClick={e => {
                  e.stopPropagation();
                  handleStartRename(thread.id, thread.name);
                }}
                className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <PencilIcon className="w-4 h-4" />
              </button>
              <button
                onClick={e => {
                  e.stopPropagation();
                  handleDelete(thread.id);
                }}
                className="p-1 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
