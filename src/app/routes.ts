// FLARE Node - Route Definitions
// Sprint 0: Central route configuration

export type RouteId = 
  | 'home'
  | 'quests'
  | 'hive'
  | 'vault'
  | 'hall'
  | 'avatar'
  // Teacher routes
  | 'classroom'
  | 'forge'
  | 'guide'
  | 'analytics'
  | 'bank'
  | 'sos';

export interface RouteConfig {
  id: RouteId;
  labelKey: string; // key in LOCALES
  icon: string; // lucide icon name
  teacherOnly?: boolean;
}

export const STUDENT_ROUTES: RouteConfig[] = [
  { id: 'home', labelKey: 'home', icon: 'Home' },
  { id: 'quests', labelKey: 'quests', icon: 'Map' },
  { id: 'hive', labelKey: 'hive', icon: 'MessageSquare' },
  { id: 'vault', labelKey: 'vault', icon: 'Shield' },
  { id: 'hall', labelKey: 'fame', icon: 'Trophy' },
  { id: 'avatar', labelKey: 'avatar', icon: 'Users' },
];

export const TEACHER_ROUTES: RouteConfig[] = [
  { id: 'home', labelKey: 'home', icon: 'Layout', teacherOnly: true },
  { id: 'classroom', labelKey: 'My Classes', icon: 'Users', teacherOnly: true },
  { id: 'forge', labelKey: 'Forge Quest', icon: 'Sword', teacherOnly: true },
  { id: 'guide', labelKey: 'Grading', icon: 'ShieldCheck', teacherOnly: true },
  { id: 'analytics', labelKey: 'Reports', icon: 'BarChart3', teacherOnly: true },
  { id: 'bank', labelKey: 'Question Bank', icon: 'Database', teacherOnly: true },
];
