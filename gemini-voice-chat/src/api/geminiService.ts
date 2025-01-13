import {
  GoogleGenerativeAI,
  GenerativeModel,
  GenerationConfig,
  SafetySetting,
  HarmCategory,
  HarmBlockThreshold,
  ChatSession,
} from '@google/generative-ai';

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

interface GeminiServiceConfig {
  temperature?: number;
  topK?: number;
  topP?: number;
  maxOutputTokens?: number;
}

export class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: GenerativeModel;
  private chat: ChatSession | null = null;
  private history: ChatMessage[] = [];

  constructor(
    apiKey: string,
    config: GeminiServiceConfig = {}
  ) {
    if (!apiKey) {
      throw new Error('Gemini API key is required');
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    
    // Configure the model
    const generationConfig: GenerationConfig = {
      temperature: config.temperature ?? 0.9,
      topK: config.topK ?? 40,
      topP: config.topP ?? 0.8,
      maxOutputTokens: config.maxOutputTokens ?? 2048,
    };

    // Configure safety settings
    const safetySettings: SafetySetting[] = [
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
    ];

    this.model = this.genAI.getGenerativeModel({
      model: 'gemini-pro',
      generationConfig,
      safetySettings,
    });

    // Initialize chat
    this.startNewChat();
  }

  private startNewChat(): void {
    this.chat = this.model.startChat({
      history: this.history,
    });
  }

  public async sendMessage(message: string): Promise<string> {
    try {
      if (!this.chat) {
        this.startNewChat();
      }

      // Add user message to history
      this.history.push({
        role: 'user',
        content: message,
      });

      // Get response from Gemini
      const result = await this.chat!.sendMessage(message);
      const response = await result.response;
      const responseText = response.text();

      // Add model response to history
      this.history.push({
        role: 'model',
        content: responseText,
      });

      // Keep history limited to last 10 messages
      if (this.history.length > 20) {
        this.history = this.history.slice(-20);
        // Restart chat with truncated history
        this.startNewChat();
      }

      return responseText;

    } catch (error: any) {
      console.error('Error in Gemini chat:', error);
      
      // Handle specific error types
      if (error.message?.includes('API key')) {
        throw new Error('Invalid API key. Please check your Gemini API key configuration.');
      }
      
      if (error.message?.includes('quota')) {
        throw new Error('API quota exceeded. Please try again later.');
      }

      if (error.message?.includes('blocked')) {
        throw new Error('Message was blocked by safety settings. Please try rephrasing your message.');
      }

      // Generic error
      throw new Error('Failed to get response from Gemini. Please try again.');
    }
  }

  public async sendMessageStream(
    message: string,
    onChunk: (chunk: string) => void
  ): Promise<void> {
    try {
      if (!this.chat) {
        this.startNewChat();
      }

      // Add user message to history
      this.history.push({
        role: 'user',
        content: message,
      });

      // Get streaming response from Gemini
      const result = await this.chat!.sendMessageStream(message);
      
      let fullResponse = '';
      
      for await (const chunk of result.stream) {
        const chunkText = chunk.text();
        fullResponse += chunkText;
        onChunk(chunkText);
      }

      // Add complete response to history
      this.history.push({
        role: 'model',
        content: fullResponse,
      });

      // Keep history limited to last 20 messages
      if (this.history.length > 20) {
        this.history = this.history.slice(-20);
        this.startNewChat();
      }

    } catch (error: any) {
      console.error('Error in Gemini stream:', error);
      throw this.handleError(error);
    }
  }

  private handleError(error: any): Error {
    if (error.message?.includes('API key')) {
      return new Error('Invalid API key. Please check your Gemini API key configuration.');
    }
    
    if (error.message?.includes('quota')) {
      return new Error('API quota exceeded. Please try again later.');
    }

    if (error.message?.includes('blocked')) {
      return new Error('Message was blocked by safety settings. Please try rephrasing your message.');
    }

    return new Error('Failed to get response from Gemini. Please try again.');
  }

  public getHistory(): ChatMessage[] {
    return [...this.history];
  }

  public clearHistory(): void {
    this.history = [];
    this.startNewChat();
  }
}
