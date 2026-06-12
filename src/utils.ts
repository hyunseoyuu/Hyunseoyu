import { StudyGoal, StudyLog, StudyDebtCalculation, CharacterState } from "./types";

// Helper to calculate difference in days between two YYYY-MM-DD strings
export function getDaysDifference(date1Str: string, date2Str: string): number {
  const d1 = new Date(date1Str);
  const d2 = new Date(date2Str);
  
  // Set times to midnight to calculate clear days difference
  d1.setHours(0, 0, 0, 0);
  d2.setHours(0, 0, 0, 0);
  
  const diffTime = d2.getTime() - d1.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Get dates range from startDate to endDate inclusive
export function getDatesRange(startDateStr: string, endDateStr: string): string[] {
  const dates: string[] = [];
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  start.setHours(0,0,0,0);
  end.setHours(0,0,0,0);

  const current = new Date(start);
  while (current <= end) {
    const yyyy = current.getFullYear();
    const mm = String(current.getMonth() + 1).padStart(2, '0');
    const dd = String(current.getDate()).padStart(2, '0');
    dates.push(`${yyyy}-${mm}-${dd}`);
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

// Calculate precise Study Debt parameters
export function calculateStudyDebt(
  goal: StudyGoal | null,
  logs: StudyLog[],
  todayStr: string = new Date().toISOString().split('T')[0]
): StudyDebtCalculation {
  if (!goal) {
    return {
      totalPlannedHours: 0,
      totalStudiedHours: 0,
      hourDebt: 0,
      totalPlannedScope: 0,
      totalCompletedScope: 0,
      scopeDebt: 0,
      creditRating: 'AAA',
      expectedScore: 0,
      successProbability: 100
    };
  }

  // Calculate study duration (days)
  const totalDays = Math.max(1, getDaysDifference(goal.createdAt, goal.examDate));
  const daysPassed = Math.max(1, getDaysDifference(goal.createdAt, todayStr) + 1); // include today
  
  // We cap daysPassed by totalDays to prevent calculating future debt or infinite debt past exam
  const boundedDaysPassed = Math.min(totalDays, daysPassed);

  // Planned totals up to today (including today)
  const plannedHoursPerDay = goal.dailyAvailableHours;
  const plannedScopePerDay = goal.totalScope / totalDays;

  const totalPlannedHours = boundedDaysPassed * plannedHoursPerDay;
  const totalPlannedScope = boundedDaysPassed * plannedScopePerDay;

  // Let's index logs by date for fast lookup
  const logMap = new Map<string, StudyLog>();
  logs.forEach(log => logMap.set(log.date, log));

  // Gather stats based on dates that have actually occurred
  let totalStudiedHours = 0;
  let totalCompletedScope = 0;

  const activeDates = getDatesRange(goal.createdAt, todayStr);
  
  activeDates.forEach(dateStr => {
    // Only calculate debt for days up to the exam date or today, whichever is earlier
    if (getDaysDifference(dateStr, goal.examDate) < 0) return; 

    const log = logMap.get(dateStr);
    if (log) {
      totalStudiedHours += log.studiedHours;
      totalCompletedScope += log.completedScope;
    }
  });

  // Calculate Debt
  const hourDebt = Math.max(-20, Number((totalPlannedHours - totalStudiedHours).toFixed(1)));
  const scopeDebt = Math.max(-goal.totalScope, Number((totalPlannedScope - totalCompletedScope).toFixed(1)));

  // Calculate Credit Rating based on Hour Debt
  let creditRating: StudyDebtCalculation['creditRating'] = 'AAA';
  if (hourDebt <= 0) {
    creditRating = 'AAA';
  } else if (hourDebt <= 2) {
    creditRating = 'AA';
  } else if (hourDebt <= 5) {
    creditRating = 'A';
  } else if (hourDebt <= 10) {
    creditRating = 'BBB';
  } else if (hourDebt <= 18) {
    creditRating = 'BB';
  } else if (hourDebt <= 25) {
    creditRating = 'B';
  } else if (hourDebt <= 35) {
    creditRating = 'CCC';
  } else if (hourDebt <= 50) {
    creditRating = 'D';
  } else {
    creditRating = 'F';
  }

  // Calculate Expected Score based on debt
  // Penalize based on hour debt and scope debt
  const hourPenaltyRatio = 1.2; // 1.2 point per hour debt
  const scopeDebtRatio = goal.totalScope > 0 ? (scopeDebt / goal.totalScope) * 40 : 0;
  
  let penalty = 0;
  if (hourDebt > 0) {
    penalty += hourDebt * hourPenaltyRatio;
  }
  if (scopeDebt > 0) {
    penalty += scopeDebtRatio;
  }

  // If debt is highly negative (user studied extra), we award bonus up to +5 points
  let bonus = 0;
  if (hourDebt < -5) {
    bonus = 5;
  } else if (hourDebt < 0) {
    bonus = Math.abs(hourDebt) * 0.5;
  }

  const expectedScore = Math.min(100, Math.max(10, Math.round(goal.targetScore - penalty + bonus)));

  // Calculate probability of goal success
  const successProbability = Math.min(
    99,
    Math.max(
      5,
      Math.round(
        100 - (hourDebt > 0 ? (hourDebt / Math.max(1, totalPlannedHours)) * 100 : 0) - (scopeDebt > 0 ? (scopeDebt / Math.max(1, goal.totalScope)) * 50 : 0)
      )
    )
  );

  return {
    totalPlannedHours: Number(totalPlannedHours.toFixed(1)),
    totalStudiedHours: Number(totalStudiedHours.toFixed(1)),
    hourDebt,
    totalPlannedScope: Number(totalPlannedScope.toFixed(1)),
    totalCompletedScope: Number(totalCompletedScope.toFixed(1)),
    scopeDebt,
    creditRating,
    expectedScore,
    successProbability
  };
}

// Calculate Level & XP progression
// Each level requires Level * 100 XP
export function getXPForNextLevel(level: number): number {
  return level * 100;
}

export function addXPAndCheckLevelUp(
  currentState: CharacterState,
  amount: number
): { newState: CharacterState; leveledUp: boolean } {
  let { level, xp, streak, lastCheckedDate, name } = currentState;
  xp += amount;
  let leveledUp = false;

  while (xp >= getXPForNextLevel(level)) {
    xp -= getXPForNextLevel(level);
    level += 1;
    leveledUp = true;
  }

  return {
    newState: {
      name,
      level,
      xp,
      streak,
      lastCheckedDate
    },
    leveledUp
  };
}

// Update streak status based on daily logging
export function updateStreak(
  currentState: CharacterState,
  logDateStr: string // YYYY-MM-DD
): CharacterState {
  const { lastCheckedDate, streak, name, level, xp } = currentState;
  if (!lastCheckedDate) {
    return {
      name,
      level,
      xp,
      streak: 1,
      lastCheckedDate: logDateStr
    };
  }

  const diff = getDaysDifference(lastCheckedDate, logDateStr);
  
  if (diff === 1) {
    // Consecutive day
    return {
      name,
      level,
      xp,
      streak: streak + 1,
      lastCheckedDate: logDateStr
    };
  } else if (diff > 1) {
    // Streak broken
    return {
      name,
      level,
      xp,
      streak: 1,
      lastCheckedDate: logDateStr
    };
  }
  
  // same day or past date, no change
  return currentState;
}

// Map credit ratings to descriptive labels and classes
export const CREDIT_RATING_DETAILS = {
  AAA: { label: '초건전 (AAA)', color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30 font-bold', desc: '부채 제로! 완벽한 학습 패턴입니다.' },
  AA: { label: '안정 (AA)', color: 'text-sky-500 bg-sky-500/10 border-sky-500/30 font-bold', desc: '이자가 거의 없습니다. 아주 모범적입니다.' },
  A: { label: '양호 (A)', color: 'text-teal-500 bg-teal-500/10 border-teal-500/30 font-medium', desc: '가벼운 부채가 있으나 즉시 상환 가능합니다.' },
  BBB: { label: '보통 (BBB)', color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/30 font-medium', desc: '기획한 일정을 일부 연체하고 있습니다. 분발하세요.' },
  BB: { label: '주의 (BB)', color: 'text-amber-500 bg-amber-500/10 border-amber-500/30 font-medium', desc: '체납된 학습물이 쌓이기 시작하여 경고선에 인접합니다.' },
  B: { label: '위험군 진입 (B)', color: 'text-orange-500 bg-orange-500/10 border-orange-500/30 font-medium', desc: '부채 이자율이 가파르게 성장 중입니다. 긴급 공부 수혈 필수!' },
  CCC: { label: '고경고 (CCC)', color: 'text-red-400 bg-red-400/10 border-red-400/30 font-bold', desc: '학습 회복력이 바닥나 예상 점수가 크게 추락하고 있습니다.' },
  D: { label: '채무 불이행 위험 (D)', color: 'text-rose-500 bg-rose-500/10 border-rose-500/30 font-extrabold animation-pulse', desc: '포기 위기 상태입니다. AI 코칭이 강력한 상환을 권장합니다.' },
  F: { label: '학업 부도 (F)', color: 'text-red-600 bg-red-600/10 border-red-600/30 font-black tracking-wider animate-bounce', desc: '완전한 부도 상태! 시험 불합격 경보가 최고조입니다.' }
};
