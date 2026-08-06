import { api } from "./api";

import type { Note, NoteTag } from "@/types/note";
import type { User } from "@/types/user";

export interface FetchNotesParams {
  page: number;
  perPage: number;
  search?: string;
  tag?: NoteTag;
}

export interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}

export interface CreateNoteData {
  title: string;
  content: string;
  tag: NoteTag;
}

interface AuthRequest {
  email: string;
  password: string;
}

interface UpdateUserRequest {
  username: string;
}

interface SessionResponse {
  success: boolean;
}

export const fetchNotes = async ({
  page,
  perPage,
  search,
  tag,
}: FetchNotesParams): Promise<FetchNotesResponse> => {
  const response = await api.get<FetchNotesResponse>("/notes", {
    params: {
      page,
      perPage,
      search: search || undefined,
      tag: tag || undefined,
    },
  });

  return response.data;
};

export const fetchNoteById = async (
  id: string
): Promise<Note> => {
  const response = await api.get<Note>(`/notes/${id}`);

  return response.data;
};

export const createNote = async (
  note: CreateNoteData
): Promise<Note> => {
  const response = await api.post<Note>("/notes", note);

  return response.data;
};

export const deleteNote = async (
  id: string
): Promise<Note> => {
  const response = await api.delete<Note>(`/notes/${id}`);

  return response.data;
};

export const register = async (
  credentials: AuthRequest
): Promise<User> => {
  const response = await api.post<User>(
    "/auth/register",
    credentials
  );

  return response.data;
};

export const login = async (
  credentials: AuthRequest
): Promise<User> => {
  const response = await api.post<User>(
    "/auth/login",
    credentials
  );

  return response.data;
};

export const logout = async (): Promise<void> => {
  await api.post("/auth/logout");
};

export const checkSession = async (): Promise<boolean> => {
  const response = await api.get<SessionResponse>(
    "/auth/session"
  );

  return response.data.success;
};

export const getMe = async (): Promise<User> => {
  const response = await api.get<User>("/users/me");

  return response.data;
};

export const updateMe = async (
  data: UpdateUserRequest
): Promise<User> => {
  const response = await api.patch<User>(
    "/users/me",
    data
  );

  return response.data;
};