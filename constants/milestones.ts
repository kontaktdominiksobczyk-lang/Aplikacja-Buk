export interface Milestone {
  days: number;
  label: string;
  emoji: string;
  description: string;
}

export const milestones: Milestone[] = [
  { days: 1, label: '1 dzień', emoji: '🌱', description: 'Pierwszy krok!' },
  { days: 3, label: '3 dni', emoji: '✨', description: 'Dobry początek!' },
  { days: 7, label: '1 tydzień', emoji: '🎯', description: 'Tydzień bez zakładów!' },
  { days: 14, label: '2 tygodnie', emoji: '💪', description: 'Dwa tygodnie silnej woli!' },
  { days: 30, label: '1 miesiąc', emoji: '🏆', description: 'Miesiąc wolności!' },
  { days: 60, label: '2 miesiące', emoji: '🌟', description: 'Dwa miesiące!' },
  { days: 90, label: '3 miesiące', emoji: '💎', description: 'Kwartał bez nałogu!' },
  { days: 180, label: '6 miesięcy', emoji: '🎖️', description: 'Pół roku!' },
  { days: 365, label: '1 rok', emoji: '👑', description: 'Rok wolności!' },
];

export function getCurrentMilestone(days: number): Milestone | null {
  const achieved = milestones.filter((m) => days >= m.days);
  return achieved.length > 0 ? achieved[achieved.length - 1] : null;
}

export function getNextMilestone(days: number): Milestone | null {
  return milestones.find((m) => m.days > days) ?? null;
}
