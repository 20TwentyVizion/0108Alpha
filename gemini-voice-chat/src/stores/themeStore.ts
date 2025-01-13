import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Theme {
  mode: 'light' | 'dark';
  colors: {
    primary: string;
    background: string;
    text: string;
    userBubble: {
      background: string;
      text: string;
    };
    botBubble: {
      background: string;
      text: string;
    };
    error: {
      background: string;
      text: string;
      border: string;
    };
  };
}

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
  isDarkMode: () => boolean;
}

const lightTheme: Theme = {
  mode: 'light',
  colors: {
    primary: '#2563eb', // blue-600
    background: '#ffffff',
    text: '#1f2937', // gray-800
    userBubble: {
      background: '#2563eb', // blue-600
      text: '#ffffff',
    },
    botBubble: {
      background: '#f3f4f6', // gray-100
      text: '#1f2937', // gray-800
    },
    error: {
      background: '#fef2f2', // red-50
      text: '#dc2626', // red-600
      border: '#fecaca', // red-200
    },
  },
};

const darkTheme: Theme = {
  mode: 'dark',
  colors: {
    primary: '#3b82f6', // blue-500
    background: '#111827', // gray-900
    text: '#f3f4f6', // gray-100
    userBubble: {
      background: '#3b82f6', // blue-500
      text: '#ffffff',
    },
    botBubble: {
      background: '#374151', // gray-700
      text: '#f3f4f6', // gray-100
    },
    error: {
      background: '#7f1d1d', // red-900
      text: '#fca5a5', // red-300
      border: '#991b1b', // red-800
    },
  },
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: lightTheme,

      toggleTheme: () => {
        set(state => ({
          theme: state.theme.mode === 'light' ? darkTheme : lightTheme,
        }));

        // Update document class for Tailwind dark mode
        if (get().theme.mode === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },

      isDarkMode: () => get().theme.mode === 'dark',
    }),
    {
      name: 'gemini-chat-theme',
      onRehydrateStorage: () => {
        // Apply theme on page load
        if (document.documentElement) {
          const isDark = JSON.parse(localStorage.getItem('gemini-chat-theme') || '{}')?.state?.theme?.mode === 'dark';
          if (isDark) {
            document.documentElement.classList.add('dark');
          }
        }
      },
    }
  )
);
