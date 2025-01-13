interface TTSOptions {
  lang?: string;
  pitch?: number;
  rate?: number;
  volume?: number;
  voice?: SpeechSynthesisVoice;
}

export class TextToSpeechService {
  private utterance: SpeechSynthesisUtterance | null = null;
  private options: TTSOptions;
  private speaking: boolean = false;

  constructor(options: TTSOptions = {}) {
    this.options = {
      lang: options.lang || 'en-US',
      pitch: options.pitch || 1,
      rate: options.rate || 1,
      volume: options.volume || 1,
      voice: options.voice
    };
  }

  public isSupported(): boolean {
    return 'speechSynthesis' in window;
  }

  public getVoices(): SpeechSynthesisVoice[] {
    return window.speechSynthesis.getVoices();
  }

  public async speak(text: string): Promise<void> {
    if (!this.isSupported()) {
      throw new Error('Text-to-speech is not supported in this browser.');
    }

    // Cancel any ongoing speech
    this.stop();

    return new Promise((resolve, reject) => {
      try {
        this.utterance = new SpeechSynthesisUtterance(text);
        
        // Apply options
        Object.assign(this.utterance, this.options);

        // Set up event handlers
        this.utterance.onend = () => {
          this.speaking = false;
          resolve();
        };

        this.utterance.onerror = (event) => {
          this.speaking = false;
          reject(new Error(`Speech synthesis error: ${event.error}`));
        };

        // Start speaking
        this.speaking = true;
        window.speechSynthesis.speak(this.utterance);

      } catch (error) {
        reject(error);
      }
    });
  }

  public stop(): void {
    if (this.speaking) {
      window.speechSynthesis.cancel();
      this.speaking = false;
    }
  }

  public pause(): void {
    if (this.speaking) {
      window.speechSynthesis.pause();
    }
  }

  public resume(): void {
    if (this.speaking) {
      window.speechSynthesis.resume();
    }
  }

  public updateOptions(newOptions: Partial<TTSOptions>): void {
    this.options = { ...this.options, ...newOptions };
  }

  public isSpeaking(): boolean {
    return this.speaking;
  }
}
