import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatMessageRequest {
  message: string;
  conversationId?: string;
}

export interface ChatMessageResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    logprobs: any;
    finish_reason: string;
    message: {
      role: 'assistant' | 'user' | 'system';
      content: string;
    };
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  stats: any;
  system_fingerprint: string;
}

// Interface for conversation history items
export interface ConversationItem {
  id: string;
  role: 'assistant' | 'user' | 'system';
  content: string;
  created: number;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  // Use Angular dev proxy to avoid CORS in development
  private readonly baseUrl = 'http://localhost:8090/api/v1/bot';

  sendMessage(payload: ChatMessageRequest): Observable<ChatMessageResponse> {
    return this.http.post<ChatMessageResponse>(`${this.baseUrl}/send`, payload);
  }

  // Example: fetch conversation history
  getConversation(conversationId: string): Observable<ConversationItem[]> {
    return this.http.get<ConversationItem[]>(`${this.baseUrl}/conversations/${conversationId}`);
  }
}
