import type { AxiosResponse } from "axios";

import { cookies } from "next/headers";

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

export interface SessionResponse {
  success: boolean;
}

const getCookieHeader = async (): Promise<string> => {
  const cookieStore = await cookies();

  return cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ");
};

export const fetchNotes = async ({
  page,
  perPage,
  search,
  tag,
}: FetchNotesParams): Promise<FetchNotesResponse> => {
  const cookieHeader = await getCookieHeader();

  const response = await api.get<FetchNotesResponse>(
    "/notes",
    {
      params: {
        page,
        perPage,
        search: search || undefined,
        tag: tag || undefined,
      },
      headers: {
        Cookie: cookieHeader,
      },
    }
  );

  return response.data;
};

export const fetchNoteById = async (
  id: string
): Promise<Note> => {
  const cookieHeader = await getCookieHeader();

  const response = await api.get<Note>(
    `/notes/${id}`,
    {
      headers: {
        Cookie: cookieHeader,
      },
    }
  );

  return response.data;
};

export const getMe = async (): Promise<User> => {
  const cookieHeader = await getCookieHeader();

  const response = await api.get<User>(
    "/users/me",
    {
      headers: {
        Cookie: cookieHeader,
      },
    }
  );

  return response.data;
};

export const checkSession = async (): Promise<
  AxiosResponse<SessionResponse>
> => {
  const cookieHeader = await getCookieHeader();

  return api.get<SessionResponse>(
    "/auth/session",
    {
      headers: {
        Cookie: cookieHeader,
      },
    }
  );
};