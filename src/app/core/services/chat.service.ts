import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { AuthService } from './auth.service';

import { ConversationResponse
} from '../models/document';
export interface Pdf {
  id: string;
  file_name: string;
  total_chunks: number;
  uploaded_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {

  private readonly http = inject(HttpClient);

  private readonly auth = inject(AuthService);

  private readonly url = '/api/documents';


openConversation(
  documentId: string
): Promise<ConversationResponse> {

  return firstValueFrom(
    this.http.post<ConversationResponse>(
      `/api/conversations/${documentId}/open`,
      {}
    )
  );
}

newConversation(
  documentId: string
): Promise<ConversationResponse> {

  return firstValueFrom(
    this.http.post<ConversationResponse>(
      `/api/conversations/${documentId}/new`,
      {}
    )
  );
}

  // ==========================================
  // 1. Get uploaded documents
  // ==========================================

  list(): Promise<Pdf[]> {

    return firstValueFrom(
      this.http.get<Pdf[]>(this.url)
    );
  }

  // ==========================================
  // 2. Upload PDF
  // ==========================================

  upload(file: File) {

    const data = new FormData();

    data.append('file', file);

    return firstValueFrom(

      this.http.post<{ chunks: number }>(
        this.url + '/upload',
        data
      )

    );
  }

  // ==========================================
  // 3. Delete document
  // ==========================================

  remove(id: string) {

    return firstValueFrom(
      this.http.delete(this.url + '/' + id)
    );
  }

  // ==========================================
  // 4. Normal and streaming chat
  // ==========================================

  async ask(
    question: string,
    fileName: string,
    conversationId: string,
    stream: boolean,
    signal: AbortSignal,
    append: (s: string) => void
  ): Promise<void> {

    const token = this.auth.getToken();

    if (!token) {
      return this.auth.logout();
    }

    const endpoint = stream ? 'stream' : 'ask';

    const res = await fetch(
      '/api/modular-rag/' + endpoint,
      {
        method: 'POST',

        signal,

        headers: {

          Authorization: 'Bearer ' + token,

          'Content-Type': 'application/json',

          Accept: stream
            ? 'text/event-stream'
            : 'application/json'
        },

        body: JSON.stringify({
          question,
          fileName,
          conversationId
        })
      }
    );

    // Handle expired JWT

    if (
      res.status === 401 &&
      this.auth.getToken() === token
    ) {
      this.auth.logout();
    }

    if (!res.ok) {

      throw new Error(
        'Request failed',
        { cause: res.status }
      );
    }

    // Normal response

    if (!stream) {

      const response = await res.json();

      append(response.answer);

      return;
    }

    // Streaming response

    if (!res.body) {

      throw new Error('Missing response stream');
    }

    const reader = res.body.getReader();

    const decoder = new TextDecoder();

    let buffer = '';

    while (true) {

      const { value, done } = await reader.read();

      buffer += decoder.decode(
        value,
        { stream: !done }
      );

      if (done) {
        buffer += '\n';
      }

      const lines = buffer.split(/\r?\n/);

      buffer = lines.pop() ?? '';

      for (const line of lines) {

        if (line.startsWith('data:')) {

          const chunk = JSON.parse(line.slice(5));

          append(chunk.text);
        }
      }

      if (done) {
        break;
      }
    }
  }
}