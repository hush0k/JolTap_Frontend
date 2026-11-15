import { type InputHTMLAttributes, type ReactNode, useId, useState } from "react";
import { Link } from "react-router";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { FieldError, FieldLabel } from "@/shared/ui/Field";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
    label?: string,
    badge?: ReactNode,
    error?: string,
    forgottenPasswordText?: string,
    forgottenPasswordLink?: string,
}

export function PasswordInput({ label, badge, error, id, forgottenPasswordLink, forgottenPasswordText, ...props }: InputProps) {
    const [show, setShow] = useState(false);
    const autoId = useId()
    const inputId = id ?? autoId
    const errorId = `${inputId}-error`

    return (
        <div className={"flex flex-col gap-1 w-full"}>
            <FieldLabel
                htmlFor={inputId}
                label={label}
                badge={badge}
                aside={forgottenPasswordLink && (
                    <Link
                        to={forgottenPasswordLink}
                        className={"text-primary font-bold"}
                    >
                        {forgottenPasswordText}
                    </Link>
                )}
            />
            <div className={"relative"}>
                <input
                    {...props}
                    id={inputId}
                    aria-invalid={error ? true : props["aria-invalid"]}
                    aria-describedby={error ? errorId : props["aria-describedby"]}
                    type={show ? "text" : "password"}
                    className={"w-full input outline-none focus:border-primary pr-12"}
                />
                <button
                    type={"button"}
                    onClick={() => {setShow(s => !s)}}
                    aria-pressed={show}
                    aria-label={label}
                    className={"absolute text-ink-muted right-4 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"}
                >
                    {show ? <IoEyeOffOutline size={22}/> : <IoEyeOutline size={22}/>}
                </button>
            </div>
            <FieldError id={errorId} message={error} />
        </div>
    )
}
