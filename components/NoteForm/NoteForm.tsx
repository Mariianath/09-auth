"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";

import { useRouter } from "next/navigation";

import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import { createNote } from "@/lib/api/clientApi";
import { useNoteStore } from "@/lib/store/noteStore";

import type { NoteTag } from "@/types/note";

import css from "./NoteForm.module.css";

const noteTags: NoteTag[] = [
  "Todo",
  "Work",
  "Personal",
  "Meeting",
  "Shopping",
];

export default function NoteForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [hasHydrated, setHasHydrated] = useState(false);

  const draft = useNoteStore((state) => state.draft);
  const setDraft = useNoteStore((state) => state.setDraft);
  const clearDraft = useNoteStore((state) => state.clearDraft);

  useEffect(() => {
    const finishHydration = () => {
      setHasHydrated(true);
    };

    if (useNoteStore.persist.hasHydrated()) {
      finishHydration();
    }

    const unsubscribe =
      useNoteStore.persist.onFinishHydration(finishHydration);

    void useNoteStore.persist.rehydrate();

    return unsubscribe;
  }, []);

  const createMutation = useMutation({
    mutationFn: createNote,

    onSuccess: async () => {
      clearDraft();

      await queryClient.invalidateQueries({
        queryKey: ["notes"],
      });

      toast.success("Note created");

      router.push("/notes/filter/all");
    },

    onError: () => {
      toast.error("Failed to create note");
    },
  });

  const handleTitleChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setDraft({
      title: event.target.value,
    });
  };

  const handleContentChange = (
    event: ChangeEvent<HTMLTextAreaElement>
  ) => {
    setDraft({
      content: event.target.value,
    });
  };

  const handleTagChange = (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    setDraft({
      tag: event.target.value as NoteTag,
    });
  };

  const formAction = (formData: FormData) => {
    const title = String(
      formData.get("title") ?? ""
    ).trim();

    const content = String(
      formData.get("content") ?? ""
    );

    const tag = String(
      formData.get("tag") ?? "Todo"
    ) as NoteTag;

    if (title.length < 3) {
      toast.error("Title must be at least 3 characters");
      return;
    }

    if (title.length > 50) {
      toast.error("Title must be at most 50 characters");
      return;
    }

    if (content.length > 500) {
      toast.error("Content must be at most 500 characters");
      return;
    }

    if (!noteTags.includes(tag)) {
      toast.error("Please select a valid tag");
      return;
    }

    createMutation.mutate({
      title,
      content,
      tag,
    });
  };

  const handleCancel = () => {
    router.back();
  };

  if (!hasHydrated) {
    return <p>Loading draft...</p>;
  }

  return (
    <form className={css.form} action={formAction}>
      <div className={css.formGroup}>
        <label htmlFor="title">Title</label>

        <input
          id="title"
          type="text"
          name="title"
          className={css.input}
          defaultValue={draft.title}
          minLength={3}
          maxLength={50}
          required
          onChange={handleTitleChange}
        />
      </div>

      <div className={css.formGroup}>
        <label htmlFor="content">Content</label>

        <textarea
          id="content"
          name="content"
          rows={8}
          className={css.textarea}
          defaultValue={draft.content}
          maxLength={500}
          onChange={handleContentChange}
        />
      </div>

      <div className={css.formGroup}>
        <label htmlFor="tag">Tag</label>

        <select
          id="tag"
          name="tag"
          className={css.select}
          defaultValue={draft.tag}
          required
          onChange={handleTagChange}
        >
          {noteTags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      </div>

      <div className={css.actions}>
        <button
          type="button"
          className={css.cancelButton}
          disabled={createMutation.isPending}
          onClick={handleCancel}
        >
          Cancel
        </button>

        <button
          type="submit"
          className={css.submitButton}
          disabled={createMutation.isPending}
        >
          {createMutation.isPending
            ? "Creating..."
            : "Create note"}
        </button>
      </div>
    </form>
  );
}