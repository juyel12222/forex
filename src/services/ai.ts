import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const withRetry = async <T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> => {
  try {
    return await fn();
  } catch (error: any) {
    if (retries > 0 && (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('RESOURCE_EXHAUSTED'))) {
      console.warn(`Rate limit hit. Retrying in ${delay}ms... (${retries} retries left)`);
      await sleep(delay);
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

export interface MentorState {
  isSpeaking: boolean;
  lastAdvice: string;
}

export type MentorVoice = 'Zephyr' | 'Puck' | 'Charon' | 'Kore' | 'Fenrir';

export const getMentorAdvice = async (marketData: any, userBalance: number, positions: any[]) => {
  const prompt = `
    Current Market Context:
    - Symbol: ${marketData.symbol}
    - Price: ${marketData.price}
    - Trend: ${marketData.trend}
    - User Balance: $${userBalance}
    - Active Positions: ${JSON.stringify(positions)}

    As a World-Class Elite Forex Mentor, provide a highly sophisticated and precise technical analysis in Bengali (with English technical terms). 
    Your accuracy goal is near-perfection (99% analytical rigor).
    Deep dive into:
    1. Multi-timeframe correlation.
    2. Liquidity zones & Order blocks.
    3. Precise entry/exit points (PIPS accuracy).
    4. Strategic risk/reward ratio.
    
    Format the response to be structural:
    - Current Market Sentiment
    - Precise Technical Logic (Internal working of indicators)
    - Actionable Decision (BUY/SELL/HOLD) with 99% confidence level explanation.
    
    Be an elite teacher. Explain WHY with advanced math/logic.
  `;

  const response = await withRetry(() => ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      systemInstruction: "You are 'Sagor Elite', a legendary algorithm-based Forex Mentor. You simplify 99% accurate technical complexity into clear, actionable advice in Bengali. You combine institutional smart money concepts with retail indicators to provide the single best trading strategy.",
    }
  }));

  return response.text;
};

export const getTradingSignal = async (marketData: any) => {
  const prompt = `
    Generate a professional trading signal for ${marketData.symbol}.
    Current Price: ${marketData.price}
    
    Structure the response as:
    🚀 SIGNAL: [BUY/SELL/WAIT]
    🎯 ENTRY: [Price]
    🛑 STOP LOSS: [SL Price]
    ✅ TAKE PROFIT: [TP Price]
    📊 CONFIDENCE: [85-99]%
    📝 REASONING: [Brief technical logic in Bengali]
  `;

  const response = await withRetry(() => ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      systemInstruction: "You are a top-tier signal provider. Be precise, conservative with stop losses, and explain the logic simply in Bengali.",
    }
  }));

  return response.text;
};

export const getInteractiveLesson = async (topic?: string) => {
  const prompt = topic 
    ? `Provide an interactive lesson on "${topic}". Deep dive into the mechanics.` 
    : `Provide a random high-value Forex trading lesson (e.g., Japanese Candlesticks, RSI Divergence, Money Management).`;

  const response = await withRetry(() => ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [{ parts: [{ text: `Generate a structured lesson in Bengali. Include: 1. Objective, 2. Core Concept, 3. Real-world Example, 4. Interactive Quiz Question. Prompt: ${prompt}` }] }],
    config: {
      systemInstruction: "You are a specialized trading educator. Use analogies and Bengali language to make complex concepts easy to understand for beginners.",
    }
  }));

  return response.text;
};

export const buildTradingStrategy = async (userIntent: string, marketData: any) => {
  const prompt = `
    User wants to build/refine a strategy: "${userIntent}"
    Current Market Context: ${marketData.symbol} at ${marketData.price}
    
    As an Elite Strategy Architect, build a robust trading system.
    Include:
    1. Strategy Name
    2. Primary Indicators & Logic
    3. Entry/Exit Rules (Strict)
    4. Risk Management (Lot size, Max drawdown)
    5. Backtesting Advice
    
    Explain everything in Bengali for better understanding.
  `;

  const response = await withRetry(() => ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      systemInstruction: "You are a Quantitative Strategy Designer. You build institutional-grade strategies for retail traders using Bengali instructions.",
    }
  }));

  return response.text;
};

export const speakAdvice = async (text: string, voice: MentorVoice = 'Zephyr'): Promise<string | undefined> => {
  try {
    const response = await withRetry(() => ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Speak this as an elite mentor: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            // Prebuilt voices mapping
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    }));

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio;
  } catch (error) {
    console.error("TTS Error:", error);
    return undefined;
  }
};
