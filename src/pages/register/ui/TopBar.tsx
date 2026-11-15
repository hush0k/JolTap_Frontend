import { useTranslation } from "react-i18next";
import { IoChevronBack } from "react-icons/io5";
import { LoginPrompt } from "./LoginPrompt";

type TopBarProps = {
    showBack: boolean
    onBack: () => void
}

// Верхняя панель на компьютере: логотип слева, справа «Назад» или ссылка на вход (на первом шаге)
export function TopBar({ showBack, onBack }: TopBarProps) {
    const { t } = useTranslation("registerPage")

    return (
        <div className={"flex items-center justify-between gap-4"}>
            <p className={"text-title font-semibold"}>JolTap</p>
            <div className={"hidden lg:block"}>
                {showBack ? (
                    <button
                        type={"button"}
                        onClick={onBack}
                        className={"flex items-center gap-1 rounded-full px-3 py-2 font-semibold transition hover:bg-surface-soft active:scale-95"}
                    >
                        <IoChevronBack size={18} />
                        {t("back")}
                    </button>
                ) : (
                    <LoginPrompt className={"text-body-sm"} />
                )}
            </div>
        </div>
    )
}
