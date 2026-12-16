import { type FormEvent, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ImagePicker } from "@/entities/media";
import { LocationFields } from "@/entities/location";
import { Alert } from "@/shared/ui/Alert";
import { Button } from "@/shared/ui/Button";
import { SaveStatus } from "@/shared/ui/SaveStatus";
import { Textarea } from "@/shared/ui/Textarea";
import { getPostDraft, newPostSession, PhotosFailedError } from "../api/createPost";
import { usePostDraft } from "../api/usePostDraft";
import { emptyPostForm, POST_MAX_IMAGES, POST_MAX_LENGTH, type PostFormData } from "../model/types";
import { type PostFormErrors, validatePost } from "../model/validation";

type PostFormProps = {
    onCreated: () => void
    // Continue a saved draft instead of starting a new post
    draftId?: string
}

export function PostForm({ onCreated, draftId }: PostFormProps) {
    const { t } = useTranslation("createPost")
    const draft = useQuery({
        queryKey: ["post", "draft", draftId],
        queryFn: () => getPostDraft(draftId as string),
        enabled: Boolean(draftId),
        // The form owns the state from here on
        staleTime: Infinity,
        gcTime: 0,
    })
    if (!draftId) return <PostEditor onCreated={onCreated} />
    if (draft.isError) return <Alert title={t("createPost.draftFailedTitle")} text={t("createPost.draftFailedText")} />
    if (!draft.data) return <p className={"text-body-sm text-ink-muted"}>{t("createPost.draftLoading")}</p>
    return <PostEditor onCreated={onCreated} draft={draft.data} />
}

type PostEditorProps = {
    onCreated: () => void
    draft?: { id: string; data: PostFormData }
}

function PostEditor({ onCreated, draft }: PostEditorProps) {
    const { t } = useTranslation("createPost")
    const [data, setData] = useState<PostFormData>(draft?.data ?? emptyPostForm)
    const [errors, setErrors] = useState<PostFormErrors>({})
    // Survives retries of the same form so the post is not created twice
    const [session] = useState(() => newPostSession(draft?.id))
    const { status, publish: mutation } = usePostDraft(data, session, Boolean(draft))

    const update = (change: Partial<PostFormData>) => {
        setData((prev) => ({ ...prev, ...change }))
        setErrors({})
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const next = validatePost(data)
        setErrors(next)
        if (Object.keys(next).length > 0) return
        mutation.mutate(data, { onSuccess: onCreated })
    }

    const errorText = (key?: "required" | "empty") => (key ? t(`createPost.errors.${key}`) : undefined)

    return (
        <form className={"flex flex-col gap-4 md:gap-5"} onSubmit={handleSubmit} noValidate>
            <LocationFields
                country={data.country}
                city={data.city}
                onChange={(location) => update(location)}
                countryError={errorText(errors.country)}
                cityError={errorText(errors.city)}
            />

            <Textarea
                label={t("createPost.content")}
                placeholder={t("createPost.contentPlaceholder")}
                value={data.content}
                onChange={(e) => update({ content: e.target.value })}
                maxLength={POST_MAX_LENGTH}
                rows={6}
                error={errorText(errors.content)}
            />

            <ImagePicker
                label={t("createPost.photos")}
                max={POST_MAX_IMAGES}
                value={data.images}
                onChange={(images) => update({ images })}
            />

            <SaveStatus
                status={status}
                labels={{ saving: t("createPost.saving"), saved: t("createPost.saved"), error: t("createPost.saveFailed") }}
            />
            <p className={"-mt-2 text-body-sm text-ink-muted"}>{t("createPost.draftHint")}</p>

            {mutation.isError && (
                mutation.error instanceof PhotosFailedError
                    ? <Alert title={t("createPost.photosFailedTitle")} text={t("createPost.photosFailedText")} />
                    : <Alert title={t("createPost.failedTitle")} text={t("createPost.failedText")} />
            )}

            {/* On mobile the button sticks to the screen bottom so it stays visible without scrolling */}
            <div className={"sticky bottom-0 -mx-5 bg-surface px-5 pt-2 pb-4 md:static md:mx-0 md:px-0 md:pb-0"}>
                <Button type={"submit"} fit={"full"} size={"lg"} loading={mutation.isPending}>
                    {t("createPost.submit")}
                </Button>
            </div>
        </form>
    )
}
