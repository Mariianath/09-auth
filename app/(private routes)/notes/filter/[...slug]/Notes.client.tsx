"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import {
  keepPreviousData,
  useQuery,
} from "@tanstack/react-query";

import { useDebouncedCallback } from "use-debounce";

import NoteList from "@/components/NoteList/NoteList";
import Pagination from "@/components/Pagination/Pagination";
import SearchBox from "@/components/SearchBox/SearchBox";

import { fetchNotes } from "@/lib/api/clientApi";

import type { NoteTag } from "@/types/note";

import css from "./NotesPage.module.css";

interface NotesClientProps {
  tag?: NoteTag;
}

export default function NotesClient({
  tag,
}: NotesClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["notes", search, page, tag ?? "all"],

    queryFn: () =>
      fetchNotes({
        page,
        perPage: 12,
        search,
        tag,
      }),

    placeholderData: keepPreviousData,
  });

  const handleSearch = useDebouncedCallback(
    (value: string) => {
      setSearch(value);
      setPage(1);
    },
    500
  );

  const handleInputChange = (value: string) => {
    setSearchQuery(value);
    handleSearch(value);
  };

  useEffect(() => {
    setPage(1);
  }, [tag]);

  if (isError) {
    throw error;
  }

  const notes = data?.notes ?? [];
  const totalPages = data?.totalPages ?? 0;

  return (
    <main className={css.main}>
      <div className={css.container}>
        <header className={css.toolbar}>
          <SearchBox
            value={searchQuery}
            onSearch={handleInputChange}
          />

          {totalPages > 1 && (
            <Pagination
              totalPages={totalPages}
              currentPage={page}
              onPageChange={setPage}
            />
          )}

          <Link
            href="/notes/action/create"
            className={css.button}
          >
            Create note +
          </Link>
        </header>

        {isLoading && <p>Loading, please wait...</p>}

        {!isLoading && notes.length === 0 && (
          <p>No notes found.</p>
        )}

        {!isLoading && notes.length > 0 && (
          <NoteList notes={notes} />
        )}
      </div>
    </main>
  );
}