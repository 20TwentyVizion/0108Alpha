import React, { useEffect, useRef, useState } from 'react';
import { ChatBubble } from '../components/ChatBubble';
import { VoiceButton } from '../components/VoiceButton';
import { ChatHeader } from '../components/ChatHeader';
import { Settings } from '../components/Settings';
import { useGeminiChat } from '../hooks/useGeminiChat';
import { TextToSpeechService } from '../services/textToSpeech';
import { settingsStore } from '../stores/settingsStore';
import { useChatStore } from '../stores/chatStore';
import { useThreadStore } from '../stores/threadStore';
import { useThemeStore } from '../stores/themeStore';
import { GEMINI_API_KEY } from '../config/env';
import { uuidv4 } from '../utils/uuid';
import { ThreadSelector } from '../components/ThreadSelector';

export const ChatPage: React.FC = () => {
  const [showSettings, setShowSettings] = useState(false);
  const [showThreads, setShowThreads] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const voiceSettings = settingsStore.getVoiceSettings();
  const speechRecognition = useRef<SpeechRecognitionService | null>(null);
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState(null);

  const {
    isLoading,
    error: chatError,
    sendMessage: sendGeminiMessage,
    sendStreamingMessage,
    clearHistory: clearGeminiHistory,
  } = useGeminiChat({
    apiKey: GEMINI_API_KEY,
    onError: (error) => {
      if (currentMessageId.current) {
        chatStore.setMessageError(currentMessageId.current, error.message);
      }
    },
  });

  const chatStore = useChatStore();
  const threadStore = useThreadStore();
  const theme = useThemeStore(state => state.theme);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const ttsRef = useRef<TextToSpeechService | null>(null);
  const currentMessageId = useRef<string | null>(null);

  // Initialize TTS service
  useEffect(() => {
    ttsRef.current = new TextToSpeechService();
    return () => {
      ttsRef.current?.cleanup();
    };
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadStore.getActiveThread()?.messages]);

  // Initialize speech recognition service
  useEffect(() => {
    speechRecognition.current = new SpeechRecognitionService();
    speechRecognition.current.setCallbacks({
      onInterimResult: (text) => setInterimTranscript(text),
      onFinalResult: (text) => {
        setInterimTranscript('');
        handleSendMessage(text);
      },
      onError: (error) => {
        console.error('Speech recognition error:', error);
        setSpeechError(error);
      },
      onStateChange: (listening) => setListening(listening),
    });

    return () => {
      speechRecognition.current?.cleanup();
    };
  }, []);

  // Update speech recognition language when voice settings change
  useEffect(() => {
    if (speechRecognition.current) {
      speechRecognition.current.setLanguage(voiceSettings.language);
    }
  }, [voiceSettings.language]);

  // Initialize first thread if none exists
  useEffect(() => {
    if (threadStore.threads.length === 0) {
      threadStore.createThread('New Chat');
    }
  }, []);

  const handleStartListening = () => {
    // Stop any ongoing TTS
    ttsRef.current?.stop();
    
    if (speechRecognition.current && voiceSettings.inputEnabled) {
      speechRecognition.current.start();
    }
  };

  const handleStopListening = () => {
    if (speechRecognition.current) {
      speechRecognition.current.stop();
    }
  };

  const handleSendMessage = async (text: string) => {
    // Stop any ongoing TTS or speech recognition
    ttsRef.current?.stop();
    speechRecognition.current?.stop();

    const activeThread = threadStore.getActiveThread();
    if (!activeThread) return;

    // Add user message
    const userMessage = {
      id: uuidv4(),
      text,
      sender: 'user',
      timestamp: new Date().toISOString(),
      status: 'sent',
    };
    threadStore.addMessageToThread(activeThread.id, userMessage);

    // Add bot message placeholder
    const botMessageId = uuidv4();
    const botMessage = {
      id: botMessageId,
      text: '',
      sender: 'bot',
      timestamp: new Date().toISOString(),
      status: 'sending',
    };
    threadStore.addMessageToThread(activeThread.id, botMessage);

    try {
      let response = '';
      await sendStreamingMessage(text, (chunk) => {
        response += chunk;
        threadStore.updateMessageInThread(activeThread.id, botMessageId, {
          text: response,
          status: 'sending',
        });
      });

      // Update final bot message
      threadStore.updateMessageInThread(activeThread.id, botMessageId, {
        status: 'sent',
      });

      // Speak the response if TTS is enabled and auto-output is on
      const ttsSettings = settingsStore.getTTSSettings();
      const voiceSettings = settingsStore.getVoiceSettings();
      if (ttsSettings.enabled && voiceSettings.autoOutput && ttsRef.current) {
        ttsRef.current.updateOptions({
          lang: ttsSettings.language,
          pitch: ttsSettings.pitch,
          rate: ttsSettings.rate,
          volume: ttsSettings.volume,
        });
        ttsRef.current.speak(response);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      threadStore.updateMessageInThread(activeThread.id, botMessageId, {
        status: 'error',
        error: error instanceof Error ? error.message : 'Failed to send message',
      });
    }
  };

  const handleSettingsClick = () => {
    setShowSettings(!showSettings);
  };

  const handleClearHistory = () => {
    const activeThread = threadStore.getActiveThread();
    if (activeThread) {
      threadStore.clearThreadMessages(activeThread.id);
    }
  };

  const handleRetry = async (message: ChatMessage) => {
    // Find the failed message and the message before it
    const activeThread = threadStore.getActiveThread();
    if (!activeThread) return;

    const messageIndex = activeThread.messages.findIndex(m => m.id === message.id);
    if (messageIndex <= 0) return;

    const userMessage = activeThread.messages[messageIndex - 1];
    if (!userMessage || userMessage.sender !== 'user') return;

    // Delete the failed message
    threadStore.deleteMessageFromThread(activeThread.id, message.id);

    // Resend the user message
    await handleSendMessage(userMessage.text);
  };

  return (
    <div className={`flex h-full ${theme.mode === 'dark' ? 'dark' : ''}`}>
      {/* Thread Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 w-80 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ${
          showThreads ? 'translate-x-0' : '-translate-x-full'
        } z-20`}
      >
        <ThreadSelector />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full bg-white dark:bg-gray-900">
        <ChatHeader
          onSettingsClick={() => setShowSettings(true)}
          onClearHistory={handleClearHistory}
          onThreadsClick={() => setShowThreads(!showThreads)}
        />

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto px-4 pt-16 pb-24">
          {threadStore.getActiveThread()?.messages.map((message) => (
            <ChatBubble
              key={message.id}
              message={message}
              onRetry={
                message.status === 'error'
                  ? () => handleRetry(message)
                  : undefined
              }
            />
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Container */}
        <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
          <div className="max-w-4xl mx-auto px-4 py-2">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Type a message..."
                className="flex-1 rounded-full border border-gray-300 dark:border-gray-600 px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    const input = e.target as HTMLInputElement;
                    handleSendMessage(input.value);
                    input.value = '';
                  }
                }}
                disabled={isLoading || listening}
              />
              <VoiceButton
                onStart={handleStartListening}
                onStop={handleStopListening}
                isListening={listening}
                isSupported={true}
                error={speechError}
                disabled={isLoading || !voiceSettings.inputEnabled}
                interimTranscript={interimTranscript}
              />
            </div>
          </div>
        </div>

        {/* Settings Modal */}
        {showSettings && <Settings onClose={() => setShowSettings(false)} />}
      </div>
    </div>
  );
};
