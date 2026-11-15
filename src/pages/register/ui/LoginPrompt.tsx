import { useTranslation } from "react-i18next";
import { Link } from "react-router";

export function LoginPrompt({ className = "" }: { className?: string }) {
    const { t } = useTranslation("registerPage")

    return (
        <p className={className}>
            {t("haveAccount")}{" "}
            <Link to="/login" className={"font-semibold text-primary"}>
                {t("login")}
            </Link>
        </p>
    )
}
