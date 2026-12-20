export interface Document {

  id: string;

  file_name: string;

  total_chunks: number;

  uploaded_at: string;

}

export interface ChatMessage {
  role: 'USER' | 'ASSISTANT';
  content: string;
}

export interface ConversationResponse {
  conversationId: string;
  messages: ChatMessage[];
}