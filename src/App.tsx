import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, Calendar, Award, Flame, AlertCircle, TrendingDown, CheckCircle2, 
  Settings, Bot, CreditCard, RotateCcw, Plus, Trash2, ShieldAlert, BadgePercent, 
  Check, X, Sparkles, User, FileText, BarChart2, Lightbulb 
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from "recharts";

import { StudyGoal, StudyLog, CharacterState, AIPlanResponse, StudyDebtCalculation, TodoItem } from "./types";
import { calculateStudyDebt, addXPAndCheckLevelUp, updateStreak, CREDIT_RATING_DETAILS, getDaysDifference, getDatesRange } from "./utils";
import StudyBuddy from "./components/StudyBuddy";

const DEMO_TODOS: TodoItem[] = [
  { id: "demo-todo-1", text: "주간 핵심 이론 요약 교재 정독", completed: true, date: new Date().toISOString().split('T')[0], xpAwarded: true },
  { id: "demo-todo-2", text: "정보처리기사 기출 오답 역행 분석", completed: false, date: new Date().toISOString().split('T')[0] },
  { id: "demo-todo-3", text: "핵심 SQL DDL/DML 구문 5개 작성하기", completed: false, date: new Date().toISOString().split('T')[0] },
];

// Initial Demo/Seed Data so the user has immediate visual feedback
const DEMO_GOAL: StudyGoal = {
  examName: "정보처리기사 실기 시험",
  examDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days later
  targetScore: 85,
  subjectName: "소프트웨어 설계 및 데이터베이스 SQL",
  totalScope: 50, // 50 chapters
  dailyAvailableHours: 3,
  createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days ago
};

const DEMO_LOGS: StudyLog[] = [
  // 5 days ago
  { 
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], 
    studiedHours: 3, 
    completedScope: 3.5, 
    isCompleted: true,
    notes: "AI가 추천해 준 1일차 교안을 성실히 학습 완료!" 
  },
  // 4 days ago
  { 
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], 
    studiedHours: 1, 
    completedScope: 1, 
    isCompleted: false,
    notes: "급한 약속으로 공부 미달. 복리 부채 발생 경조사." 
  },
  // 3 days ago - Skipped completely
  { 
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], 
    studiedHours: 0, 
    completedScope: 0, 
    isCompleted: false,
    notes: "심각한 게임 과몰입으로 공부 전면 연체." 
  },
  // 2 days ago
  { 
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], 
    studiedHours: 4, 
    completedScope: 4.5, 
    isCompleted: true,
    notes: "긴장감에 어제 빚까지 포함해서 야근 상환!" 
  },
  // 1 day ago - Skipped today's pre-logs
  { 
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], 
    studiedHours: 0.5, 
    completedScope: 0.5, 
    isCompleted: false,
    notes: "겨우 책만 펴고 잤음... 부도 경고 알림." 
  },
];

const DEMO_CHARACTER: CharacterState = {
  name: "용용이 (Yongyong)",
  level: 2,
  xp: 45,
  streak: 2,
  lastCheckedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
};

const DEMO_AI_PLAN: AIPlanResponse = {
  dailyPlan: [
    { dayNum: 1, topic: "요구사항 확인 및 화면 모델 설계 구조 파악", hoursRequired: 3, scopeUnit: "1장 - 5장 정독" },
    { dayNum: 2, topic: "데이터베이스 핵심 키, 제약 조건, 관계 모델 도출", hoursRequired: 3, scopeUnit: "6장 - 10장 정독 및 기출" },
    { dayNum: 3, topic: "SQL 작성 및 DDL/DML 기초 마스터", hoursRequired: 3, scopeUnit: "11장 - 150페이지까지 연습장 코딩" },
    { dayNum: 4, topic: "서브쿼리, 조인 및 그룹 연산자 고효율 패턴 분석", hoursRequired: 3, scopeUnit: "실기 빈출 SQL 30문항 학습" },
    { dayNum: 5, topic: "인터페이스 및 소프트웨어 통합 검증 이론 요약", hoursRequired: 3, scopeUnit: "오류 보고서 및 테스트 시나리오 분석" },
    { dayNum: 6, topic: "애플리케이션 성능 개선 및 정적/동적 소스 검증", hoursRequired: 3, scopeUnit: "25장 - 30장 핵심 요약 정리" },
    { dayNum: 7, topic: "누적 기출문제 모의 오답 역전 상환", hoursRequired: 3, scopeUnit: "3개년 오답 오답 노트 3바퀴 정독" },
  ],
  weeklyPlan: [
    { weekNum: 1, topic: "데이터 및 SW 모델링 기본 골조 습득", focus: "기초 SQL 및 설계 다이어그램 완벽 숙지" },
    { weekNum: 2, topic: "실기 기출 문제 변조 패턴 분석 및 시간 절약 스킬", focus: "학습 부채 조기 0시간 수혈 완료" },
  ],
  debtWarning: "⚡ 현재 계획 대비 누적 체납 부채가 약 7시간 발생했습니다! 이 상태로 연체이자(학업 손실)가 복리로 과다 발생할 경우, 목표 점수인 85점에서 17점 추락한 68점으로 예상되어 불합격 존(Zone)으로 미끄러질 위기입니다. 오늘 즉시 '정기 공부 점프'를 감행하세요!",
  successProbability: 62,
  studyTips: [
    "밀린 학습(부채)은 주말이나 다음 날에 일찍 배분하여 복리 학업 탈진을 방지하십시오.",
    "SQL 부채는 암기만으론 해결되지 않으니 꼭 손 코딩으로 눈에 익혀 오차를 상환하십시오.",
    "매일 밤 데비의 표정을 보고 초건전 AAA 등급을 되찾는 것을 하루의 최고 목표로 삼으세요."
  ]
};

