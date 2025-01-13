import React from 'react';
import { MicrophoneIcon, StopIcon, NoSymbolIcon } from '@heroicons/react/24/solid';

interface VoiceButtonProps {
  onStart: () => void;
  onStop: () => void;
  isListening: boolean;
  isSupported: boolean;
  error: string | null;
  disabled?: boolean;
  interimTranscript?: string;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  onStart,
  onStop,
  isListening,
  isSupported,
  error,
  disabled = false,
  interimTranscript,
}) => {
  if (!isSupported) {
    return (
      <div className="relative group">
        <button
          disabled
          className="relative w-12 h-12 rounded-full flex items-center justify-center
                     bg-gray-300 cursor-not-allowed text-white shadow-lg"
          aria-label="Voice input not supported"
        >
          <NoSymbolIcon className="h-6 w-6" />
        </button>
        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 
                      hidden group-hover:block whitespace-nowrap bg-gray-800 text-white 
                      text-sm py-1 px-2 rounded">
          Voice input not supported in this browser
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative group">
        <button
          className="p-2 text-red-500 hover:text-red-600"
          onClick={onStart}
          disabled={disabled}
        >
          <StopIcon className="w-6 h-6" />
        </button>
        <div className="absolute bottom-full mb-2 right-0 hidden group-hover:block">
          <div className="bg-red-500 text-white text-sm rounded px-2 py-1 whitespace-nowrap">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative group">
      {/* Ripple effect when listening */}
      {isListening && (
        <div className="absolute inset-0 animate-ping rounded-full bg-red-500 opacity-75" />
      )}
      
      <button
        onClick={isListening ? onStop : onStart}
        disabled={disabled}
        className={`
          relative w-12 h-12 rounded-full 
          flex items-center justify-center
          ${disabled 
            ? 'bg-gray-300 cursor-not-allowed' 
            : isListening 
              ? 'bg-red-500 hover:bg-red-600' 
              : 'bg-blue-500 hover:bg-blue-600'
          }
          text-white
          transform transition-all duration-200
          hover:scale-105 active:scale-95
          focus:outline-none focus:ring-2 focus:ring-offset-2
          ${isListening ? 'focus:ring-red-500' : 'focus:ring-blue-500'}
          shadow-lg
        `}
        aria-label={isListening ? 'Stop recording' : 'Start recording'}
      >
        {isListening ? (
          <StopIcon className="h-6 w-6" />
        ) : (
          <MicrophoneIcon className="h-6 w-6" />
        )}
      </button>

      {/* Status indicator */}
      {isListening && (
        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
          <span className="text-xs text-red-500 font-medium">Recording...</span>
        </div>
      )}

      {/* Interim transcript tooltip */}
      {isListening && interimTranscript && (
        <div className="absolute bottom-full mb-2 right-0">
          <div className="bg-blue-500 text-white text-sm rounded-lg px-3 py-1.5 max-w-xs">
            <p className="line-clamp-2">{interimTranscript}</p>
          </div>
        </div>
      )}

      {/* Error tooltip */}
      {error && !isListening && (
        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 
                      bg-red-500 text-white text-sm py-1 px-2 rounded whitespace-nowrap">
          {error}
        </div>
      )}
    </div>
  );
};
