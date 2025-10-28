import { franklinSystemPrompt } from "@/lib/prompts/franklin";
import { rogersSystemPrompt } from "@/lib/prompts/rogers";
import { socratesSystemPrompt } from "@/lib/prompts/socrates";

export const mentorSystemPrompts = {
  socrates: socratesSystemPrompt,
  franklin: franklinSystemPrompt,
  rogers: rogersSystemPrompt,
} as const;

export type MentorId = "socrates" | "franklin" | "rogers";
// | "feynman"
// | "jobs"
// | "oprah"
// | "drucker"
// | "twain";

export type ActiveMentorId = keyof typeof mentorSystemPrompts;

export interface MentorProfile {
  id: MentorId;
  name: string;
  nameEn: string;
  style: string;
  icon: string;
  description: string;
  scenarios: string;
  supportsGeneration: boolean;
}

export const mentorProfiles: MentorProfile[] = [
  {
    id: "socrates",
    name: "苏格拉底",
    nameEn: "Socrates",
    style: "反问式引导",
    icon: "🏛️",
    description: "用递进式问题帮对方自己找到答案",
    scenarios: "对方有能力但表达模糊时",
    supportsGeneration: true,
  },
  {
    id: "franklin",
    name: "本杰明·富兰克林",
    nameEn: "Benjamin Franklin",
    style: "务实解决者",
    icon: "🛠️",
    description: "提供高效可执行的方案，量化成本和收益",
    scenarios: "对方需要快速落地的解决办法",
    supportsGeneration: true,
  },
  {
    id: "rogers",
    name: "卡尔·罗杰斯",
    nameEn: "Carl Rogers",
    style: "共情式沟通",
    icon: "🌿",
    description: "先共情情绪，再引导建立心理安全感",
    scenarios: "对方焦虑、害怕出错或关系紧张时",
    supportsGeneration: true,
  },
  // {
  //   id: "feynman",
  //   name: "理查德·费曼",
  //   nameEn: "Richard Feynman",
  //   style: "类比大师",
  //   icon: "✨",
  //   description: "用生动类比把复杂概念讲得通俗易懂",
  //   scenarios: "需要解释概念或让人快速理解原理",
  //   supportsGeneration: false,
  // },
  // {
  //   id: "jobs",
  //   name: "史蒂夫·乔布斯",
  //   nameEn: "Steve Jobs",
  //   style: "产品思维",
  //   icon: "⚡️",
  //   description: "站在用户体验角度，强调聚焦与取舍",
  //   scenarios: "需要梳理愿景或寻找差异化",
  //   supportsGeneration: false,
  // },
  // {
  //   id: "oprah",
  //   name: "奥普拉·温弗瑞",
  //   nameEn: "Oprah Winfrey",
  //   style: "情绪引导",
  //   icon: "🤝",
  //   description: "用温暖提问让对话者敞开心扉",
  //   scenarios: "需要情绪支持或建立信任时",
  //   supportsGeneration: false,
  // },
  // {
  //   id: "drucker",
  //   name: "彼得·德鲁克",
  //   nameEn: "Peter Drucker",
  //   style: "结构化思考",
  //   icon: "📊",
  //   description: "从目标、现状、方案三个维度拆解问题",
  //   scenarios: "需要建立流程或明确优先级时",
  //   supportsGeneration: false,
  // },
  // {
  //   id: "twain",
  //   name: "马克·吐温",
  //   nameEn: "Mark Twain",
  //   style: "幽默化解",
  //   icon: "🎭",
  //   description: "用幽默巧妙缓解尴尬与冲突",
  //   scenarios: "需要化解紧张气氛或调侃回应时",
  //   supportsGeneration: false,
  // },
];

export const defaultMentorIds: ActiveMentorId[] = [
  "socrates",
  "franklin",
  "rogers",
];

export const activeMentorIds = Object.keys(
  mentorSystemPrompts
) as ActiveMentorId[];

export function isActiveMentorId(id: MentorId): id is ActiveMentorId {
  return id in mentorSystemPrompts;
}
