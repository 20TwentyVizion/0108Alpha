import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface TTSSettings {
  enabled: boolean;
  language: string;
  pitch: number;
  rate: number;
  volume: number;
}

interface VoiceSettings {
  inputEnabled: boolean;
  autoOutput: boolean;
  language: string;
}

interface SettingsState {
  tts: TTSSettings;
  voice: VoiceSettings;
  updateTTSSettings: (settings: Partial<TTSSettings>) => void;
  updateVoiceSettings: (settings: Partial<VoiceSettings>) => void;
  getTTSSettings: () => TTSSettings;
  getVoiceSettings: () => VoiceSettings;
}

export const settingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      tts: {
        enabled: true,
        language: 'en-US',
        pitch: 1,
        rate: 1,
        volume: 1,
      },
      voice: {
        inputEnabled: true,
        autoOutput: true,
        language: 'en-US',
      },
      updateTTSSettings: (settings) => {
        set((state) => ({
          tts: { ...state.tts, ...settings },
        }));
      },
      updateVoiceSettings: (settings) => {
        set((state) => ({
          voice: { ...state.voice, ...settings },
        }));
      },
      getTTSSettings: () => get().tts,
      getVoiceSettings: () => get().voice,
    }),
    {
      name: 'gemini-voice-settings',
    }
  )
);
