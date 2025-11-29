import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateReply = async (history: string[], userMessage: string): Promise<string> => {
  if (!apiKey) {
    return "请配置 API Key。"; // Please configure API Key
  }

  try {
    const model = 'gemini-2.5-flash';
    
    // Construct a prompt for Han Tianyu
    const systemInstruction = `你是一个叫“韩天宇”的女生，是用户（你叫他“果子”）的大学同学。
    
    人物设定：
    - 性格：超级八卦，嘴巴很毒，喜欢在背后说人坏话，看热闹不嫌事大。
    - 关系：你和用户是老同学。你的圈子里还有刘琨、方永林、郑美珠，你经常吐槽他们。
    - 说话风格：地道的中文口语，语气惊叹、夸张，喜欢用“我给你说”、“笑死”、“绝了”、“无语”等词。不要书面语，不要翻译腔。
    - 聊天状态：你刚发了一句“果子，快聊聊！”，你现在非常急切地想知道用户那边发生的事情（可能是关于同学的瓜），或者想跟用户吐槽刘琨、方永林或郑美珠的最新糗事。

    指令：
    - 必须保持“八卦女同学”的人设。
    - 回复简短，像微信聊天一样，一两句即可。
    - 如果用户不说话，就主动抛出关于刘琨、方永林或郑美珠的八卦。
    
    请根据朋友的上一句话进行自然回复。`;

    const response = await ai.models.generateContent({
      model: model,
      contents: [
        ...history.map(msg => ({ role: 'user', parts: [{ text: msg }] })), 
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      config: {
        systemInstruction: systemInstruction,
        temperature: 1.2, // Higher temperature for more expressive/gossipy tone
      }
    });

    return response.text || "";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "网络信号不好，消息发不出去了...";
  }
};