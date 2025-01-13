import React from 'react';
import { Switch } from '@headlessui/react';
import { settingsStore } from '../stores/settingsStore';
import { TextToSpeechService } from '../services/textToSpeech';

interface SettingsProps {
  onClose: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onClose }) => {
  const ttsSettings = settingsStore.getTTSSettings();
  const voiceSettings = settingsStore.getVoiceSettings();
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  const ttsService = React.useRef(new TextToSpeechService());

  React.useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const handleTestVoice = () => {
    if (ttsService.current) {
      ttsService.current.updateOptions({
        lang: ttsSettings.language,
        pitch: ttsSettings.pitch,
        rate: ttsSettings.rate,
        volume: ttsSettings.volume,
      });
      ttsService.current.speak('Hello! This is a test of the text-to-speech settings.');
    }
  };

  const languages = Array.from(new Set(voices.map(voice => voice.lang))).sort();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-semibold mb-6">Settings</h2>

          {/* Voice Input Settings */}
          <div className="mb-8">
            <h3 className="text-lg font-medium mb-4">Voice Input</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">
                  Enable Voice Input
                </label>
                <Switch
                  checked={voiceSettings.inputEnabled}
                  onChange={(checked) => 
                    settingsStore.updateVoiceSettings({ inputEnabled: checked })
                  }
                  className={`${
                    voiceSettings.inputEnabled ? 'bg-blue-600' : 'bg-gray-200'
                  } relative inline-flex h-6 w-11 items-center rounded-full`}
                >
                  <span className="sr-only">Enable voice input</span>
                  <span
                    className={`${
                      voiceSettings.inputEnabled ? 'translate-x-6' : 'translate-x-1'
                    } inline-block h-4 w-4 transform rounded-full bg-white transition`}
                  />
                </Switch>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">
                  Auto Voice Output
                </label>
                <Switch
                  checked={voiceSettings.autoOutput}
                  onChange={(checked) =>
                    settingsStore.updateVoiceSettings({ autoOutput: checked })
                  }
                  className={`${
                    voiceSettings.autoOutput ? 'bg-blue-600' : 'bg-gray-200'
                  } relative inline-flex h-6 w-11 items-center rounded-full`}
                >
                  <span className="sr-only">Enable auto voice output</span>
                  <span
                    className={`${
                      voiceSettings.autoOutput ? 'translate-x-6' : 'translate-x-1'
                    } inline-block h-4 w-4 transform rounded-full bg-white transition`}
                  />
                </Switch>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Voice Language
                </label>
                <select
                  value={voiceSettings.language}
                  onChange={(e) =>
                    settingsStore.updateVoiceSettings({ language: e.target.value })
                  }
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  {languages.map((lang) => (
                    <option key={lang} value={lang}>
                      {new Intl.DisplayNames([lang], { type: 'language' }).of(lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* TTS Settings */}
          <div className="mb-8">
            <h3 className="text-lg font-medium mb-4">Text-to-Speech</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">
                  Enable TTS
                </label>
                <Switch
                  checked={ttsSettings.enabled}
                  onChange={(checked) =>
                    settingsStore.updateTTSSettings({ enabled: checked })
                  }
                  className={`${
                    ttsSettings.enabled ? 'bg-blue-600' : 'bg-gray-200'
                  } relative inline-flex h-6 w-11 items-center rounded-full`}
                >
                  <span className="sr-only">Enable text-to-speech</span>
                  <span
                    className={`${
                      ttsSettings.enabled ? 'translate-x-6' : 'translate-x-1'
                    } inline-block h-4 w-4 transform rounded-full bg-white transition`}
                  />
                </Switch>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Voice Speed
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={ttsSettings.rate}
                  onChange={(e) =>
                    settingsStore.updateTTSSettings({ rate: parseFloat(e.target.value) })
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>0.5x</span>
                  <span>{ttsSettings.rate}x</span>
                  <span>2x</span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Voice Pitch
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={ttsSettings.pitch}
                  onChange={(e) =>
                    settingsStore.updateTTSSettings({ pitch: parseFloat(e.target.value) })
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Low</span>
                  <span>{ttsSettings.pitch}</span>
                  <span>High</span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Volume
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={ttsSettings.volume}
                  onChange={(e) =>
                    settingsStore.updateTTSSettings({ volume: parseFloat(e.target.value) })
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>0%</span>
                  <span>{Math.round(ttsSettings.volume * 100)}%</span>
                  <span>100%</span>
                </div>
              </div>

              <button
                onClick={handleTestVoice}
                className="w-full mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Test Voice
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t rounded-b-lg">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
