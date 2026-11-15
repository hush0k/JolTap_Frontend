import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import { Input, type InputProps } from "./Input";

type PasswordInputProps = Omit<InputProps, "type" | "endAdornment" | "labelAside" | "clearable" | "onClear" | "dropdown"> & {
    forgottenPasswordText?: string
    forgottenPasswordLink?: string
}

export function PasswordInput({ forgottenPasswordLink, forgottenPasswordText, ...props }: PasswordInputProps) {
    const { t } = useTranslation("common")
    const [show, setShow] = useState(false)
    const Icon = show ? EyeOff : Eye

    const aside: ReactNode = forgottenPasswordLink && (
        <Link to={forgottenPasswordLink} className={"text-primary font-bold"}>
            {forgottenPasswordText}
        </Link>
    )

    return (
        <Input
            {...props}
            type={show ? "text" : "password"}
            labelAside={aside}
            endAdornment={
                <button
                    type={"button"}
                    onClick={() => setShow((s) => !s)}
                    disabled={props.disabled}
                    aria-pressed={show}
                    aria-label={show ? t("field.hidePassword") : t("field.showPassword")}
                    className={"flex size-11 cursor-pointer items-center justify-center text-ink-muted hover:text-ink disabled:cursor-not-allowed"}
                >
                    <Icon size={20} aria-hidden />
                </button>
            }
        />
    )
}
