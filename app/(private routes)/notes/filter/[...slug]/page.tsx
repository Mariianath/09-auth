import type { Metadata } from "next";

import { notFound } from "next/navigation";

import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";

import { fetchNotes } from "@/lib/api/serverApi";

import type { NoteTag } from "@/types/note";

import NotesClient from "./Notes.client";

interface NotesPageProps {
  params: Promise<{
    slug: string[];
  }>;
}

const tags: NoteTag[] = [
  "Todo",
  "Work",
  "Personal",
  "Meeting",
  "Shopping",
];

export async function generateMetadata({
  params,
}: NotesPageProps): Promise<Metadata> {
  const { slug } = await params;

  const currentFilter = slug[0] ?? "all";

  const filterTitle =
    currentFilter === "all"
      ? "All notes"
      : `${currentFilter} notes`;

  const description =
    currentFilter === "all"
      ? "Browse all your personal notes in NoteHub."
      : `Browse your ${currentFilter} notes in NoteHub.`;

  return {
    title: `${filterTitle} | NoteHub`,
    description,

    openGraph: {
      title: `${filterTitle} | NoteHub`,
      description,
      url: `https://notehub.com/notes/filter/${currentFilter}`,

      images: [
        {
          url: "https://ac.goit.global/fullstack/react/notehub-og-meta.jpg",
          width: 1200,
          height: 630,
          alt: `${filterTitle} in NoteHub`,
        },
      ],
    },
  };
}

export default async function NotesPage({
  params,
}: NotesPageProps) {
  const { slug } = await params;

  const selectedFilter = slug[0] ?? "all";

  let tag: NoteTag | undefined;

  if (selectedFilter !== "all") {
    if (!tags.includes(selectedFilter as NoteTag)) {
      notFound();
    }

    tag = selectedFilter as NoteTag;
  }

  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["notes", "", 1, tag ?? "all"],

    queryFn: () =>
      fetchNotes({
        page: 1,
        perPage: 12,
        search: "",
        tag,
      }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient tag={tag} />
    </HydrationBoundary>
  );
}