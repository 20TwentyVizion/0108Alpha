export class SpeechRecognitionService {
  private recognition: SpeechRecognition | null = null;
  private language: string = 'en-US';
  private onInterimResult?: (text: string) => void;
  private onFinalResult?: (text: string) => void;
  private onError?: (error: string) => void;
  private onStateChange?: (listening: boolean) => void;

  constructor() {
    if (!this.isBrowserSupported()) {
      console.warn('Speech recognition is not supported in this browser');
      return;
    }

    this.initializeRecognition();
  }

  private initializeRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = this.language;

    this.recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (interimTranscript) {
        this.onInterimResult?.(interimTranscript);
      }
      
      if (finalTranscript) {
        this.onFinalResult?.(finalTranscript);
      }
    };

    this.recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        this.onError?.('Microphone permission denied');
      } else if (event.error === 'no-speech') {
        this.onError?.('No speech detected');
      } else {
        this.onError?.(event.error);
      }
      this.stop();
    };

    this.recognition.onend = () => {
      this.onStateChange?.(false);
    };

    this.recognition.onstart = () => {
      this.onStateChange?.(true);
    };
  }

  public setLanguage(language: string) {
    this.language = language;
    if (this.recognition) {
      this.recognition.lang = language;
    }
  }

  public start() {
    if (!this.recognition) {
      this.onError?.('Speech recognition not supported');
      return;
    }

    try {
      this.recognition.start();
    } catch (error) {
      console.error('Failed to start speech recognition:', error);
      this.onError?.('Failed to start speech recognition');
    }
  }

  public stop() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (error) {
        console.error('Failed to stop speech recognition:', error);
      }
    }
  }

  public setCallbacks({
    onInterimResult,
    onFinalResult,
    onError,
    onStateChange,
  }: {
    onInterimResult?: (text: string) => void;
    onFinalResult?: (text: string) => void;
    onError?: (error: string) => void;
    onStateChange?: (listening: boolean) => void;
  }) {
    this.onInterimResult = onInterimResult;
    this.onFinalResult = onFinalResult;
    this.onError = onError;
    this.onStateChange = onStateChange;
  }

  public isBrowserSupported(): boolean {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  public cleanup() {
    if (this.recognition) {
      this.recognition.onresult = null;
      this.recognition.onerror = null;
      this.recognition.onend = null;
      this.recognition.onstart = null;
      this.stop();
    }
  }
}
