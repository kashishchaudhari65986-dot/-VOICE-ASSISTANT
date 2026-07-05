export type AssistantState = "idle" | "listening" | "processing" | "speaking";

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
  isVoice?: boolean;
}

export interface Feature {
  title: string;
  description: string;
  iconName: string;
}

export interface Step {
  number: string;
  title: string;
  description: string;
  iconName: string;
}
