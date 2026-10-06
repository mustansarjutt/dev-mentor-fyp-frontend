"use client";

import { useRef, useState, useTransition, type ChangeEvent } from "react";
import { FormAlert } from "@/components/ui/form-alert";
import { Icon } from "@/components/ui/icon";
import { CONNECTION_FAILURE } from "@/lib/action-result";
import { PHOTO_MAX_MB, PHOTO_TYPES } from "@/lib/validation";
import { actionButtonStyles } from "../../_components/action-button";
import { Avatar } from "../../_components/avatar";
import { SectionCard, SectionHeader } from "../../_components/section-card";
import { removePhoto, savePhoto } from "../actions";

type PhotoFormProps = {
  initials: string;
  photoUrl: string | null;
};

export function PhotoForm({ initials, photoUrl: savedPhotoUrl }: PhotoFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadButtonRef = useRef<HTMLButtonElement>(null);
  const [isPending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<"upload" | "remove">();
  const [photoUrl, setPhotoUrl] = useState(savedPhotoUrl);
  const [formError, setFormError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const isUploading = isPending && pendingAction === "upload";
  const isRemoving = isPending && pendingAction === "remove";

  function showPhoto(url: string | null) {
    if (photoUrl?.startsWith("blob:")) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(url);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setSuccess(undefined);
    if (!PHOTO_TYPES.includes(file.type)) {
      setFormError("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > PHOTO_MAX_MB * 1024 * 1024) {
      setFormError(`Choose an image up to ${PHOTO_MAX_MB} MB.`);
      return;
    }

    const formData = new FormData();
    formData.set("photo", file);
    setFormError(undefined);
    setPendingAction("upload");

    startTransition(async () => {
      const result = await savePhoto(formData).catch(() => CONNECTION_FAILURE);

      if (!result.ok) {
        setFormError(result.message);
        return;
      }

      showPhoto(URL.createObjectURL(file));
      setSuccess("Your photo has been updated.");
    });
  }

  function handleRemove() {
    setFormError(undefined);
    setSuccess(undefined);
    setPendingAction("remove");

    startTransition(async () => {
      const result = await removePhoto().catch(() => CONNECTION_FAILURE);

      if (!result.ok) {
        setFormError(result.message);
        return;
      }

      showPhoto(null);
      setSuccess("Your photo has been removed.");
      uploadButtonRef.current?.focus();
    });
  }

  return (
    <SectionCard aria-labelledby="photo-title">
      <SectionHeader
        titleId="photo-title"
        title="Profile photo"
        description="Shown beside your name across DevMentor."
      />
      <div className="flex flex-col gap-5 px-4 pb-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar initials={initials} photoUrl={photoUrl} size="lg" />
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap gap-2.5">
              <button
                ref={uploadButtonRef}
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                aria-describedby="photo-hint"
                className={actionButtonStyles({ variant: "primary", size: "lg" })}
              >
                {isUploading ? (
                  <>
                    <Icon src="/icons/spinner.svg" className="animate-spin" />
                    Uploading…
                  </>
                ) : photoUrl ? (
                  "Change photo"
                ) : (
                  "Upload photo"
                )}
              </button>
              {photoUrl ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleRemove}
                  className={actionButtonStyles({ size: "lg" })}
                >
                  {isRemoving ? (
                    <>
                      <Icon src="/icons/spinner.svg" className="animate-spin" />
                      Removing…
                    </>
                  ) : (
                    "Remove photo"
                  )}
                </button>
              ) : null}
            </div>
            <p id="photo-hint" className="text-xs leading-4 text-slate-400">
              JPG, PNG or WebP, up to {PHOTO_MAX_MB} MB.
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept={PHOTO_TYPES.join(",")}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <FormAlert>{formError}</FormAlert>
        <FormAlert tone="success">{success}</FormAlert>
      </div>
    </SectionCard>
  );
}
