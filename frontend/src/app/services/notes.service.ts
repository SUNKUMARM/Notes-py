import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Note, NotePayload } from '../models/note';

@Injectable({ providedIn: 'root' })
export class NotesService {
  constructor(private http: HttpClient) {}

  getNotes(): Observable<Note[]> {
    return this.http.get<Note[]>('/notes/');
  }

  createNote(payload: NotePayload): Observable<Note> {
    return this.http.post<Note>('/notes/', payload);
  }

  updateNote(id: number, payload: NotePayload): Observable<Note> {
    return this.http.put<Note>(`/notes/${id}`, payload);
  }

  deleteNote(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`/notes/${id}`);
  }
}