export default function App() {
  // Tabs: 'dashboard', 'setup', 'aiplan', 'record'
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  
  // App States
  const [goals, setGoals] = useState<StudyGoal[]>([]);
  const [activeGoalId, setActiveGoalId] = useState<string | null>(null);
  const [logs, setLogs] = useState<StudyLog[]>([]);
  const [character, setCharacter] = useState<CharacterState>(DEMO_CHARACTER);
  const [aiPlans, setAiPlans] = useState<{ [goalId: string]: AIPlanResponse }>({});
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [newTodoText, setNewTodoText] = useState<string>("");
  
  // Custom Daily Plan Editing States
  const [editingDayNum, setEditingDayNum] = useState<number | null>(null);
  const [editTopic, setEditTopic] = useState("");
  const [editHours, setEditHours] = useState<number>(3);
  const [editScope, setEditScope] = useState("");
  
  // App system indicators
  const [isDemo, setIsDemo] = useState<boolean>(true);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Form States for Goal Setup
  const [examName, setExamName] = useState("");
  const [examDate, setExamDate] = useState("");
  const [targetScore, setTargetScore] = useState(80);
  const [subjectName, setSubjectName] = useState("");
  const [totalScope, setTotalScope] = useState(30);
  const [dailyAvailableHours, setDailyAvailableHours] = useState(3);
  const [userAge, setUserAge] = useState<number | "">("");

  // Form States for Record Log
  const [recordHours, setRecordHours] = useState(3);
  const [recordScope, setRecordScope] = useState(2);
  const [recordStatus, setRecordStatus] = useState<boolean>(true);
  const [recordNotes, setRecordNotes] = useState("");
  const [recordDate, setRecordDate] = useState(new Date().toISOString().split('T')[0]);

  // Level Up Popup state
  const [levelUpPopup, setLevelUpPopup] = useState<string | null>(null);

  // Computed state variables to minimize modifications in rest of the application
  const goal = goals.find(g => g.id === activeGoalId) || goals[0] || null;
  const aiPlan = goal ? aiPlans[goal.id] || null : null;

  // Load Initial Data
  useEffect(() => {
    const savedGoalStr = localStorage.getItem("SD_GOAL");
    const savedGoalsStr = localStorage.getItem("SD_GOALS");
    const savedLogsStr = localStorage.getItem("SD_LOGS");
    const savedAiPlansStr = localStorage.getItem("SD_AI_PLANS");
    const savedCharStr = localStorage.getItem("SD_CHARACTER");
    const savedTodosStr = localStorage.getItem("SD_TODOS");

    let loadedGoals: StudyGoal[] = [];
    let loadedActiveId: string | null = null;
    let loadedLogs: StudyLog[] = [];
    let loadedAiPlans: { [key: string]: AIPlanResponse } = {};
    let loadedChar = savedCharStr ? JSON.parse(savedCharStr) : DEMO_CHARACTER;
    let loadedTodos: TodoItem[] = [];

    if (savedGoalsStr) {
      loadedGoals = JSON.parse(savedGoalsStr);
      loadedActiveId = localStorage.getItem("SD_ACTIVE_GOAL_ID") || (loadedGoals[0]?.id || null);
      loadedLogs = savedLogsStr ? JSON.parse(savedLogsStr) : [];
      loadedAiPlans = savedAiPlansStr ? JSON.parse(savedAiPlansStr) : {};
      loadedTodos = savedTodosStr ? JSON.parse(savedTodosStr) : [];
      setIsDemo(false);
    } else if (savedGoalStr) {
      // Migrate old single-goal setup
      const oldGoal: StudyGoal = JSON.parse(savedGoalStr);
      const migratedId = oldGoal.id || `migrated-${Date.now()}`;
      oldGoal.id = migratedId;
      loadedGoals = [oldGoal];
      loadedActiveId = migratedId;
      
      const oldLogs: StudyLog[] = savedLogsStr ? JSON.parse(savedLogsStr) : [];
      loadedLogs = oldLogs.map(l => ({ ...l, goalId: l.goalId || migratedId }));
      
      const savedAi = localStorage.getItem("SD_AI_PLAN");
      if (savedAi) {
        loadedAiPlans[migratedId] = JSON.parse(savedAi);
      }
      loadedTodos = savedTodosStr ? JSON.parse(savedTodosStr) : [];
      setIsDemo(false);
    } else {
      // Load Seed/Demo Data
      const demoId = "demo-subject";
      const demoGoal: StudyGoal = { ...DEMO_GOAL, id: demoId };
      loadedGoals = [demoGoal];
      loadedActiveId = demoId;
      loadedLogs = DEMO_LOGS.map(l => ({ ...l, goalId: demoId }));
      loadedAiPlans[demoId] = DEMO_AI_PLAN;
      loadedChar = DEMO_CHARACTER;
      loadedTodos = DEMO_TODOS;
      setIsDemo(true);
    }

    setGoals(loadedGoals);
    setActiveGoalId(loadedActiveId);
    setLogs(loadedLogs);
    setAiPlans(loadedAiPlans);
    setCharacter(loadedChar);
    setTodos(loadedTodos);
  }, []);

  // Save states helper
  const saveToLocalStorage = (
    newGoals: StudyGoal[], 
    newActiveId: string | null, 
    newLogs: StudyLog[], 
    newChar: CharacterState, 
    newAiPlans: { [key: string]: AIPlanResponse },
    newTodos: TodoItem[] = todos
  ) => {
    if (newGoals.length > 0) {
      localStorage.setItem("SD_GOALS", JSON.stringify(newGoals));
      if (newActiveId) {
        localStorage.setItem("SD_ACTIVE_GOAL_ID", newActiveId);
      } else {
        localStorage.removeItem("SD_ACTIVE_GOAL_ID");
      }
      localStorage.setItem("SD_LOGS", JSON.stringify(newLogs));
      localStorage.setItem("SD_CHARACTER", JSON.stringify(newChar));
      localStorage.setItem("SD_AI_PLANS", JSON.stringify(newAiPlans));
      localStorage.setItem("SD_TODOS", JSON.stringify(newTodos));
      setIsDemo(false);
    } else {
      localStorage.clear();
      setIsDemo(true);
    }
  };

  // Switch from Demo to Fresh or Reset everything
  const handleReset = () => {
    if (confirm("모든 학습 데이터와 계획을 완전 리셋하시겠습니까?")) {
      localStorage.removeItem("SD_GOALS");
      localStorage.removeItem("SD_ACTIVE_GOAL_ID");
      localStorage.removeItem("SD_LOGS");
      localStorage.removeItem("SD_CHARACTER");
      localStorage.removeItem("SD_AI_PLANS");
      localStorage.removeItem("SD_GOAL");
      localStorage.removeItem("SD_AI_PLAN");
      localStorage.removeItem("SD_TODOS");

      setGoals([]);
      setActiveGoalId(null);
      setLogs([]);
      setTodos([]);
      setCharacter({
        name: "용용이 (Yongyong)",
        level: 1,
        xp: 0,
        streak: 0,
      });
      setAiPlans({});
      setIsDemo(false);
      setExamName("");
      setExamDate("");
      setTargetScore(80);
      setSubjectName("");
      setTotalScope(30);
      setDailyAvailableHours(3);
      setUserAge("");
      setActiveTab("setup");
      showFeedback("학습기록이 초기화되었습니다. 새로운 목표를 설정해주세요!", "success");
    }
  };

  // Todo Handlers
  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;

    const newTodo: TodoItem = {
      id: `todo-${Date.now()}`,
      goalId: goal?.id, // associate with currently active subject if available
      text: newTodoText.trim(),
      completed: false,
      date: new Date().toISOString().split('T')[0],
    };

    const updatedTodos = [...todos, newTodo];
    setTodos(updatedTodos);
    setNewTodoText("");
    saveToLocalStorage(goals, activeGoalId, logs, character, aiPlans, updatedTodos);
    showFeedback("새로운 투두가 추가되었습니다! 완수 후 아기용에게 경험치를 주세요 🐲", "success");
  };

  const handleToggleTodo = (todoId: string) => {
    let xpDiff = 0;
    
    const updatedTodos = todos.map(todo => {
      if (todo.id === todoId) {
        const nextCompleted = !todo.completed;
        let nextXpAwarded = todo.xpAwarded;
        
        if (nextCompleted && !todo.xpAwarded) {
          xpDiff += 15;
          nextXpAwarded = true;
        } else if (!nextCompleted && todo.xpAwarded) {
          xpDiff -= 15;
          nextXpAwarded = false;
        }

        return {
          ...todo,
          completed: nextCompleted,
          xpAwarded: nextXpAwarded
        };
      }
      return todo;
    });

    setTodos(updatedTodos);

    let updatedChar = { ...character };
    if (xpDiff !== 0) {
      const { newState, leveledUp } = addXPAndCheckLevelUp(character, xpDiff);
      updatedChar = newState;
      setCharacter(updatedChar);

      if (leveledUp && xpDiff > 0) {
        setLevelUpPopup(`급성장 완료! 레벨 ${newState.level} 달성! 🎉\n부채 상환 능력이 향상되었습니다!`);
      } else if (xpDiff > 0) {
        showFeedback(`할 일 완료! 아기용 '용용이'가 +15 XP를 획득했습니다! 🐲✨`, "success");
      } else {
        showFeedback(`할 일 취소로 경험치가 일부 회수되었습니다.`, "error");
      }
    }

    saveToLocalStorage(goals, activeGoalId, logs, updatedChar, aiPlans, updatedTodos);
  };

  const handleDeleteTodo = (todoId: string) => {
    const todoToDelete = todos.find(t => t.id === todoId);
    const updatedTodos = todos.filter(todo => todo.id !== todoId);
    setTodos(updatedTodos);

    let updatedChar = { ...character };
    if (todoToDelete?.completed && todoToDelete.xpAwarded) {
      const { newState } = addXPAndCheckLevelUp(character, -15);
      updatedChar = newState;
      setCharacter(updatedChar);
    }

    saveToLocalStorage(goals, activeGoalId, logs, updatedChar, aiPlans, updatedTodos);
    showFeedback("할 일이 삭제되었습니다.", "success");
  };

  // Feedback Notification trigger
  const showFeedback = (text: string, type: "success" | "error") => {
    setFeedbackMsg({ text, type });
    setTimeout(() => {
      setFeedbackMsg(null);
    }, 4500);
  };

  // Submit Goal
  const handleGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examName || !examDate || !subjectName || !totalScope || !dailyAvailableHours) {
      showFeedback("모든 값을 정확히 입력해주세요.", "error");
      return;
    }

    const isFirstRealSetup = isDemo || goals.some(g => g.id === "demo-subject");
    const newGoalId = `goal-${Date.now()}`;
    const newGoal: StudyGoal = {
      id: newGoalId,
      examName,
      examDate,
      targetScore: Number(targetScore),
      subjectName,
      totalScope: Number(totalScope),
      dailyAvailableHours: Number(dailyAvailableHours),
      userAge: userAge ? Number(userAge) : undefined,
      createdAt: new Date().toISOString().split('T')[0],
    };

    let updatedGoals: StudyGoal[] = [];
    let updatedLogs: StudyLog[] = [];
    let updatedChar = { ...character };

    if (isFirstRealSetup) {
      updatedGoals = [newGoal];
      updatedLogs = []; // clear demo logs
      updatedChar = {
        name: character.name || "용용이 (Yongyong)",
        level: character.level || 1,
        xp: character.xp || 0,
        streak: character.streak || 0,
      };
    } else {
      updatedGoals = [...goals, newGoal];
      updatedLogs = [...logs];
    }

    setGoals(updatedGoals);
    setActiveGoalId(newGoalId);
    setLogs(updatedLogs);
    setCharacter(updatedChar);

    saveToLocalStorage(updatedGoals, newGoalId, updatedLogs, updatedChar, aiPlans);
    showFeedback("새 과목 목표가 수립되었습니다! AI 분석 기반 공부 계획을 작성합니다...", "success");

    // Automatically trigger AI Planner generation
    await generateAIPlan(newGoal, updatedChar, updatedGoals, updatedLogs);
  };

  // Trigger Gemini AI generation for Study Plan
  const generateAIPlan = async (
    targetGoal: StudyGoal, 
    targetChar: CharacterState, 
    currentGoals: StudyGoal[] = goals, 
    currentLogs: StudyLog[] = logs
  ) => {
    setLoadingAi(true);
    setActiveTab("aiplan");

    const goalId = targetGoal.id || "default";

    try {
      const response = await fetch("/api/ai/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(targetGoal),
      });

      if (!response.ok) {
        throw new Error("AI Server error response");
      }

      const generatedPlan: AIPlanResponse = await response.json();
      
      const updatedAiPlans = { ...aiPlans, [goalId]: generatedPlan };
      setAiPlans(updatedAiPlans);
      
      saveToLocalStorage(currentGoals, goalId, currentLogs, targetChar, updatedAiPlans);
      showFeedback(`[${targetGoal.subjectName}] AI 맞춤형 학습 계획 및 부채 독촉장이 발급되었습니다!`, "success");
    } catch (err) {
      console.error(err);
      showFeedback("AI 계획 호출에 실패했습니다. 기본 이자 계획으로 대체합니다.", "error");
      
      // Fallback plan
      const fallbackPlan: AIPlanResponse = {
        dailyPlan: Array.from({ length: 7 }).map((_, i) => ({
          dayNum: i + 1,
          topic: `${targetGoal.subjectName} 전주 범위 기출 오답 및 잔액 상환 (Day ${i + 1})`,
          hoursRequired: targetGoal.dailyAvailableHours,
          scopeUnit: `전범위의 ${Math.round(100 / 7)}% 마크`
        })),
        weeklyPlan: [
          { weekNum: 1, topic: `${targetGoal.subjectName} 기출 회독 풀이`, focus: "기초 빈출 문항 암기" }
        ],
        debtWarning: "⚠️ 경고: AI 분석 서버 지연으로 간이 스케줄링 모델로 보간되었습니다. 매일 학습 부채 상환을 지체할 시 고율의 등급 불이익이 발생합니다.",
        successProbability: 75,
        studyTips: ["학습 빚 상환을 미루지 말고 가급적 즉시 처리하십시오."]
      };
      
      const updatedAiPlans = { ...aiPlans, [goalId]: fallbackPlan };
      setAiPlans(updatedAiPlans);
      saveToLocalStorage(currentGoals, goalId, currentLogs, targetChar, updatedAiPlans);
    } finally {
      setLoadingAi(false);
    }
  };

  // Helper to let the user update a specific day's study plan manually
  const handleUpdateDailyPlan = (dayNum: number, updatedFields: { topic: string, hoursRequired: number, scopeUnit: string }) => {
    if (!goal) return;
    const currentPlan = aiPlans[goal.id || "default"] || aiPlan;
    if (!currentPlan) return;

    const updatedDailyPlan = currentPlan.dailyPlan.map(d => {
      if (d.dayNum === dayNum) {
        return { ...d, ...updatedFields };
      }
      return d;
    });

    const updatedPlan = { ...currentPlan, dailyPlan: updatedDailyPlan };
    const updatedAiPlans = { ...aiPlans, [goal.id || "default"]: updatedPlan };
    setAiPlans(updatedAiPlans);
    saveToLocalStorage(goals, activeGoalId, logs, character, updatedAiPlans);
    showFeedback(`DAY ${dayNum} 계획이 업데이트되었습니다!`, "success");
    setEditingDayNum(null);
  };

  // Helper to create a direct manual plan skeleton if no plan exists or user wants to build own
  const handleCreateManualPlan = () => {
    if (!goal) return;
    const manualPlan: AIPlanResponse = {
      dailyPlan: Array.from({ length: 7 }).map((_, i) => ({
        dayNum: i + 1,
        topic: `${goal.subjectName} 학습 계획 (Day ${i + 1})`,
        hoursRequired: goal.dailyAvailableHours || 3,
        scopeUnit: `전범위의 ${Math.round(100 / 7)}%`
      })),
      weeklyPlan: [
        { weekNum: 1, topic: `${goal.subjectName} 주간 기출 분석`, focus: "자습 기반의 오답풀이 및 상환" }
      ],
      debtWarning: "⚠️ 경고: 수동 수립 계획입니다. 매일 할당된 학습 시간을 이행하지 않고 부채를 지체할 시 고율의 가상 등급 하락이 적용됩니다.",
      successProbability: 80,
      studyTips: ["직접 세운 세부 학습 계획을 준수하여 상환을 성실히 이행해 보세요."]
    };

    const updatedAiPlans = { ...aiPlans, [goal.id || "default"]: manualPlan };
    setAiPlans(updatedAiPlans);
    saveToLocalStorage(goals, activeGoalId, logs, character, updatedAiPlans);
    showFeedback(`[${goal.subjectName}] 수동 학습 계획서가 작성되었습니다! 각 일자별 수정을 시작해보세요.`, "success");
  };

  // Submit Study Record (Log Today's Study)
  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal) {
      showFeedback("먼저 목표를 수립하셔야 기록이 가능합니다.", "error");
      return;
    }

    const todayStr = recordDate;
    
    // Filter only this subject's logs for date collisions, keeping other subjects' logs
    const otherSubjectsLogs = logs.filter(l => l.goalId !== goal.id);
    const thisSubjectLogs = logs.filter(l => l.goalId === goal.id);
    const filteredThisSubjectLogs = thisSubjectLogs.filter(l => l.date !== todayStr);
    
    const newLog: StudyLog = {
      goalId: goal.id,
      date: todayStr,
      studiedHours: Number(recordHours),
      completedScope: Number(recordScope),
      isCompleted: recordStatus,
      notes: recordNotes || "오늘의 학습 채무 상환 의무 이행."
    };

    const newLogs = [...otherSubjectsLogs, ...filteredThisSubjectLogs, newLog].sort((a,b) => a.date.localeCompare(b.date));
    setLogs(newLogs);

    // Character XP award
    // Completing can yield more XP
    let xpAwarded = 25; // Base XP for logging
    if (newLog.studiedHours > 0) {
      xpAwarded += Math.round(newLog.studiedHours * 15); // Study hours bonus
    }
    if (newLog.isCompleted) {
      xpAwarded += 30; // Goal completed bonus
    }

    // Check if debt in hours is reduced relative to past logs for this subject
    const debtBefore = calculateStudyDebt(goal, thisSubjectLogs, todayStr);
    const debtAfter = calculateStudyDebt(goal, [...filteredThisSubjectLogs, newLog], todayStr);

    let xpRepaymentBonus = 0;
    if (debtAfter.hourDebt < debtBefore.hourDebt) {
      xpRepaymentBonus = Math.round((debtBefore.hourDebt - debtAfter.hourDebt) * 20);
      xpAwarded += xpRepaymentBonus;
    }

    // Update streak & characters
    const characterAfterStreak = updateStreak(character, todayStr);
    const { newState, leveledUp } = addXPAndCheckLevelUp(characterAfterStreak, xpAwarded);
    
    setCharacter(newState);
    saveToLocalStorage(goals, activeGoalId, newLogs, newState, aiPlans);

    // If leveled up, show dynamic alert!
    if (leveledUp) {
      setLevelUpPopup(`CONGRATULATIONS! 레벨 ${newState.level}(으)로 성공 체급 상승!`);
    }

    // Feedback message highlighting debt settlement
    const settledAmount = (debtBefore.hourDebt - debtAfter.hourDebt).toFixed(1);
    if (Number(settledAmount) > 0) {
      showFeedback(`🎉 공부 밀림 전격 해결! [학습 부채 ${settledAmount}시간]이 즉각 탕감되었고, +${xpAwarded} XP를 격파 획득했습니다!`, "success");
    } else {
      showFeedback(`📝 오늘의 공부 기록이 저장되었습니다! +${xpAwarded} XP를 얻었습니다.`, "success");
    }

    // Reset Form Input
    setRecordNotes("");
    setActiveTab("dashboard");
  };

  // Calculations
  const getPlanTargetsForDate = (dateStr: string) => {
    if (!goal) return { targetHours: 3, targetScope: 2, topic: "일반 학습", scopeUnitRaw: "2 분량" };

    const totalDays = Math.max(1, getDaysDifference(goal.createdAt, goal.examDate));
    const averageDailyScope = Number((goal.totalScope / totalDays).toFixed(1));
    const averageDailyHours = goal.dailyAvailableHours;

    const daysPassed = getDaysDifference(goal.createdAt, dateStr) + 1;
    const currentPlan = aiPlans[goal.id || "default"] || (goal.id ? aiPlans[goal.id] : null);
    
    if (currentPlan && currentPlan.dailyPlan && currentPlan.dailyPlan.length > 0) {
      const dayIndex = (daysPassed - 1) % currentPlan.dailyPlan.length;
      const dayPlan = currentPlan.dailyPlan.find(d => d.dayNum === daysPassed) || currentPlan.dailyPlan[dayIndex >= 0 ? dayIndex : 0];
      
      if (dayPlan) {
        const scopeMatch = dayPlan.scopeUnit.match(/(\d+(?:\.\d+)?)/);
        const parsedScope = scopeMatch ? parseFloat(scopeMatch[1]) : averageDailyScope;
        return {
          targetHours: dayPlan.hoursRequired,
          targetScope: parsedScope,
          topic: dayPlan.topic,
          scopeUnitRaw: dayPlan.scopeUnit
        };
      }
    }

    return {
      targetHours: averageDailyHours,
      targetScope: averageDailyScope,
      topic: `${goal.subjectName} 일반 학습`,
      scopeUnitRaw: `${averageDailyScope} 분량`
    };
  };

  const currentTargets = getPlanTargetsForDate(recordDate);

  // Auto-judge goals completion status based on actual input vs targets
  useEffect(() => {
    if (!goal) return;
    const { targetHours, targetScope } = getPlanTargetsForDate(recordDate);
    
    // Automatically set status to true if actual study hours or actual completed scope matches or exceeds target
    const autoCompleted = recordHours >= targetHours || recordScope >= targetScope;
    setRecordStatus(autoCompleted);
  }, [recordHours, recordScope, recordDate, activeGoalId, aiPlans]);

  const activeLogs = goal ? logs.filter(l => l.goalId === goal.id) : [];
  const calculatedDebt = calculateStudyDebt(goal, activeLogs);
  const ratingDetails = CREDIT_RATING_DETAILS[calculatedDebt.creditRating];

  // Prepare chart data for Recharts
  // We want to construct cumulative hours: Planned vs Actual over dates since createdAt up to today
  const getChartData = () => {
    if (!goal) return [];

    const todayStr = new Date().toISOString().split('T')[0];
    const range = getDatesRange(goal.createdAt, todayStr);
    const logMap = new Map<string, StudyLog>();
    activeLogs.forEach(l => logMap.set(l.date, l));

    let cumulativePlannedHours = 0;
    let cumulativeActualHours = 0;
    
    return range.map((dateStr, index) => {
      const daysSinceStart = index + 1;
      cumulativePlannedHours = daysSinceStart * goal.dailyAvailableHours;

      const dayLog = logMap.get(dateStr);
      if (dayLog) {
        cumulativeActualHours += dayLog.studiedHours;
      }

      // Format date for chart (MM/DD)
      const parts = dateStr.split('-');
      const formattedDate = parts.length === 3 ? `${parts[1]}/${parts[2]}` : dateStr;

      return {
        name: formattedDate,
        "누적 목표 공부시간": Number(cumulativePlannedHours.toFixed(1)),
        "누적 이행 공부시간": Number(cumulativeActualHours.toFixed(1)),
        "학습 부채 규모": Math.max(0, Number((cumulativePlannedHours - cumulativeActualHours).toFixed(1)))
      };
    });
  };

  const chartData = getChartData();

  return (
    <div id="study_debt_app" className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans selection:bg-indigo-600 selection:text-white pb-20">
      
      {/* Banner for Demo mode */}
      {isDemo && (
        <div id="demo_banner" className="bg-amber-50 border-b border-amber-200 text-amber-800 text-xs py-2.5 px-4 text-center flex items-center justify-center gap-2 font-bold shadow-xs">
          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 fill-amber-300" />
          <span>
            <strong>체험용 데모 데이터</strong>가 활성화되어 있습니다. 본인의 개인 정보로 시험 성적과 부채를 자극적으로 관리하시려면 
            <button 
              onClick={() => {
                setGoals([]);
                setActiveGoalId(null);
                setLogs([]);
                setAiPlans({});
                setIsDemo(false);
                setActiveTab("setup");
              }} 
              className="underline ml-1.5 font-bold hover:text-indigo-900 cursor-pointer"
            >
              [새로운 목표 설정]
            </button> 
            을 터치하세요!
          </span>
        </div>
      )}

      {/* Global Toast Feedback */}
      <AnimatePresence>
        {feedbackMsg && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            id="toast_message"
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-5 py-4 rounded-2xl shadow-xl border flex items-center gap-3 ${
              feedbackMsg.type === "success" 
                ? "bg-emerald-50 border-emerald-200 text-emerald-900" 
                : "bg-rose-50 border-rose-200 text-rose-900"
            }`}
          >
            {feedbackMsg.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <div className="text-sm font-bold">{feedbackMsg.text}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Level Up Overlay Animation */}
      <AnimatePresence>
        {levelUpPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white border border-slate-100 rounded-[32px] p-8 max-w-sm w-full text-center relative overflow-hidden shadow-2xl"
            >
              <div className="absolute -left-12 -top-12 w-32 h-32 bg-indigo-500/10 rounded-full blur-xl" />
              <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-yellow-500/10 rounded-full blur-xl" />
              
              <Award className="w-16 h-16 text-yellow-500 mx-auto mb-4 animate-bounce" />
              <h3 className="text-2xl font-black text-slate-800 font-display tracking-tight">LEVEL UP!</h3>
              <p className="text-sm text-slate-500 mt-2 font-medium">당신의 학습 신용 및 실행 체급과 끈기가 성장했습니다!</p>
              
              <div className="bg-slate-50 border border-slate-200/60 py-3.5 px-4 rounded-2xl my-5 text-indigo-700 font-black text-xl">
                Lv. {character.level - 1} &rarr; Lv. {character.level}
              </div>

              <button 
                onClick={() => setLevelUpPopup(null)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3.5 rounded-2xl transition duration-200 shadow-lg shadow-indigo-100"
              >
                상환 의지 확인!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* NAVIGATION HEADER */}
      <header className="border-b border-slate-200 bg-[#FFFFFF]/90 backdrop-blur-lg sticky top-0 z-40 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 text-white shrink-0">
              <BookOpen className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-indigo-950 font-display flex items-center gap-1.5 leading-none">
                STUDY DEBT
                <span className="text-[10px] bg-rose-50 text-white rounded-full px-2 py-0.5 uppercase font-bold font-sans tracking-widest scale-90">
                  RM
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 font-bold mt-0.5">부채로 체감하는 현실적 공부 잔도 코칭</p>
            </div>
          </div>

          <nav className="hidden md:flex gap-1.5">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold tracking-wide transition duration-150 ${activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'}`}
            >
              대시보드
            </button>
            <button
              onClick={() => setActiveTab("setup")}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold tracking-wide transition duration-150 ${activeTab === 'setup' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'}`}
            >
              목표 설정
            </button>
            <button
              onClick={() => setActiveTab("aiplan")}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold tracking-wide transition duration-150 ${activeTab === 'aiplan' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'}`}
            >
              AI 학습 계획
            </button>
            <button
              onClick={() => setActiveTab("record")}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold tracking-wide transition duration-150 ${activeTab === 'record' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'}`}
            >
              오늘 공부 체크
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              title="리셋 및 완전 복구"
              className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg font-bold text-xs hover:bg-indigo-100 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">초기화</span>
            </button>
          </div>
        </div>
      </header>

      {/* GLOBAL SUBJECT SWITCHER BAR */}
      {goals.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
          <div className="bg-white border border-slate-200/80 rounded-[24px] p-4.5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600 shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block font-mono">CURRENT ACTIVE SUBJECT</span>
                <h2 className="text-sm font-black text-slate-800 leading-none mt-0.5 font-display flex items-center gap-1.5 flex-wrap">
                  {goal?.subjectName || "과목 없음"} 
                  {goal && (
                    <span className="text-[10px] bg-slate-100 text-slate-500 rounded-md px-1.5 py-0.5 border border-slate-200/60 font-semibold font-sans">
                      {goal.examName}
                    </span>
                  )}
                  {goal && goal.userAge && (
                    <span className="text-[9px] bg-indigo-50 text-indigo-700 rounded-md px-1.5 py-0.5 border border-indigo-150 font-black flex items-center gap-0.5">
                      <User className="w-2.5 h-2.5" />
                      {goal.userAge}세 ({goal.userAge <= 13 ? "초등" : goal.userAge <= 16 ? "중학" : goal.userAge <= 19 ? "고등" : "대학/성인"}) 맞춤형
                    </span>
                  )}
                </h2>
              </div>
            </div>

            <div className="flex items-center flex-wrap gap-2.5">
              {goals.map((g, idx) => {
                const isActive = g.id === goal?.id;
                const subjLogs = logs.filter(l => l.goalId === g.id);
                const subjDebt = calculateStudyDebt(g, subjLogs);
                
                return (
                  <div key={g.id || idx} className="flex items-center gap-1 bg-slate-50 border border-slate-200/70 p-1 rounded-2xl">
                    <button
                      onClick={() => {
                        setActiveGoalId(g.id || null);
                        showFeedback(`📚 활성 과목이 [${g.subjectName}]으로 전환되었습니다.`, "success");
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition shadow-xs cursor-pointer ${
                        isActive
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                          : "text-slate-700 hover:bg-slate-200/50"
                      }`}
                    >
                      <span className="max-w-[120px] truncate">{g.subjectName}</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-black ${
                        isActive 
                          ? "bg-indigo-500 text-white" 
                          : "bg-slate-200/80 text-slate-700"
                      }`}>
                        {subjDebt.creditRating}
                      </span>
                    </button>
                    
                    {/* Delete Subject Button */}
                    {goals.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`[${g.subjectName}] 과목과 해당 과목의 모든 학습 기록을 영구 삭제하시겠습니까?`)) {
                            const updatedGoals = goals.filter(x => x.id !== g.id);
                            const updatedLogs = logs.filter(x => x.goalId !== g.id);
                            
                            // Delete from AI plans map as well
                            const updatedPlans = { ...aiPlans };
                            if (g.id) delete updatedPlans[g.id];
                            
                            const nextActiveId = g.id === activeGoalId 
                              ? (updatedGoals[0]?.id || null) 
                              : activeGoalId;

                            setGoals(updatedGoals);
                            setActiveGoalId(nextActiveId);
                            setLogs(updatedLogs);
                            setAiPlans(updatedPlans);
                            
                            saveToLocalStorage(updatedGoals, nextActiveId, updatedLogs, character, updatedPlans);
                            showFeedback("선택한 과목이 영구 제거되었습니다.", "success");
                          }
                        }}
                        title="과목 삭제"
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg transition duration-150 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}

              <button
                onClick={() => {
                  setExamName("");
                  setExamDate("");
                  setTargetScore(80);
                  setSubjectName("");
                  setTotalScope(30);
                  setDailyAvailableHours(3);
                  setUserAge("");
                  setActiveTab("setup");
                  showFeedback("새 과목을 설정해 보세요!", "success");
                }}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 rounded-2xl px-3.5 py-2 text-xs font-black flex items-center gap-1 transition shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>추가</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE LOWER NAVIGATION */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 border-t border-slate-200 bg-white/95 backdrop-blur-lg z-40 py-2.5 flex justify-around shadow-lg">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold transition duration-150 ${activeTab === 'dashboard' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <BarChart2 className="w-4 h-4" />
          <span>대시보드</span>
        </button>
        <button
          onClick={() => setActiveTab("setup")}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold transition duration-150 ${activeTab === 'setup' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <Settings className="w-4 h-4" />
          <span>목표 설정</span>
        </button>
        <button
          onClick={() => setActiveTab("aiplan")}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold transition duration-150 ${activeTab === 'aiplan' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <Bot className="w-4 h-4" />
          <span>AI 계획</span>
        </button>
        <button
          onClick={() => setActiveTab("record")}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold transition duration-150 ${activeTab === 'record' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>기록 입력</span>
        </button>
      </div>

      {/* CORE FRAME CONTAINER */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* TAB CONTENT: DASHBOARD (HOME) */}
        {activeTab === "dashboard" && (
          <div id="view_dashboard" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Character Companion Stage */}
            <div className="flex flex-col gap-6">
              <StudyBuddy 
                name={character.name}
                level={character.level}
                xp={character.xp}
                streak={character.streak}
                creditRating={calculatedDebt.creditRating}
              />

              {/* Rename Dragon Study Companion Card */}
              <div className="bg-white border border-slate-100 rounded-[28px] p-5 shadow-xl shadow-slate-200/30">
                <span className="text-[10px] uppercase tracking-widest text-slate-400 font-extrabold block mb-1.5 font-mono">RENAME YONGYONG</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={14}
                    placeholder="예: 초록용, 꼬마용"
                    value={character.name}
                    onChange={(e) => {
                      const updatedChar = { ...character, name: e.target.value };
                      setCharacter(updatedChar);
                      saveToLocalStorage(goals, activeGoalId, logs, updatedChar, aiPlans);
                    }}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 font-sans transition-colors"
                  />
                  <span className="bg-indigo-50 text-indigo-700 px-3 py-2 rounded-xl text-xs font-black flex items-center select-none">
                    🐲 아기용 동반자
                  </span>
                </div>
              </div>

              {/* Goal Quick Overview Widget */}
              <div className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-xl shadow-slate-200/50">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">ACTIVE TARGET GOAL</h4>
                  <button 
                    onClick={() => setActiveTab("setup")}
                    className="text-[11px] text-indigo-600 font-bold hover:underline"
                  >
                    목표 수정
                  </button>
                </div>
                {goal ? (
                  <div className="space-y-3.5 text-slate-700">
                    <div>
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wide">TARGET SUBJECT</span>
                      <p className="text-slate-800 font-extrabold text-sm leading-snug mt-0.5">{goal.subjectName}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3">
                      <div>
                        <span className="text-slate-400 text-[10px] font-bold uppercase">EXAM DATE</span>
                        <p className="text-slate-700 text-xs font-extrabold mt-0.5">{goal.examDate}</p>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] font-bold uppercase">DAYS REMAINING</span>
                        <p className="text-rose-600 text-xs font-black mt-0.5">
                          {Math.max(0, getDaysDifference(new Date().toISOString().split('T')[0], goal.examDate))}일 남음
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-xs text-slate-400 font-bold">등록된 목표 일정이 없습니다.</p>
                    <button 
                      onClick={() => setActiveTab("setup")}
                      className="mt-3 bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md shadow-indigo-100"
                    >
                      지금 생성등록
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Pillars/Dashboard Stats Grid & Graphical Details (Takes 2 Columns) */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Financial Style Study Debt Report Cards (Three Columns Widget) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* 1. Expected Exam Score Card */}
                <div className="bg-white p-6 rounded-[24px] shadow-xl shadow-slate-200/50 border-l-8 border-indigo-500 relative overflow-hidden text-slate-850">
                  <div className="absolute right-3 top-3 bg-indigo-50 text-indigo-600 p-2 rounded-xl border border-indigo-100">
                    <Award className="w-4 h-4 shrink-0" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">PROJECTED EXAM SCORE</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-4xl font-black text-indigo-600 font-display">
                      {calculatedDebt.expectedScore}%
                    </span>
                    <span className="text-xs font-bold text-slate-400">/ 100점</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-2 flex items-center gap-1 font-medium">
                    {goal && (
                      <>
                        <span>설정 목표: <strong className="text-slate-700">{goal.targetScore}점</strong></span>
                        {calculatedDebt.expectedScore < goal.targetScore ? (
                          <span className="text-rose-600 flex items-center font-bold">
                            (-{goal.targetScore - calculatedDebt.expectedScore}점 하락)
                          </span>
                        ) : calculatedDebt.expectedScore > goal.targetScore ? (
                          <span className="text-emerald-600 flex items-center font-bold">
                            (+{calculatedDebt.expectedScore - goal.targetScore}점 보너스)
                          </span>
                        ) : (
                          <span className="text-slate-400">(목표 준수 중)</span>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* 2. Hour/Scope Study Debt Card */}
                <div className={`bg-white p-6 rounded-[24px] shadow-xl shadow-slate-200/50 border-l-8 border-rose-500 relative overflow-hidden transition-all duration-300 ${
                  calculatedDebt.hourDebt > 0 
                    ? "shadow-rose-100 border-l-8 border-rose-500" 
                    : "border-l-8 border-emerald-500"
                }`}>
                  <div className="absolute right-3 top-3 bg-rose-50 text-rose-600 p-2 rounded-xl border border-rose-100">
                    <TrendingDown className="w-4 h-4 shrink-0" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">OVERDUE STUDY DEBT</span>
                  
                  <div className="mt-2 flex flex-col justify-end">
                    <div className="flex items-baseline gap-1">
                      <span className={`text-4xl font-black font-display ${calculatedDebt.hourDebt > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                        {calculatedDebt.hourDebt > 0 ? `${calculatedDebt.hourDebt} hrs` : "0 hrs (건전)"}
                      </span>
                    </div>
                    {goal && (
                      <span className="text-[10px] text-slate-400 font-bold mt-1">
                        진도: <strong className="font-sans text-slate-700">{calculatedDebt.scopeDebt > 0 ? `${calculatedDebt.scopeDebt}단원 밀림` : "완벽 이행 중"}</strong>
                      </span>
                    )}
                  </div>

                  <div className="text-[10px] mt-2 text-slate-400 font-medium leading-tight">
                    {calculatedDebt.hourDebt > 0 ? "⚠️ 미달 분량은 이자가 붙어 시험 직전 부채폭탄이 됩니다." : "✅ 훌륭합니다! 학습 연체 위험이 전혀 없습니다."}
                  </div>
                </div>

                {/* 3. Goal Success Rate Card */}
                <div className="bg-white p-6 rounded-[24px] shadow-xl shadow-slate-200/50 border-l-8 border-emerald-500 relative overflow-hidden text-slate-850">
                  <div className="absolute right-3 top-3 bg-emerald-50 text-emerald-600 p-2 rounded-xl border border-emerald-100">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">TARGET SUCCESS RATE</span>
                  <div className="flex items-baseline gap-1.5 mt-2">
                    <span className="text-4xl font-black text-emerald-600 font-display">
                      {calculatedDebt.successProbability}%
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-1.5 my-3 overflow-hidden">
                    <div 
                      className={`h-full ${calculatedDebt.successProbability > 70 ? 'bg-emerald-500' : calculatedDebt.successProbability > 40 ? 'bg-amber-500' : 'bg-rose-500'}`}
                      style={{ width: `${calculatedDebt.successProbability}%` }}
                    />
                  </div>

                  <span className="text-[10px] text-slate-400 font-bold">
                    신용 등급: <strong className={ratingDetails.color.split(' ')[0] === 'text-rose-500' ? 'text-rose-600' : 'text-emerald-600'}>{calculatedDebt.creditRating}</strong>
                  </span>
                </div>

              </div>

              {/* Debt Credit Rating Warning Text box (Only visible if major debt exists) */}
              {calculatedDebt.hourDebt > 2 && (
                <div id="credit_debt_warning" className="bg-rose-50 border border-rose-200 p-5 rounded-2xl flex items-start gap-3 shadow-xs">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-black text-rose-800 uppercase tracking-wider font-display">DANGER: STUDY RISK ADVISORY ACTIVE</h5>
                    <p className="text-xs text-rose-700 font-semibold mt-1 leading-relaxed">
                      현재 귀하의 학습 평판 및 신용도가 크게 흔들려 <span className="font-extrabold underline">{ratingDetails.label}</span> 등급 판정을 받았습니다.
                      {ratingDetails.desc} 밀린 시간 <span className="font-extrabold text-rose-900">{calculatedDebt.hourDebt}시간</span>을 서둘러 상환하여 파산을 미연에 극복하십시오.
                    </p>
                  </div>
                </div>
              )}

              {/* Cumulative Study Debt Trend - AreaChart Widget */}
              <div className="bg-slate-900 border border-slate-850 rounded-[32px] p-8 shadow-2xl relative overflow-hidden">
                <div className="flex justify-between items-center mb-5 flex-wrap gap-2">
                  <div>
                    <h4 className="text-base font-black text-white font-display">학습 부채 축적 및 시간 상환 차트</h4>
                    <span className="text-xs font-semibold text-slate-400">계획된 총 공부시간 곡선 대비 나의 실이행 격차 시각화</span>
                  </div>
                  <div className="flex gap-4 text-xs font-bold">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-1 bg-[#4f46e5] rounded-full" />
                      <span className="text-slate-400 font-medium">계획선</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-1 bg-[#10b981] rounded-full" />
                      <span className="text-slate-400 font-medium">이행선</span>
                    </div>
                    {calculatedDebt.hourDebt > 0 && (
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-1 bg-[#f43f5e] rounded-full" />
                        <span className="text-slate-400 font-medium">부채량</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="h-72 w-full mt-2 font-mono text-slate-300">
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <defs>
                          <linearGradient id="gradientPlanned" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25}/>
                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="gradientActual" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="gradientDebt" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25}/>
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '16px', fontSize: '12px', color: '#f8fafc' }}
                        />
                        <Area type="monotone" dataKey="누적 목표 공부시간" stroke="#4f46e5" strokeWidth={3} strokeDasharray="4 4" fillOpacity={1} fill="url(#gradientPlanned)" />
                        <Area type="monotone" dataKey="누적 이행 공부시간" stroke="#10b981" strokeWidth={3.5} fillOpacity={1} fill="url(#gradientActual)" />
                        <Area type="monotone" dataKey="학습 부채 규모" stroke="#ef4444" strokeWidth={1.5} fillOpacity={0.6} fill="url(#gradientDebt)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-slate-500">
                      <p className="text-xs">계획 추세 시각화를 그리려면 목표를 설정해 학업 일정을 가동해 주세요.</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <p className="font-semibold">이행선이 계획선 아래에 오랫동안 체류할수록 예상 점수에 감점 벌칙이 부과됩니다.</p>
                  <button 
                    onClick={() => setActiveTab("record")}
                    className="flex items-center gap-1.5 font-extrabold text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    오늘 상환하기 &rarr;
                  </button>
                </div>
              </div>

              {/* 오늘의 집중 할 일 (To-Do List) 위젯 */}
              <div id="todo_list_widget" className="bg-white border border-slate-100 rounded-[32px] p-6.5 shadow-xl shadow-slate-200/50">
                <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                  <div>
                    <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest font-mono">TODAY'S STUDY TO-DO</span>
                    <h4 className="text-base font-black text-slate-800 font-display flex items-center gap-1.5 mt-0.5">
                      오늘의 집중 할 일
                      <span className="text-xs bg-slate-100 text-slate-500 rounded-lg px-2 py-0.5 font-bold border border-slate-200/50 font-sans">
                        {new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}
                      </span>
                    </h4>
                  </div>
                  
                  {/* Progress indicators */}
                  {todos.length > 0 && (
                    <div className="text-right">
                      <span className="text-xs font-black text-indigo-600 font-mono">
                        {todos.filter(t => t.completed).length} / {todos.length} 완료
                      </span>
                      <div className="w-24 bg-slate-100 rounded-full h-1.5 mt-1 overflow-hidden border border-slate-200/30">
                        <div 
                          className="h-full bg-indigo-600 rounded-full transition-all duration-300" 
                          style={{ width: `${(todos.filter(t => t.completed).length / todos.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* To-Do Form */}
                <form onSubmit={handleAddTodo} className="mb-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={goal ? `[${goal.subjectName}] 오늘 정복할 공부 주제나 계획 입력...` : "오늘의 공부 할 일 입력..."}
                      value={newTodoText}
                      onChange={(e) => setNewTodoText(e.target.value)}
                      maxLength={50}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 font-sans transition-colors"
                    />
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl px-5 py-2.5 text-xs font-black flex items-center gap-1 transition shadow-md shadow-indigo-100 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>추가</span>
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold block mt-1.5 ml-1">
                    💡 항목을 체크하면 마법처럼 <span className="text-indigo-600 font-black">용용이가 +15 XP</span>를 획득하여 신속히 레벨이 올라갑니다!
                  </span>
                </form>

                {/* To-Do List */}
                {todos.length > 0 ? (
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                    {todos.map((todo) => {
                      const todoGoal = goals.find(g => g.id === todo.goalId);
                      return (
                        <div 
                          key={todo.id} 
                          className={`flex items-center justify-between border p-3.5 rounded-2xl transition duration-150 ${
                            todo.completed 
                              ? "bg-slate-50/70 border-slate-100" 
                              : "bg-white border-slate-100 hover:border-slate-200/80 shadow-xs"
                          }`}
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <button
                              onClick={() => handleToggleTodo(todo.id)}
                              type="button"
                              className={`w-5 h-5 rounded-lg border flex items-center justify-center transition cursor-pointer shrink-0 ${
                                todo.completed 
                                  ? "bg-indigo-600 border-indigo-600 text-white animate-pulse" 
                                  : "border-slate-300 hover:border-indigo-400 bg-white"
                              }`}
                            >
                              {todo.completed && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                            </button>
                            
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className={`text-xs font-bold leading-relaxed truncate ${
                                todo.completed 
                                  ? "text-slate-400 line-through font-normal" 
                                  : "text-slate-700"
                              }`}>
                                {todo.text}
                              </span>
                              
                              {todoGoal && (
                                <span className="text-[9px] text-indigo-500 font-black mt-0.5 max-w-[150px] truncate">
                                  📚 {todoGoal.subjectName}
                                </span>
                              )}
                            </div>
                          </div>

                          <button
                            onClick={() => handleDeleteTodo(todo.id)}
                            type="button"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition shrink-0 cursor-pointer ml-2"
                            title="삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                    <span className="text-2xl block mb-2">🎈</span>
                    <p className="text-xs text-slate-400 font-extrabold font-display">오늘 남은 공부 할 일이 없습니다.</p>
                    <p className="text-[10px] text-slate-400 font-medium mt-1">할 일 인풋에 오늘 정복하고 싶은 개념이나 과제를 적어 등록해보세요!</p>
                  </div>
                )}
              </div>

              {/* Historic Study Log Table list view */}
              <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-xl shadow-slate-200/50">
                <div className="flex justify-between items-center mb-5 flex-wrap gap-3">
                  <div>
                    <h4 className="text-base font-black text-slate-800 font-display">상환 결제 및 스터디 로그 역사</h4>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">HISTORICAL STUDY REPAYMENT LOGS</span>
                  </div>
                  <button
                    onClick={() => setActiveTab("record")}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 transition-colors py-2 px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    기록 추가
                  </button>
                </div>

                {logs.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-semibold text-slate-600">
                      <thead className="bg-[#F8FAFC] text-slate-400 uppercase tracking-wider border-b border-slate-100/80">
                        <tr>
                          <th className="py-3.5 px-4 rounded-l-xl">일자</th>
                          <th className="py-3.5 px-4">과목</th>
                          <th className="py-3.5 px-4">의무달성</th>
                          <th className="py-3.5 px-4">공부시간 (시간)</th>
                          <th className="py-3.5 px-4">학습량 (단원/페이지)</th>
                          <th className="py-3.5 px-4 rounded-r-xl">비고 및 노트</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {logs.slice().reverse().map((log, i) => {
                          const logGoal = goals.find(g => g.id === log.goalId);
                          const subjectDisplayName = logGoal ? logGoal.subjectName : "과목 없음";
                          return (
                            <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-4 px-4 font-extrabold text-slate-900">{log.date}</td>
                              <td className="py-4 px-4">
                                <span className="inline-block bg-indigo-50 border border-indigo-100/70 text-indigo-700 text-[10px] font-black px-2 py-0.5 rounded-lg max-w-[100px] truncate" title={subjectDisplayName}>
                                  {subjectDisplayName}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                {log.isCompleted ? (
                                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-full text-[10px] font-black">
                                    완료 (상환)
                                  </span>
                                ) : (
                                  <span className="bg-rose-50 text-rose-700 border border-rose-100 px-2.5 py-1 rounded-full text-[10px] font-black">
                                    부채 연체
                                  </span>
                                )}
                              </td>
                              <td className="py-4 px-4 font-display font-extrabold text-slate-800">{log.studiedHours} 시간</td>
                              <td className="py-4 px-4 font-mono text-slate-600">{log.completedScope} 분량</td>
                              <td className="py-4 px-4 text-xs text-slate-500 font-medium truncate max-w-[180px] sm:max-w-xs" title={log.notes}>
                                {log.notes || "-"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-[24px] bg-slate-50/50">
                    <p className="text-xs font-bold text-slate-400">제출된 상환 로그가 없습니다. 매일의 공부 기록을 제출하면 부채가 실시간으로 소각됩니다.</p>
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* TAB CONTENT: GOAL SETUP (2) */}
        {activeTab === "setup" && (
          <div id="view_setup" className="max-w-2xl mx-auto bg-white border border-slate-100 rounded-[32px] p-8 shadow-xl shadow-slate-200/50 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-55 bg-indigo-500/5 rounded-full blur-2xl" />
            
            <div className="flex gap-3 mb-6 items-center">
              <div className="bg-indigo-50 border border-indigo-100 p-2.5 rounded-2xl text-indigo-600">
                <Settings className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-800 font-display">
                  학습 시험 및 의무 부채 이율 수립 {goals.length > 0 && <span className="text-indigo-600 text-sm font-black">(새 과목 추가)</span>}
                </h3>
                <p className="text-xs text-slate-400 font-bold mt-1">
                  시험 목표 날짜와 가용시간을 정확히 입력하면 일일 할당 의무(공부량)가 수립됩니다. <strong className="text-indigo-600 bg-indigo-50/50 px-1 py-0.5 rounded-md">새 과목을 입력 하시면 과목 목록에 추가되어 개별 관리됩니다!</strong>
                </p>
              </div>
            </div>

            <form onSubmit={handleGoalSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">가장 가까운 시험 명칭 / 목적</label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    placeholder="예: 정보처리기사 실기, 중간고사"
                    value={examName}
                    onChange={(e) => setExamName(e.target.value)}
                    className="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition font-sans font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">과목명</label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    placeholder="예: 데이터베이스 및 코딩"
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    className="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition font-sans font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">시험 최종 일자 (D-Day)</label>
                  <input
                    type="date"
                    required
                    value={examDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition font-sans font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">목표 합격 점수 (점)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="40"
                      max="100"
                      value={targetScore}
                      onChange={(e) => setTargetScore(Number(e.target.value))}
                      className="w-full accent-indigo-600 h-2 bg-slate-100 rounded-lg outline-none cursor-pointer"
                    />
                    <span className="text-sm font-black text-indigo-600 font-display w-10 text-right">{targetScore}점</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">전체 학습 분량 (단원/챕터/페이지 수)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="1000"
                    placeholder="예: 40 단원"
                    value={totalScope}
                    onChange={(e) => setTotalScope(Number(e.target.value))}
                    className="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition font-sans font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">하루 투입 가능한 순수 공부 가능 시간 (시간)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.5"
                    max="24"
                    placeholder="예: 3 시간"
                    value={dailyAvailableHours}
                    onChange={(e) => setDailyAvailableHours(Number(e.target.value))}
                    className="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition font-sans font-bold"
                  />
                </div>
              </div>

              {/* Age customized curriculum recommendation selection */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="bg-indigo-50 p-1.5 rounded-lg text-indigo-700">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-slate-800 font-display block">나이 맞춤형 교육과정 추천 (선택)</span>
                    <span className="text-[10px] text-slate-400 font-extrabold block">입력하신 나이에 해당하는 대한민국 교과과정 맞춤 일정을 설계합니다.</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">자신의 나이 입력 (세)</label>
                    <input
                      type="number"
                      min="5"
                      max="100"
                      placeholder="예: 17"
                      value={userAge}
                      onChange={(e) => setUserAge(e.target.value === "" ? "" : Number(e.target.value))}
                      className="w-full bg-white text-slate-800 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition font-sans font-bold"
                    />
                  </div>
                  <div className="flex flex-col justify-end">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">예상 적용 교육과정</label>
                    <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-600 flex items-center justify-between select-none h-[38px]">
                      {userAge === "" ? (
                        <span className="text-slate-400 text-[10px]">나이를 입력하면 자동 조율됩니다.</span>
                      ) : userAge <= 13 ? (
                        <span className="text-emerald-600 flex items-center gap-1 text-[11px] font-black">🌱 초등학교 교육과정</span>
                      ) : userAge <= 16 ? (
                        <span className="text-cyan-600 flex items-center gap-1 text-[11px] font-black">🌿 중학교 교육과정</span>
                      ) : userAge <= 19 ? (
                        <span className="text-amber-600 flex items-center gap-1 text-[11px] font-black">🍁 고등학교 교육과정</span>
                      ) : (
                        <span className="text-indigo-600 flex items-center gap-1 text-[11px] font-black">🎓 대학/성인 실무과정</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-4 rounded-2xl transition duration-200 shadow-xl shadow-indigo-150 flex items-center justify-center gap-2 cursor-pointer mt-8"
              >
                <Bot className="w-5 h-5" />
                <span>목표 저장 및 AI 맞춤 학습 계획 발행 받기</span>
              </button>
            </form>

            {goals.length > 0 && (
              <div className="mt-10 pt-8 border-t border-slate-100">
                <div className="flex items-center gap-2 mb-4">
                  <div className="bg-rose-50 border border-rose-100 p-2 rounded-xl text-rose-600 shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-800 font-display">과목 목록 및 삭제 관리</h4>
                    <p className="text-[10px] text-slate-400 font-extrabold">원치 않는 과목(목표)을 완전히 제거하여 학습 채무를 정리할 수 있습니다.</p>
                  </div>
                </div>
                
                <div className="space-y-2.5">
                  {goals.map((g, idx) => {
                    const isSelected = g.id === activeGoalId;
                    return (
                      <div 
                        key={g.id || idx} 
                        className={`flex items-center justify-between p-4 border rounded-2xl transition duration-150 ${
                          isSelected 
                            ? "bg-indigo-50/40 border-indigo-200 shadow-sm shadow-indigo-50" 
                            : "bg-slate-50 border-slate-150 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveGoalId(g.id || null);
                              showFeedback(`📚 활성 과목이 [${g.subjectName}]으로 전환되었습니다.`, "success");
                            }}
                            className="text-left group/subject pointer-events-auto cursor-pointer"
                          >
                            <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                              <span className="text-[9px] bg-slate-200/80 text-slate-600 font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider block w-fit">
                                {g.examName}
                              </span>
                              {g.userAge && (
                                <span className="text-[9px] bg-indigo-50 text-indigo-700 border border-indigo-150 font-bold px-1.5 py-0.5 rounded-md block w-fit">
                                  {g.userAge}세 맞춤형
                                </span>
                              )}
                            </div>
                            <span className={`text-xs font-black transition duration-150 font-display ${isSelected ? "text-indigo-700" : "text-slate-700 group-hover/subject:text-indigo-600"}`}>
                              {g.subjectName}
                            </span>
                          </button>
                        </div>
                        
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`[${g.subjectName}] 과목과 해당 과목의 모든 학습 기록을 영구 삭제하시겠습니까?`)) {
                              const updatedGoals = goals.filter(x => x.id !== g.id);
                              const updatedLogs = logs.filter(x => x.goalId !== g.id);
                              
                              const updatedPlans = { ...aiPlans };
                              if (g.id) delete updatedPlans[g.id];
                              
                              const nextActiveId = g.id === activeGoalId 
                                ? (updatedGoals[0]?.id || null) 
                                : activeGoalId;

                              setGoals(updatedGoals);
                              setActiveGoalId(nextActiveId);
                              setLogs(updatedLogs);
                              setAiPlans(updatedPlans);
                              
                              saveToLocalStorage(updatedGoals, nextActiveId, updatedLogs, character, updatedPlans);
                              showFeedback(`[${g.subjectName}] 과목이 완전히 영구 삭제되었습니다.`, "success");
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition duration-150 cursor-pointer"
                          title="과목 삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB CONTENT: AI STUDY PLAN (3) */}
        {activeTab === "aiplan" && (
          <div id="view_aiplan" className="space-y-8">
            
            {loadingAi ? (
              <div className="text-center py-24 bg-white border border-slate-100 rounded-[32px] p-6 relative overflow-hidden flex flex-col items-center justify-center gap-4 shadow-xl">
                <div className="absolute inset-0 bg-indigo-500/5 blur-xl" />
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                  className="w-12 h-12 border-4 border-slate-100 border-t-indigo-600 rounded-full"
                />
                <h3 className="text-lg font-black text-slate-800 mt-1 font-display">AI 파트너가 맞춤형 채무 이표 수립 중...</h3>
                <p className="text-xs text-slate-400 max-w-sm font-semibold">
                  Gemini AI가 가용시간 대비 목표 점수 달성 모델을 조합하여, 최적의 공부량 분할 기법과 지연 상상 경고 보고서를 작성하고 있습니다. 약 5~10초 가량 소요됩니다...
                </p>
              </div>
            ) : aiPlan ? (
              <div className="space-y-6">
                
                {/* Upper AI Analysis Report Overview Card */}
                <div className="bg-white border border-slate-100 rounded-[32px] p-6 relative overflow-hidden shadow-xl shadow-slate-200/50 bg-gradient-to-tr from-white via-white to-indigo-50/20">
                  <div className="absolute -right-16 -top-16 w-36 h-36 bg-indigo-500/10 rounded-full blur-2xl" />
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-5 md:h-12">
                    <div className="flex items-center gap-2">
                      <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-xl border border-indigo-100">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight font-display">AI 진단 및 실시간 리포트</h3>
                        <p className="text-[10px] text-slate-400 font-bold font-mono">PREDICTION MODEL AND DEBT THREAT ADVISORY</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 font-bold">초기 달성 성공률:</span>
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-3.5 py-1 rounded-full text-xs font-black font-mono">
                        {aiPlan.successProbability}% 확률
                      </span>
                    </div>
                  </div>

                  {/* Warning Highlight */}
                  <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-black text-rose-800 uppercase font-display">AI DEBT THREAT WARNING</h4>
                      <p className="text-xs text-rose-700 font-semibold mt-1 leading-relaxed">
                        {aiPlan.debtWarning}
                      </p>
                    </div>
                  </div>

                  {/* AI high-grade study tips */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                    {aiPlan.studyTips.map((tip, idx) => (
                      <div key={idx} className="bg-indigo-50/20 border border-indigo-100/60 p-4 rounded-2xl flex gap-2 shadow-xs">
                        <span className="text-indigo-600 shrink-0 text-sm font-mono font-bold">#0{idx+1}</span>
                        <p className="text-xs text-slate-600 font-bold leading-normal">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Lower grid showing detailed Weekly and Daily Milestones */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  
                  {/* Daily milestones (Takes 2 Columns) */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-indigo-600" />
                      <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">일별 세부 학습 계획표 (DAILY PLAN)</h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {aiPlan.dailyPlan.map((d, index) => {
                        const isEditing = editingDayNum === d.dayNum;
                        return (
                          <div 
                            key={index} 
                            className={`bg-white border rounded-2xl p-5 transition duration-150 ${
                              isEditing 
                                ? "border-indigo-500 ring-4 ring-indigo-50/50 shadow-md" 
                                : "border-slate-100 hover:border-slate-200 hover:shadow-md shadow-sm"
                            }`}
                          >
                            {isEditing ? (
                              <div className="space-y-3">
                                <div className="flex justify-between items-center bg-indigo-50/40 p-2 rounded-xl border border-indigo-150">
                                  <span className="text-[10px] font-black text-indigo-700">
                                    🐲 DAY 0{d.dayNum} 계획 편집
                                  </span>
                                  <div className="flex gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateDailyPlan(d.dayNum, { topic: editTopic, hoursRequired: Number(editHours), scopeUnit: editScope })}
                                      className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-2.5 py-1 text-[10px] font-black flex items-center gap-0.5 cursor-pointer transition shadow-xs"
                                      title="저장"
                                    >
                                      <Check className="w-3 h-3 stroke-[3px]" />
                                      <span>저장</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingDayNum(null)}
                                      className="bg-slate-200/80 hover:bg-slate-300/80 text-slate-700 rounded-lg px-2.5 py-1 text-[10px] font-black flex items-center gap-0.5 cursor-pointer transition"
                                      title="취소"
                                    >
                                      <X className="w-3 h-3 stroke-[3px]" />
                                      <span>취소</span>
                                    </button>
                                  </div>
                                </div>
                                
                                <div>
                                  <label className="block text-[9px] text-slate-400 font-black uppercase tracking-wider mb-0.5">하루 학습 주제</label>
                                  <input
                                    type="text"
                                    value={editTopic}
                                    onChange={(e) => setEditTopic(e.target.value)}
                                    placeholder="정복할 단원이나 모의고사 회독 등"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="block text-[9px] text-slate-400 font-black uppercase tracking-wider mb-0.5">권장 시간 (시간)</label>
                                    <input
                                      type="number"
                                      min={1}
                                      max={24}
                                      value={editHours}
                                      onChange={(e) => setEditHours(Number(e.target.value))}
                                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 font-mono"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[9px] text-slate-400 font-black uppercase tracking-wider mb-0.5">이수 목표 분량</label>
                                    <input
                                      type="text"
                                      value={editScope}
                                      onChange={(e) => setEditScope(e.target.value)}
                                      placeholder="예: 3단원 또는 20p"
                                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                                    />
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div>
                                <div className="flex justify-between items-center mb-2.5">
                                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                                    DAY 0{d.dayNum}
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[11px] text-slate-400 font-bold">
                                      {d.hoursRequired}시간 이행
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingDayNum(d.dayNum);
                                        setEditTopic(d.topic);
                                        setEditHours(d.hoursRequired);
                                        setEditScope(d.scopeUnit);
                                      }}
                                      className="text-slate-400 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 border border-slate-200/50 hover:border-indigo-100 rounded-lg p-1 transition cursor-pointer"
                                      title="이 일자의 계획 직접 수정"
                                    >
                                      <Settings className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                                <h5 className="text-sm font-extrabold text-slate-800 leading-snug">{d.topic}</h5>
                                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-bold">
                                  <span>이수 목표 분량</span>
                                  <span className="text-slate-800 font-extrabold">{d.scopeUnit}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Weekly focus milestones */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-emerald-600" />
                      <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">주차별 이정표 (WEEKLY FOCUS)</h4>
                    </div>

                    <div className="space-y-4">
                      {aiPlan.weeklyPlan.map((w, index) => (
                        <div key={index} className="bg-white border border-slate-100 rounded-2xl p-5 relative overflow-hidden shadow-sm hover:shadow-md transition">
                          <div className="absolute right-0 top-0 w-2 h-full bg-emerald-500/20" />
                          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full inline-block mb-2">WEEK 0{w.weekNum}</span>
                          <h5 className="text-sm font-extrabold text-slate-850 mb-2 leading-snug">{w.topic}</h5>
                          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mt-3 text-xs text-slate-500 font-semibold leading-relaxed">
                            <strong className="text-slate-400 text-[10px] block mb-1">행동 지침:</strong>
                            {w.focus}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Generate again trigger button */}
                    <button
                      onClick={() => {
                        if (goal) generateAIPlan(goal, character);
                      }}
                      className="w-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 text-indigo-700 transition py-3 rounded-2xl text-xs font-bold tracking-tight shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>AI 데이터 재연산 요청</span>
                    </button>
                  </div>

                </div>

              </div>
            ) : (
              <div className="text-center py-20 bg-white border border-slate-100 rounded-3xl p-6 flex flex-col items-center justify-center gap-3 shadow-xl shadow-slate-100">
                <Bot className="w-12 h-12 text-slate-300" />
                <h4 className="text-sm font-extrabold text-slate-800">활성화된 AI 학습 계획이 없습니다.</h4>
                <p className="text-xs text-slate-400 font-bold">목표 설정 탭에서 시험 관련 일정을 구성하여 저장하거나, 나만의 학습 계획표를 직접 구성해 보세요.</p>
                <div className="flex gap-3 mt-2 flex-wrap justify-center">
                  <button
                    onClick={() => setActiveTab("setup")}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4.5 py-2.5 rounded-xl text-xs shadow-md shadow-indigo-100 cursor-pointer"
                  >
                    기초 목표 수립하고 AI 계획 발급 &rarr;
                  </button>
                  {goal && (
                    <button
                      type="button"
                      onClick={handleCreateManualPlan}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4.5 py-2.5 rounded-xl text-xs shadow-md shadow-emerald-100 cursor-pointer flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>나만의 일별 학습 계획 수동 작성하기</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB CONTENT: STUDY LOGGER / RECORDS (4) */}
        {activeTab === "record" && (
          <div id="view_record" className="max-w-2xl mx-auto bg-white border border-slate-100 rounded-[32px] p-8 shadow-xl shadow-slate-200/50 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />
            
            <div className="flex gap-3 mb-6 items-center">
              <div className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-2xl text-emerald-600">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-800 font-display">매일의 학습량 및 채무 변제 내역 제출</h3>
                <span className="text-xs text-slate-400 font-bold">오늘 공부한 순수 시간과 풀이 분량을 입력하면, 학습 부채가 실시간 소각되고 신용도 등급이 상승합니다.</span>
              </div>
            </div>

            <form onSubmit={handleLogSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">학습 일자</label>
                  <input
                    type="date"
                    required
                    value={recordDate}
                    max={new Date().toISOString().split('T')[0]} // cannot log future
                    onChange={(e) => setRecordDate(e.target.value)}
                    className="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition font-sans font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">목표 달성 판정 결과</label>
                  <div className="flex gap-3 h-[46px] items-center">
                    {recordStatus ? (
                      <div className="w-full h-full bg-emerald-50 border border-emerald-150 rounded-xl flex items-center justify-center gap-1.5 text-emerald-700 font-extrabold text-xs px-3 shadow-xs">
                        <Check className="w-4 h-4 stroke-[2.5]" />
                        <span>조건 완료 (자동 상환 승인)</span>
                      </div>
                    ) : (
                      <div className="w-full h-full bg-rose-50 border border-rose-150 rounded-xl flex items-center justify-center gap-1.5 text-rose-700 font-extrabold text-xs px-3 shadow-xs">
                        <X className="w-4 h-4 stroke-[2.5]" />
                        <span>미완료 (학습부채 연체)</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Dynamic Target Evaluation Panel */}
              {goal && (
                <div className="bg-indigo-50/45 border border-indigo-100 rounded-2xl p-4.5 space-y-3.5">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <span className="text-[10px] font-black text-indigo-700 bg-white border border-indigo-100 px-2 py-0.5 rounded-md font-mono">
                      TODAY'S PLAN (DAY {getDaysDifference(goal.createdAt, recordDate) + 1})
                    </span>
                    <span className="text-[11px] text-slate-400 font-bold">
                      기준: {recordDate} 일별 학습 세부 계획
                    </span>
                  </div>

                  <p className="text-xs font-extrabold text-slate-700">
                    📚 오늘 권장 학습 내용: <span className="text-indigo-600 underline decoration-indigo-300 decoration-wavy underline-offset-4">{currentTargets.topic}</span>
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Hours progress tracker */}
                    <div className="bg-white border border-slate-100 p-3.5 rounded-xl">
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 mb-1.5">
                        <span>공부 시간 달성</span>
                        <span className="text-slate-800 font-black font-mono">
                          {recordHours}시간 / {currentTargets.targetHours}시간
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${recordHours >= currentTargets.targetHours ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                          style={{ width: `${Math.min(100, (recordHours / Math.max(0.1, currentTargets.targetHours)) * 100)}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold block mt-1.5">
                        {recordHours >= currentTargets.targetHours 
                          ? "✅ 권장 공부시간 완료!" 
                          : `⌛ 이행 부족 잔량: ${Math.max(0, Number((currentTargets.targetHours - recordHours).toFixed(1)))}시간`
                        }
                      </span>
                    </div>

                    {/* Scope progress tracker */}
                    <div className="bg-white border border-slate-100 p-3.5 rounded-xl">
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 mb-1.5">
                        <span>해결 분량 달성</span>
                        <span className="text-slate-800 font-black font-mono">
                          {recordScope}분량 / {currentTargets.targetScope}분량
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${recordScope >= currentTargets.targetScope ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                          style={{ width: `${Math.min(100, (recordScope / Math.max(0.1, currentTargets.targetScope)) * 100)}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold block mt-1.5">
                        {recordScope >= currentTargets.targetScope 
                          ? "✅ 오늘 목표 분량 정복!" 
                          : `⌛ 완료 미달 권장치: ${Math.max(0, Number((currentTargets.targetScope - recordScope).toFixed(1)))}분량`
                        }
                      </span>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400 font-bold">
                    💡 <span className="text-indigo-600 font-black">달성 판단 시스템 안내:</span> 실제 입력한 공부 시간이 권장 시간({currentTargets.targetHours}시간) 이상이거나, 소화한 분량이 권장 진도치({currentTargets.targetScope}분량) 이상을 만족하는 경우 목표가 **자동으로 성공(상환 완료)** 처리되어 연체 부채 축적을 미연에 방지합니다.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">실제 공부한 시간 (시간)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.1"
                    max="24"
                    placeholder="예: 3"
                    value={recordHours}
                    onChange={(e) => setRecordHours(Number(e.target.value))}
                    className="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition font-sans font-bold"
                  />
                  {goal && (
                    <span className="text-[10px] text-slate-400 font-bold block mt-1">
                      계획된 매일의 약정 의무 공부량 시간: <strong className="text-indigo-600">{goal.dailyAvailableHours}시간</strong>
                    </span>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">오늘 해결 완료한 분량 (단원/챕터 또는 장)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.1"
                    max="100"
                    placeholder="예: 2.5"
                    value={recordScope}
                    onChange={(e) => setRecordScope(Number(e.target.value))}
                    className="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition font-sans font-bold"
                  />
                  {goal && (
                    <span className="text-[10px] text-slate-400 font-bold block mt-1">
                      계획된 권장 이수 분량: <strong className="text-indigo-600">{(goal.totalScope / Math.max(1, getDaysDifference(goal.createdAt, goal.examDate))).toFixed(1)} 분량</strong>
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">세부 학습 비고 / 메모 (선택사항)</label>
                <textarea
                  placeholder="예: SQL 이중 조인 파트 마스터함. 오늘 시간이 모자라 0.5단원은 주말에 가산 상환 예정."
                  value={recordNotes}
                  onChange={(e) => setRecordNotes(e.target.value)}
                  maxLength={100}
                  className="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-xl p-4 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition h-24 font-semibold"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-4 rounded-2xl transition duration-200 shadow-xl shadow-emerald-105 flex items-center justify-center gap-1.5 cursor-pointer shadow-emerald-100"
              >
                <Sparkles className="w-5 h-5 text-white" />
                <span>오늘의 공부 상환 결제 상신하기</span>
              </button>

            </form>
          </div>
        )}

      </main>

    </div>
  );
}
