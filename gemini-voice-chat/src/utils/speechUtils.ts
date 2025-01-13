import { useState, useEffect, useCallback, useRef } from 'react';
import { SpeechRecognitionService } from '../services/speechRecognition';

interface UseSpeechRecognitionResult {
  transcript: string;
  listening: boolean;
  isSupported: boolean;
  error: string | null;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
}

export const useSpeechRecognition = (
  language: string = 'en-US'
): UseSpeechRecognitionResult => {
  const [transcript, setTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const serviceRef = useRef<SpeechRecognitionService | null>(null);

  // Initialize the service
  useEffect(() => {
    serviceRef.current = new SpeechRecognitionService(language);
    return () => {
      if (serviceRef.current) {
        serviceRef.current.stop();
      }
    };
  }, [language]);

  const startListening = useCallback(() => {
    if (!serviceRef.current) return;

    setError(null);
    setListening(true);
    setTranscript('');

    serviceRef.current.start(
      // Transcript callback
      (newTranscript: string) => {
        setTranscript(newTranscript);
      },
      // Error callback
      (error) => {
        setError(error.message);
        setListening(false);
      }
    );
  }, []);

  const stopListening = useCallback(() => {
    if (!serviceRef.current) return;

    setListening(false);
    serviceRef.current.stop();
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
  }, []);

  const isSupported = serviceRef.current?.isSupported() ?? false;

  return {
    transcript,
    listening,
    isSupported,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
};
