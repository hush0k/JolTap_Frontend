import { IoAlertCircleOutline } from "react-icons/io5";

type AlertProps = {
    title: string
    text?: string
    className?: string
    'aria-hidden'?: boolean
}

export function Alert({ title, text, className = "", 'aria-hidden': ariaHidden }: AlertProps) {
    return (
        <div role="alert" aria-hidden={ariaHidden} className={`alert-error items-start px-5 py-4 ${className}`}>
            <IoAlertCircleOutline size={22} className="mt-px shrink-0" />
            <div className="flex flex-col gap-0.5">
                <p className="alert-error-title">{title}</p>
                {text && <p className="alert-error-text">{text}</p>}
            </div>
        </div>
    )
}
