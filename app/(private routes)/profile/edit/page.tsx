"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import Image from "next/image";
import { useRouter } from "next/navigation";

import { isAxiosError } from "axios";

import { updateMe } from "@/lib/api/clientApi";
import { useAuthStore } from "@/lib/store/authStore";

import css from "./EditProfilePage.module.css";

export default function EditProfilePage() {
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [username, setUsername] = useState(
    user?.username ?? ""
  );

  const [error, setError] = useState("");

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  if (!user) {
    return <p>Loading...</p>;
  }

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");

    if (!username.trim()) {
      setError("Username is required.");
      return;
    }

    setIsSubmitting(true);

    try {
      const updatedUser = await updateMe({
        username: username.trim(),
      });

      setUser(updatedUser);

      router.push("/profile");
      router.refresh();
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        const message =
          typeof error.response?.data?.message ===
          "string"
            ? error.response.data.message
            : "Failed to update profile.";

        setError(message);
      } else {
        setError("Failed to update profile.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={css.mainContent}>
      <div className={css.profileCard}>
        <h1 className={css.formTitle}>
          Edit Profile
        </h1>

        <Image
          src={user.avatar}
          alt="Avatar"
          width={120}
          height={120}
          className={css.avatar}
        />

        <form
          onSubmit={handleSubmit}
          className={css.profileInfo}
        >
          <div className={css.usernameWrapper}>
            <label htmlFor="username">
              Username
            </label>

            <input
              id="username"
              className={css.input}
              value={username}
              onChange={(event) =>
                setUsername(event.target.value)
              }
            />
          </div>

          <p>Email: {user.email}</p>

          <div className={css.actions}>
            <button
              type="submit"
              className={css.saveButton}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Saving..."
                : "Save"}
            </button>

            <button
              type="button"
              className={css.cancelButton}
              onClick={() =>
                router.push("/profile")
              }
            >
              Cancel
            </button>
          </div>

          {error && (
            <p className={css.error}>
              {error}
            </p>
          )}
        </form>
      </div>
    </main>
  );
}