export interface StudyGoal {
  id?: string; // unique identifier for multi-subject goal
  examName: string;
  examDate: string; // YYYY-MM-DD
  targetScore: number;
  subjectName: string;
  totalScope: number; // e.g. pages or chapters
  dailyAvailableHours: number;
  createdAt: string; // YYYY-MM-DD
  userAge?: number;
}

export interface StudyLog {
  goalId?: string; // maps to a specific StudyGoal ID
  date: string; // YYYY-MM-DD
  studiedHours: number;
  completedScope: number;
  isCompleted: boolean;
  notes?: string;
}

export interface TodoItem {
  id: string;
  goalId?: string; // optional association with a specific subject
  text: string;
  completed: boolean;
  date: string; // YYYY-MM-DD
  xpAwarded?: boolean; // track if xp has been awarded for checking this off
}

export interface CharacterState {
  name: string;
  level: number;
  xp: number;
  streak: number;
  lastCheckedDate?: string; // YYYY-MM-DD
}

export interface AIDailyPlan {
  dayNum: number;
  topic: string;
  hoursRequired: number;
  scopeUnit: string; // e.g., "Page 1-20" or "Chapter 1"
}

export interface AIWeeklyPlan {
  weekNum: number;
  topic: string;
  focus: string;
}

export interface AIPlanResponse {
  dailyPlan: AIDailyPlan[];
  weeklyPlan: AIWeeklyPlan[];
  debtWarning: string;
  successProbability: number; // 0 to 100
  studyTips: string[];
}

export interface StudyDebtCalculation {
  totalPlannedHours: number;
  totalStudiedHours: number;
  hourDebt: number; // Planned - Actual (can be negative if over-performed)
  totalPlannedScope: number;
  totalCompletedScope: number;
  scopeDebt: number; // Planned - Actual
  creditRating: 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC' | 'D' | 'F';
  expectedScore: number;
  successProbability: number;
}
