import {
  Component,
  inject,
  signal,
  OnInit,
  OnDestroy
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { MarkdownPipe } from './markdown.pipe';
import { HttpErrorResponse } from '@angular/common/http';

import {
  ChatService,
  Pdf
} from '../../core/services/chat.service';

import {
  AuthService
} from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,

  imports: [
    FormsModule,
    MarkdownPipe
  ],

  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {

  readonly auth = inject(AuthService);

  private readonly api = inject(ChatService);

  // ==========================================
  // Application state
  // ==========================================

  docs = signal<Pdf[]>([]);

  selected = signal<Pdf | null>(null);

  turns = signal<{
    q: string;
    a: string;
  }[]>([]);

  busy = signal('');

  notice = signal('');

  filter = '';

  draft = '';

  stream = true;

  private id: string = '';

loadingHistory = signal(false);

private historyRequest = 0;

  private controller?: AbortController;


  // ==========================================
  // Lifecycle methods
  // ==========================================

  ngOnInit(): void {

    void this.refresh();
  }

  ngOnDestroy(): void {

    this.stop();
  }


  // ==========================================
  // Stop generation
  // ==========================================

  stop(): void {

    this.controller?.abort();
  }


  // ==========================================
  // Select document and start new conversation
  // ==========================================

  async choose(doc: Pdf | null): Promise<void> {

  if (this.loadingHistory() && !doc) {
    this.historyRequest++;
  }

  const requestId = ++this.historyRequest;

  this.selected.set(doc);

  this.turns.set([]);

  this.id = '';

  this.draft = '';

  this.notice.set('');

  if (!doc) {
    this.loadingHistory.set(false);
    return;
  }

  this.loadingHistory.set(true);

  try {

    const response =
      await this.api.openConversation(doc.id);

    if (requestId !== this.historyRequest) {
      return;
    }

    this.id = response.conversationId;

    const history: { q: string; a: string }[] = [];

    for (const message of response.messages) {

      if (message.role === 'USER') {

        history.push({
          q: message.content,
          a: ''
        });

      } else if (message.role === 'ASSISTANT') {

        const last = history[history.length - 1];

        if (last) {
          last.a += message.content;
        }
      }
    }

    this.turns.set(history);
    console.log('Messages restored:', history.length);

  } catch (error) {
    if (requestId === this.historyRequest) {
      this.notice.set(
        'Unable to load conversation history.'
      );
    }

  } finally {

    if (requestId === this.historyRequest) {
      this.loadingHistory.set(false);
    }
  }
}

async newChat(): Promise<void> {

  const doc = this.selected();

  if (!doc || this.loadingHistory() || this.busy()) {
    return;
  }

  const requestId = ++this.historyRequest;

  this.loadingHistory.set(true);

  try {

    const response =
      await this.api.newConversation(doc.id);

    if (requestId !== this.historyRequest) {
      return;
    }

    this.id = response.conversationId;

    this.turns.set([]);

    this.draft = '';

    this.notice.set('New conversation started.');

  } catch (error) {

    if (requestId === this.historyRequest) {
      this.notice.set(
        'Unable to create a new conversation.'
      );
    }

  } finally {

    if (requestId === this.historyRequest) {
      this.loadingHistory.set(false);
    }
  }
}


  // ==========================================
  // Common loading and exception handling
  // ==========================================

  private async run(
    label: string,
    action: () => Promise<void>
  ): Promise<void> {

    if (this.busy()) {
      return;
    }

    this.busy.set(label);

    this.notice.set('');

    try {

      await action();

    } catch (e) {

      const status =
        e instanceof HttpErrorResponse
          ? e.status
          : e instanceof Error
            ? e.cause
            : null;

      if (this.controller?.signal.aborted) {

        this.notice.set('Answer stopped.');

      } else if (status === 429) {

        this.notice.set(
          'Rate limit reached. Please try again later.'
        );

      } else if (status === 409) {

        this.notice.set(
          'This PDF already exists.'
        );

      } else if (status === 413) {

        this.notice.set(
          'PDF exceeds the 20 MB limit.'
        );

      } else if (
        status === 502 ||
        status === 503
      ) {

        this.notice.set(
          'AI service unavailable. Please try later.'
        );

      } else {

        this.notice.set(
          'Request failed. Check your connection and retry.'
        );
      }

    } finally {

      this.busy.set('');

      this.controller = undefined;
    }
  }


  // ==========================================
  // Fetch all documents
  // ==========================================

  refresh() {

    return this.run('Loading', async () => {

      const docs = await this.api.list();

      this.docs.set(docs);

      if (
        !docs.some(d => d.id === this.selected()?.id)
      ) {

        this.choose(docs[0] ?? null);
      }
    });
  }


  // ==========================================
  // Upload PDF
  // ==========================================

  upload(input: HTMLInputElement) {

    const file = input.files?.[0];

    input.value = '';

    if (!file) {
      return;
    }

    // Validate PDF

    if (
      !/\.pdf$/i.test(file.name) ||
      !file.size ||
      file.size > 20 * 1024 * 1024
    ) {

      this.notice.set(
        'Choose a non-empty PDF up to 20 MB.'
      );

      return;
    }

    return this.run('Uploading', async () => {

      const result = await this.api.upload(file);

      const docs = await this.api.list();

      this.docs.set(docs);

      this.filter = '';

      const added = docs.find(
        d => d.file_name === file.name
      );

      if (added) {

        this.choose(added);
      }

      this.notice.set(

        result.chunks === 0

          ? 'Document already uploaded.'

          : 'PDF uploaded successfully.'
      );
    });
  }


  // ==========================================
  // Delete document
  // ==========================================

  remove(doc: Pdf) {

    const confirmed = window.confirm(
      'Delete ' + doc.file_name +
      ' and its embeddings?'
    );

    if (!confirmed) {
      return;
    }

    return this.run('Deleting', async () => {

      await this.api.remove(doc.id);

      this.docs.update(list =>

        list.filter(d => d.id !== doc.id)
      );

      if (this.selected()?.id === doc.id) {

        this.choose(this.docs()[0] ?? null);
      }

      this.notice.set(
        'PDF deleted successfully.'
      );
    });
  }


  // ==========================================
  // Send question to AI
  // ==========================================

  send() {

    if (this.loadingHistory() || !this.id) {

  this.notice.set(
    'Please open a conversation before sending.'
  );

  return;
}

    const doc = this.selected();

    const q = this.draft.trim();

    if (!doc || !q || this.busy()) {
      return;
    }

    return this.run('Answering', async () => {

      this.draft = '';

      this.controller = new AbortController();

      const previous = this.turns();

      let a = '';

      // Update chat messages

      const render = () => {

        this.turns.set([
          ...previous,
          { q, a }
        ]);
      };

      render();

      try {

        await this.api.ask(

          q,

          doc.file_name,

          this.id,

          this.stream,

          this.controller.signal,

          text => {

            if (typeof text === 'string') {

              a += text;
            }

            render();
          }
        );

        if (!a.trim()) {

          throw new Error('Empty response');
        }

      } catch (e) {

        this.draft = q;

        a = a
          ? a + '\n[Incomplete]'
          : 'No answer received.';

        render();

        throw e;
      }
    });
  }
}