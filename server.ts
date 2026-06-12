import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header as required by guidelines
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI Features will be unavailable.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// API endpoint for generating AI study plans
app.post("/api/ai/plan", async (req, res) => {
  const { examName, examDate, targetScore, subjectName, totalScope, dailyAvailableHours, createdAt, userAge } = req.body;

  if (!examDate || !subjectName || !totalScope || !dailyAvailableHours) {
    return res.status(400).json({ error: "Missing required study parameters" });
  }

  try {
    const ai = getGeminiClient();
    
    // Fallback if no valid API key is present
    if (!apiKey) {
      const ageCategoryTip = userAge 
        ? `${userAge}세 맞춤형 (${userAge <= 13 ? "초등" : userAge <= 16 ? "중학" : userAge <= 19 ? "고등" : "대학/성인"}) 가이드를 기억해 주세요.`
        : "과목에 맞는 핵심 공부법을 찾아보세요.";
      return res.json({
        dailyPlan: Array.from({ length: 7 }).map((_, i) => ({
          dayNum: i + 1,
          topic: `${subjectName} 핵심 개념 이해 및 문제풀이 (Day ${i + 1})`,
          hoursRequired: Number(dailyAvailableHours),
          scopeUnit: `전체 범위의 약 ${Math.round(100 / 7)}% 분량`
        })),
        weeklyPlan: [
          { weekNum: 1, topic: `${subjectName} 핵심 오리엔테이션 및 기출 분석`, focus: "내무 범위 분할 공부 및 이론 습득" }
        ],
        debtWarning: "현재 임시 모드로 작동 중입니다. API 키가 입력되면 고도화된 AI 맞춤 계획과 학습 부채 분석이 가동됩니다.",
        successProbability: 75,
        studyTips: [
          "매일 정해진 시간 동안 핵심 키워드 정리하기",
          "학습 부채를 1시간 이내로 신속히 완충하는 습관 들이기",
          ageCategoryTip
        ]
      });
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const ageVal = userAge ? Number(userAge) : null;
    const ageCategory = ageVal 
      ? (ageVal <= 13 ? "초등학교 교육과정" : ageVal <= 16 ? "중학교 교육과정" : ageVal <= 19 ? "고등학교 교육과정" : "대학교 및 성인/일반 실무 과정")
      : "선택 안 함 (성인 일반 수준 적용)";

    const prompt = `당신은 사용자의 'Study Debt (학습 부채)' 및 부진을 혁파하는 전문 AI 학습 설계 코칭 시스템입니다.
사용자가 입력한 시험 일정, 과목 성격, 목표 성적, 그리고 사용자의 '연령대 및 교과과정'을 진단하여, 그 연령 및 교육수준에 고도로 특화된 맞춤형 학습 계획을 수립해 주세요.

--- 정보 ---
- 과목명: ${subjectName}
- 시험 성격/이름: ${examName}
- 시험 날짜: ${examDate} (현재 작성일: ${createdAt || todayStr})
- 목표 점수: ${targetScore}점 / 100점 만점
- 총 학습 분량: ${totalScope} (예: 페이지, 강의 수, 단원 수)
- 하루 가용 공부 시간: ${dailyAvailableHours}시간
- 학습자 연령 및 희망 교육과정: ${ageVal ? `${ageVal}세` : "미지정"} (적용 대상: ${ageCategory})

--- 교육과정 맞춤화 지침 ---
학습 계획 생성 시, 사용자의 나이(${ageVal ? `${ageVal}세` : "미지정"})와 교육과정 환경(${ageCategory})에 맞추어 난이도와 전략을 다음과 같이 차별화하여 작성하십시오:
- 초등학교 교육과정(8~13세): 개념 전달 시 비유와 실생활 예제를 많이 사용하고, 흥미를 붙일 수 있는 체험식 또는 개념 카드 작성식 진도를 계획하십시오. 보상과 칭찬 위주의 긍정적이고 아기자기한 어투가 녹아난 팁을 줍니다. 과한 학습량보다는 성취감을 중시합니다.
- 중학교 교육과정(14~16세): 내신 성적 관리, 과목 요약 필기, 문제집 기초 회독과 오답정리 위주로 서술하며 스스로 공부 요령을 찾아가는 데 좋은 습관(포모도로 기법 등)을 제안합니다.
- 고등학교 교육과정(17~19세): 대학입시 또는 모의고사/수능 연계, 수능형 핵심 기출 유형 분석, 오답 소거법, 실전 시간 배분 모의평가 등 현실적이고 완성도 높은 고난도 수험 전략을 중심으로 서술합니다.
- 성인/대학 교과과정(20세 이상): 전문 자격증 시험, 전공 학점, 공무원 시험 등 실무 중심의 고밀도 요약집 독학, 변형 기출 풀이, 마인드맵 복기, 단기 속성 암기법 등의 고난이도 전문가 패턴을 제공합니다.

--- 요구사항 ---
1. 학습 분량(${totalScope})을 일별로 나누어 7~10개 정도의 핵심 '일별 이정표(dailyPlan)'를 배열로 생성하세요. 만약 시험까지 시간이 더 많거나 적다면 탄력적으로 일수를 조율하되 10개 내외의 선명한 단계로 압축하십시오.
2. 주차별 거시 목표 '주간 계획(weeklyPlan)'을 최대 3~4개 생성해 주세요.
3. 하루 가용 공부 시간(${dailyAvailableHours}시간)과 총 분량, 그리고 목표 점수(${targetScore})를 분석하여, 사용자가 공부를 소홀히 했을 때 발생할 구체적인 '독촉 경고' 및 '학습 부채에 따른 리스크 분석'을 'debtWarning'에 진지하고 호소력 짙게 작성해 주세요. (예: "만약 오늘 2시간을 미룬다면 시험 전날 14시간 넘게 몰아서 폭탄을 맞게 되며, 이는 합격률을 35% 격하시키는 원인이 됩니다.")
4. 이 일정과 하루 가용 시간으로 해당 목표 점수를 이룰 '기본 성공 확률(successProbability)'을 5에서 99 사이의 숫자로 예측하여 할당하세요.
5. 시험에 합격/고득점을 얻기 위한 실천형 '학습 팁(studyTips)' 3개를 나이에 적절한 언어 수준과 예시를 사용하여 신도 있게 작성해 주세요.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dailyPlan: {
              type: Type.ARRAY,
              description: "진도 분할을 통한 구체적인 일차별 학습 구성 목록",
              items: {
                type: Type.OBJECT,
                properties: {
                  dayNum: { type: Type.INTEGER, description: "일차 번호 (1, 2, 3...)" },
                  topic: { type: Type.STRING, description: "오늘 집중해야 할 상세 이론 및 챕터명" },
                  hoursRequired: { type: Type.NUMBER, description: "권장되는 공부 소요 시간" },
                  scopeUnit: { type: Type.STRING, description: "구체적 도달 점 (예: 1~30페이지, 단원 2개)" }
                },
                required: ["dayNum", "topic", "hoursRequired", "scopeUnit"]
              }
            },
            weeklyPlan: {
              type: Type.ARRAY,
              description: "거시적 주차별 포커스 영역",
              items: {
                type: Type.OBJECT,
                properties: {
                  weekNum: { type: Type.INTEGER, description: "주차 번호 (1, 2...)" },
                  topic: { type: Type.STRING, description: "주간 대표 요지 또는 진도" },
                  focus: { type: Type.STRING, description: "추구해야 할 핵심 목표 행동 가이드" }
                },
                required: ["weekNum", "topic", "focus"]
              }
            },
            debtWarning: {
              type: Type.STRING,
              description: "오늘 미루면 발생할 '미래의 끔찍한 학습 채무 가중 경고' 및 현실적 자극성 메시지"
            },
            successProbability: {
              type: Type.INTEGER,
              description: "목표 점수 달성에 대한 초기 예상 성공 비율(%)"
            },
            studyTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "합격을 위한 고품질 맞춤 꿀팁 3선"
            }
          },
          required: ["dailyPlan", "weeklyPlan", "debtWarning", "successProbability", "studyTips"]
        }
      }
    });

    const resultText = response.text;
    res.json(JSON.parse(resultText));
  } catch (err: any) {
    console.error("Gemini Generation Error:", err);
    res.status(500).json({ error: "AI 계획 수립 중 서버 에러가 발생했습니다.", details: err.message });
  }
});

// Configure Vite or Serve SPA static build
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
