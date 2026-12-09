import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { ImagePicker } from "@/entities/media";
import { LocationFields } from "@/entities/location";
import { Alert } from "@/shared/ui/Alert";
import { Button } from "@/shared/ui/Button";
import { Textarea } from "@/shared/ui/Textarea";
import { PhotosFailedError } from "../api/createPost";
import { useCreatePost } from "../api/useCreatePost";
import { emptyPostForm, POST_MAX_IMAGES, POST_MAX_LENGTH, type PostFormData } from "../model/types";
import { type PostFormErrors, validatePost } from "../model/validation";

type PostFormProps = {
    onCreated: () => void
}

export function PostForm({ onCreated }: PostFormProps) {
    const { t } = useTranslation("createPost")
    const [data, setData] = useState<PostFormData>(emptyPostForm)
    const [errors, setErrors] = useState<PostFormErrors>({})
    const mutation = useCreatePost()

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
