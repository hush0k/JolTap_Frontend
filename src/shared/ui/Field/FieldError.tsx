import { FieldHint } from "./FieldHint";

type FieldErrorProps = {
    id?: string
    message?: string
}

// Ошибка под полем без резерва высоты (для не-полей, например загрузчика фото)
export function FieldError({ id, message }: FieldErrorProps) {
    return <FieldHint id={id} message={message} variant={"error"} reserve={false} />
}
