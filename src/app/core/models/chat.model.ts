export interface ChatMessage {
  id: string;
  text: string;
  type: MessageType;
  timestamp: Date;
  jobs?: any[];
}

export enum MessageType {
  User = 'user',
  Assistant = 'assistant',
  System = 'system',
  Error = 'error'
}

export interface ConversationContext {
  conversationId: string;
  lastQuery?: string;
  filters?: any;
}
