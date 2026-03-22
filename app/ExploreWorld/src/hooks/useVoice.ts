import * as Speech from 'expo-speech';

export const useVoice = () => {
  const speak = (text: string, options?: Speech.SpeechOptions) => {
    Speech.stop();
    Speech.speak(text, {
      language: 'en-IN',
      pitch: 1.0,
      rate: 0.9,
      ...options,
    });
  };

  const stop = () => Speech.stop();

  const isSpeaking = () => Speech.isSpeakingAsync();

  return { speak, stop, isSpeaking };
};
