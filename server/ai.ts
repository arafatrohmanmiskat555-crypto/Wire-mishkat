import { GoogleGenAI } from '@google/genai';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function askWireAi(params: {
  prompt: string;
  history?: Array<{ role: 'user' | 'model'; text: string }>;
}): Promise<string> {
  const ai = getAiClient();
  const chatHistory = (params.history || [])
    .slice(-12)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
    .join('\n');

  const fullPrompt = chatHistory
    ? `${chatHistory}\nUser: ${params.prompt}`
    : params.prompt;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: fullPrompt,
    config: {
      systemInstruction:
        'You are Wire AI, a concise, helpful messaging assistant inside Mishkat Wire Chat (Bangladesh). Reply naturally in the same language the user writes in (Bengali, Banglish, or English). Keep answers practical and crisp.',
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('AI assistant returned an empty response.');
  }
  return text;
}

export async function translateMessageText(params: {
  text: string;
  targetLanguage: string;
}): Promise<string> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Translate the following chat message into ${params.targetLanguage}. Output ONLY the translated text without quotes or explanations.\n\nMessage:\n${params.text}`,
    config: {
      systemInstruction:
        'You are a precise translator supporting Bengali, Banglish, English, Hindi, and Arabic.',
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('Translation returned empty text.');
  }
  return text;
}

const GUIDE_FALLBACKS: Array<{ keywords: RegExp; chapterIndex: number; answer: string }> = [
  {
    keywords: /pin|key|pass|login|forget|forgot|otp|লগইন|পিন|ভুলে|কী/i,
    chapterIndex: 0,
    answer:
      'লগইন করার পর সেটিংস > Privacy & Security থেকে আপনার নিজের পার্সোনাল কী/পিন সেট বা পরিবর্তন করতে পারবেন। ভুলে গেলে লগইন স্ক্রিনের Forgot Key থেকে অ্যাডমিন (01618071324) থেকে OTP নিয়ে রিসেট করুন।',
  },
  {
    keywords: /chat|msg|message|voice|photo|file|send|চ্যাট|মেসেজ|ভয়েস|ছবি/i,
    chapterIndex: 1,
    answer:
      'Chats ট্যাবে গিয়ে + বাটনে চাপ দিয়ে যেকোনো নম্বর বা কন্টাক্টে মেসেজ, ছবি, ভিডিও, ডকুমেন্ট ও মাইক্রোফোন ধরে ভয়েস মেসেজ পাঠাতে পারবেন।',
  },
  {
    keywords: /call|audio|video|ring|কল|ভিডিও|অডিও/i,
    chapterIndex: 2,
    answer:
      'যেকোনো চ্যাটের উপরের ফোন বা ভিডিও আইকনে চাপ দিয়ে অডিও বা ভিডিও কল করতে পারবেন, আর Calls ট্যাবে সব কল হিস্ট্রি ও কল লিংক পাবেন।',
  },
  {
    keywords: /status|story|group|community|channel|স্ট্যাটাস|গ্রুপ|কমিউনিটি/i,
    chapterIndex: 3,
    answer:
      'Status ট্যাবে ২৪ ঘণ্টার স্ট্যাটাস, গান, ইমোজি ও ছবি শেয়ার করতে পারবেন। Communities ট্যাবে গ্রুপ, চ্যানেল ও ব্রডকাস্ট তৈরি করা যায়।',
  },
  {
    keywords: /notif|push|privacy|last seen|seen|নোটিফিকেশন|লাস্ট সিন|প্রাইভেসি/i,
    chapterIndex: 4,
    answer:
      'Settings > Notifications থেকে Background Push চালু করলে অ্যাপ বন্ধ থাকলেও মেসেজ ও কল অ্যালার্ট পাবেন। Privacy থেকে Last Seen, Profile Photo ও Status নিয়ন্ত্রণ করা যায়।',
  },
  {
    keywords: /theme|skin|gold|backup|sim|device|থিম|ব্যাকআপ|সিম/i,
    chapterIndex: 5,
    answer:
      'Settings থেকে Purple+Blue বা Black+Gold থিম, Auto-Backup, Multi-SIM সুইচ, Linked Devices এবং যেকোনো সময় এই AI টিউটোরিয়াল ভিডিও দেখতে পারবেন।',
  },
];

export async function answerGuideQuestion(
  question: string,
): Promise<{ answer: string; chapterIndex: number }> {
  const clean = question.trim().slice(0, 500);
  const fallback =
    GUIDE_FALLBACKS.find((f) => f.keywords.test(clean)) || GUIDE_FALLBACKS[1];

  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `User question about how to use Mishkat Wire Chat: "${clean}"\n\nApp sections (0-5):\n0: Personal Key/PIN & Forgot Key Admin OTP (01618071324)\n1: Chats, Voice Notes & Media\n2: Audio & Video Calls\n3: 24h Status, Groups & Communities\n4: Outside-App Notifications & Real Last Seen Privacy\n5: Themes (Purple+Blue / Black+Gold), Daily Backup & Multi-SIM\n\nReply in 1-2 helpful sentences in Bengali/Banglish or English matching the user's question, and start your final line with CHAPTER:<0-5>.`,
    });
    const raw = response.text?.trim() || '';
    const match = raw.match(/CHAPTER:\s*([0-5])/i);
    const chapterIndex = match ? Number(match[1]) : fallback.chapterIndex;
    const answer = raw.replace(/CHAPTER:\s*[0-5]/gi, '').trim() || fallback.answer;
    return { answer, chapterIndex };
  } catch {
    return { answer: fallback.answer, chapterIndex: fallback.chapterIndex };
  }
}
