import React, { useEffect, useState } from 'react';
import type { Kid } from '../config/kids';
import type { Theme } from '../config/themes';
import { generateBirthdayStory } from '../services/geminiService';
import { canSpeak, say, stopSpeaking } from '../utils/speech';
import Card from './Card';

interface Props {
  kid: Kid;
  age?: number;
  theme: Theme;
}

const BirthdayWizard: React.FC<Props> = ({ kid, age, theme }) => {
  const [story, setStory] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => stopSpeaking, []);

  const handleGenerateStory = async () => {
    setLoading(true);
    stopSpeaking();
    setStory(await generateBirthdayStory(kid, theme, age));
    setLoading(false);
  };

  return (
    <Card theme={theme} className="max-w-2xl">
      <div className="text-center mb-6">
        <h2 className={`text-2xl sm:text-3xl font-bold mb-2 ${theme.heading}`}>{theme.wizardTitle}</h2>
        <p className={theme.mutedText}>
          {theme.wizardIntro} <b>{kid.name}</b>!
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3 mb-6">
        <button
          type="button"
          onClick={handleGenerateStory}
          disabled={loading}
          className={`px-8 py-3 rounded-full font-bold text-white text-lg shadow-lg transition-all ${
            loading ? 'bg-gray-400 cursor-not-allowed' : `${theme.button} hover:scale-105 active:scale-95`
          }`}
        >
          {loading ? 'Summoning magic… 🪄' : story ? 'Another story! 📖' : 'Tell me a story! 📖'}
        </button>
        {story && canSpeak && (
          <button
            type="button"
            onClick={() => say(story, true)}
            className="px-6 py-3 rounded-full font-bold text-gray-700 bg-white text-lg shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            🔊 Read it to me
          </button>
        )}
      </div>

      {story && (
        <div className="bg-yellow-50 rounded-xl p-6 border-2 border-dashed border-yellow-300 max-h-72 overflow-y-auto story-scroll text-left">
          <p className="text-lg text-gray-800 leading-relaxed font-medium whitespace-pre-wrap">{story}</p>
        </div>
      )}
    </Card>
  );
};

export default BirthdayWizard;
