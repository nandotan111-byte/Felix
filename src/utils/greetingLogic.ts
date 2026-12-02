import type { Task } from './types.ts';
import { isTaskOverdue } from './dateTime.ts';

export interface TimeGreeting {
  salutation: string;
  emoji: string;
  periodLabel: 'Morning' | 'Afternoon' | 'Evening';
}

export function getTimeBasedGreeting(
  userName: string,
  customPrefix?: string,
  now: Date = new Date(),
): TimeGreeting {
  const hour = now.getHours();
  const cleanName = userName.trim() || 'Felix';

  if (customPrefix && customPrefix.trim().length > 0) {
    const emoji = hour >= 5 && hour < 12 ? '☀️' : hour >= 12 && hour < 18 ? '🌤️' : '🌙';
    const periodLabel = hour >= 5 && hour < 12 ? 'Morning' : hour >= 12 && hour < 18 ? 'Afternoon' : 'Evening';
    return {
      salutation: `${customPrefix.trim()}, ${cleanName}!`,
      emoji,
      periodLabel,
    };
  }

  if (hour >= 5 && hour < 12) {
    return {
      salutation: `Good Morning, ${cleanName}!`,
      emoji: '☀️',
      periodLabel: 'Morning',
    };
  }

  if (hour >= 12 && hour < 18) {
    return {
      salutation: `Good Afternoon, ${cleanName}!`,
      emoji: '🌤️',
      periodLabel: 'Afternoon',
    };
  }

  return {
    salutation: `Good Evening, ${cleanName}!`,
    emoji: '🌙',
    periodLabel: 'Evening',
  };
}

export interface SmartGreetingMessage {
  headline: string;
  smartLine: string;
  tone: 'clear' | 'active' | 'overdue' | 'completed';
}

export function getSmartGreeting(
  userName: string,
  tasks: Task[],
  customPrefix?: string,
  now: Date = new Date(),
): SmartGreetingMessage {
  const cleanName = userName.trim() || 'Felix';
  const timeGreeting = getTimeBasedGreeting(cleanName, customPrefix, now);
  const periodPhrase =
    customPrefix && customPrefix.trim().length > 0
      ? `${customPrefix.trim()}, ${cleanName}`
      : `Good ${timeGreeting.periodLabel.toLowerCase()}, ${cleanName}`;

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = tasks.filter((t) => !t.completed).length;
  const overdueCount = tasks.filter((t) => isTaskOverdue(t, now)).length;

  if (totalCount === 0) {
    return {
      headline: `${timeGreeting.salutation} ${timeGreeting.emoji}`,
      smartLine: `${periodPhrase}! Your schedule is clear today. ☀️`,
      tone: 'clear',
    };
  }

  if (pendingCount === 0 && completedCount === totalCount) {
    return {
      headline: `${timeGreeting.salutation} 🎉`,
      smartLine: `Excellent work, ${cleanName}! Everything is completed. 🎉`,
      tone: 'completed',
    };
  }

  if (overdueCount > 0) {
    const plural = overdueCount === 1 ? 'task' : 'tasks';
    return {
      headline: `${timeGreeting.salutation} ${timeGreeting.emoji}`,
      smartLine: `${periodPhrase}. You have ${overdueCount} overdue ${plural} that need your attention. ⚠️`,
      tone: 'overdue',
    };
  }

  const plural = pendingCount === 1 ? 'task' : 'tasks';
  return {
    headline: `${timeGreeting.salutation} ${timeGreeting.emoji}`,
    smartLine: `${periodPhrase}! You have ${pendingCount} ${plural} waiting today. Let's get started. 💪`,
    tone: 'active',
  };
}
