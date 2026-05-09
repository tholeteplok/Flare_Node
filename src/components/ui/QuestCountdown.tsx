// FLARE Node - Quest Countdown Component
// Sprint 0: Extracted from App.tsx

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface QuestCountdownProps {
  deadline?: string;
  className?: string;
}

export function QuestCountdown({ deadline, className }: QuestCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    if (!deadline) {
      setTimeLeft('--');
      return;
    }

    const targetDate = new Date(deadline);
    const isDate = !isNaN(targetDate.getTime());

    if (!isDate) {
      setTimeLeft(deadline);
      return;
    }

    const updateTimer = () => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft('Expired');
        setIsUrgent(true);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (diff < 1000 * 60 * 60) {
        setIsUrgent(true);
      } else {
        setIsUrgent(false);
      }

      const parts = [];
      if (days > 0) parts.push(`${days}d`);
      if (hours > 0) parts.push(`${hours}h`);
      if (minutes > 0 || (hours > 0 && days === 0)) parts.push(`${minutes}m`);
      if (days === 0 && hours === 0) parts.push(`${seconds}s`);

      setTimeLeft(parts.join(' '));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  return (
    <span className={cn(className, isUrgent && "animate-pulse text-rose-600")}>
      {timeLeft}
    </span>
  );
}
