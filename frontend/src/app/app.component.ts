import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from './services/auth.service';
import { NotesService } from './services/notes.service';
import { Note } from './models/note';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  authMode: 'login' | 'register' = 'login';
  email = '';
  password = '';
  authMessage = '';
  authError = false;

  userEmail = '';
  notes: Note[] = [];
  noteTitle = '';
  noteContent = '';
  noteMessage = '';
  noteError = false;
  editingNoteId: number | null = null;

  constructor(
    private authService: AuthService,
    private notesService: NotesService
  ) {}

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.userEmail = this.authService.getEmail() || '';
      this.loadNotes();
    }
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get isEditing(): boolean {
    return this.editingNoteId !== null;
  }

  setAuthMode(mode: 'login' | 'register'): void {
    this.authMode = mode;
    this.authMessage = '';
    this.authError = false;
  }

  submitAuth(): void {
    this.authMessage = '';
    this.authError = false;

    if (this.authMode === 'register') {
      this.authService.register(this.email, this.password).subscribe({
        next: () => {
          this.authMessage = 'Registered successfully. Please login.';
          this.authError = false;
          this.authMode = 'login';
          this.password = '';
        },
        error: (err) => {
          this.authMessage = err.error?.detail || 'Registration failed';
          this.authError = true;
        },
      });
      return;
    }

    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        this.userEmail = this.email;
        this.password = '';
        this.authMessage = '';
        this.loadNotes();
      },
      error: (err) => {
        this.authMessage = err.error?.detail || 'Login failed';
        this.authError = true;
      },
    });
  }

  logout(): void {
    this.authService.logout();
    this.notes = [];
    this.userEmail = '';
    this.resetNoteForm();
    this.authMode = 'login';
  }

  loadNotes(): void {
    this.notesService.getNotes().subscribe({
      next: (notes) => {
        this.notes = notes;
      },
      error: (err) => {
        this.noteMessage = err.error?.detail || 'Failed to load notes';
        this.noteError = true;
        if (err.status === 401) {
          this.logout();
        }
      },
    });
  }

  submitNote(): void {
    const payload = {
      title: this.noteTitle.trim(),
      content: this.noteContent.trim(),
    };

    if (!payload.title || !payload.content) {
      return;
    }

    if (this.editingNoteId !== null) {
      this.notesService.updateNote(this.editingNoteId, payload).subscribe({
        next: () => {
          this.noteMessage = 'Note updated';
          this.noteError = false;
          this.resetNoteForm();
          this.loadNotes();
        },
        error: (err) => {
          this.noteMessage = err.error?.detail || 'Update failed';
          this.noteError = true;
        },
      });
      return;
    }

    this.notesService.createNote(payload).subscribe({
      next: () => {
        this.noteMessage = 'Note created';
        this.noteError = false;
        this.resetNoteForm();
        this.loadNotes();
      },
      error: (err) => {
        this.noteMessage = err.error?.detail || 'Create failed';
        this.noteError = true;
      },
    });
  }

  editNote(note: Note): void {
    this.editingNoteId = note.id;
    this.noteTitle = note.title;
    this.noteContent = note.content;
    this.noteMessage = '';
  }

  cancelEdit(): void {
    this.resetNoteForm();
  }

  deleteNote(note: Note): void {
    if (!confirm(`Delete "${note.title}"?`)) {
      return;
    }

    this.notesService.deleteNote(note.id).subscribe({
      next: () => {
        if (this.editingNoteId === note.id) {
          this.resetNoteForm();
        }
        this.noteMessage = 'Note deleted';
        this.noteError = false;
        this.loadNotes();
      },
      error: (err) => {
        this.noteMessage = err.error?.detail || 'Delete failed';
        this.noteError = true;
      },
    });
  }

  private resetNoteForm(): void {
    this.editingNoteId = null;
    this.noteTitle = '';
    this.noteContent = '';
  }
}
