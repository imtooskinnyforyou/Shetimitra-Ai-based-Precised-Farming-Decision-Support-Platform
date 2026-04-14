"use client";

import { useState, useEffect } from 'react';
import { Volume2, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface TTSButtonProps extends React.ComponentProps<typeof Button> {
  textToSpeak: string;
  lang?: string;
}

export function TTSButton({ textToSpeak, lang = 'en-US', className, ...props }: TTSButtonProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);
    }
  }, []);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (!isSupported || isSpeaking) return;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = lang;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  if (!isSupported) {
    return null;
  }

  return (
    <Button
      onClick={handleSpeak}
      disabled={isSpeaking}
      aria-label={t('tts.listen')}
      className={cn(className)}
      {...props}
    >
      {isSpeaking ? (
        <LoaderCircle className="animate-spin" />
      ) : (
        <Volume2 />
      )}
      <span className="sr-only">{t('tts.listen')}</span>
    </Button>
  );
}
