export enum MessageType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  VIDEO_CALL = 'VIDEO_CALL',
  SYSTEM = 'SYSTEM', // For timestamps or "Pat" messages
}

export enum Sender {
  ME = 'ME',
  OTHER = 'OTHER',
}

export interface Message {
  id: string;
  type: MessageType;
  content?: string;
  imageUrl?: string;
  sender: Sender;
  timestamp: Date;
  meta?: {
    callDuration?: string;
    callStatus?: string;
  };
}

export interface User {
  id: string;
  name: string;
  avatarUrl: string;
}