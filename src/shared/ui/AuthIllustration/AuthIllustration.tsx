type AuthIllustrationProps = {
    className?: string
}

// Обе картинки в DOM, видимость переключается вариантом dark:
// так тема меняется без JS и без мигания.
export function AuthIllustration({ className = "" }: AuthIllustrationProps) {
    const img = "h-full w-full rounded-lg object-cover"

    return (
        <div className={`overflow-hidden rounded-lg ${className}`}>
            <img className={`${img} dark:hidden`} src="/loginPage/light.jpg" alt="" />
            <img className={`${img} hidden dark:block`} src="/loginPage/dark.jpg" alt="" />
        </div>
    )
}
