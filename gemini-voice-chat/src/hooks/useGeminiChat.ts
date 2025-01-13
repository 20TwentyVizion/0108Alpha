import { useState, useCallback, useRef } from 'react';
import { GeminiService, ChatMessage } from '../api/geminiService';

interface UseGeminiChatOptions {
  apiKey: string;
  onError?: (error: Error) => void;
  temperature?: number;
  maxOutputTokens?: number;
}

interface UseGeminiChatResult {
  messages: ChatMessage[];
  isLoading: boolean;
  error: Error | null;
  sendMessage: (message: string) => Promise<void>;
  sendStreamingMessage: (message: string, onChunk: (chunk: string) => void) => Promise<void>;
  clearHistory: () => void;
}

export function useGeminiChat({
  apiKey,
  onError,
  temperature = 0.9,
  maxOutputTokens = 2048,
}: UseGeminiChatOptions): UseGeminiChatResult {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const serviceRef = useRef<GeminiService | null>(null);

  // Initialize the service if not already initialized
  if (!serviceRef.current) {
    serviceRef.current = new GeminiService(apiKey, {
      temperature,
      maxOutputTokens,
    });
  }

  const handleError = useCallback((error: Error) => {
    setError(error);
    onError?.(error);
    setIsLoading(false);
  }, [onError]);

  const sendMessage = useCallback(async (message: string) => {
    if (!serviceRef.current) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await serviceRef.current.sendMessage(message);
      setMessages(serviceRef.current.getHistory());
    } catch (error) {
      handleError(error as Error);
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  const sendStreamingMessage = useCallback(async (
    message: string,
    onChunk: (chunk: string) => void
  ) => {
    if (!serviceRef.current) return;

    setIsLoading(true);
    setError(null);

    try {
      await serviceRef.current.sendMessageStream(message, onChunk);
      setMessages(serviceRef.current.getHistory());
    } catch (error) {
      handleError(error as Error);
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  const clearHistory = useCallback(() => {
    if (!serviceRef.current) return;
    
    serviceRef.current.clearHistory();
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    sendStreamingMessage,
    clearHistory,
  };
}
