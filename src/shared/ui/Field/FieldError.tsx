import { IoAlertCircleOutline } from "react-icons/io5";

type FieldErrorProps = {
    id?: string
    message?: string
}

// Ошибка под полем: всегда иконка + слово, не только цвет
export function FieldError({ id, message }: FieldErrorProps) {
    if (!message) return null

    return (
        <p id={id} role="alert" className={"flex items-center gap-1.5 text-body-sm text-danger"}>
            <IoAlertCircleOutline size={16} className={"shrink-0"} />
            {message}
        </p>
    )
}
