import { Injectable, inject } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Observable } from 'rxjs';

import { Document } from '../models/document';

@Injectable({
  providedIn: 'root'
})
export class DocumentService {

  private readonly http = inject(HttpClient);

  private readonly baseUrl = '/api/documents';

  // Get all documents

  getDocuments(): Observable<Document[]> {

    return this.http.get<Document[]>(this.baseUrl);
  }

  // Upload PDF

  uploadDocument(file: File): Observable<string> {

    const formData = new FormData();

    formData.append('file', file);

    return this.http.post(
      `${this.baseUrl}/upload`,
      formData,
      { responseType: 'text' }
    );
  }

  // Delete document

  deleteDocument(id: string): Observable<unknown> {

    return this.http.delete(
      `${this.baseUrl}/${id}`
    );
  }
}