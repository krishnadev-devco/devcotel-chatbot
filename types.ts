export enum Sender {
  USER = 'USER',
  BOT = 'BOT',
}

export interface Attachment {
  name: string;
  mimeType: string;
  data: string; // Base64 string
}

export interface Course {
  title: string;
  platform: string;
  price: string;
  duration: string;
  level: string;
  link?: string;
  description: string;
}

export interface Message {
  id: string;
  sender: Sender;
  text: string;
  timestamp: number;
  isStreaming?: boolean;
  groundingMetadata?: GroundingMetadata;
  courses?: Course[];
  attachments?: Attachment[];
}

export interface GroundingMetadata {
  searchEntryPoint?: {
    renderedContent: string;
  };
  groundingChunks?: Array<{
    web?: {
      uri: string;
      title: string;
    };
  }>;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}