import { Camera, MapPin, Route } from "lucide-react";
import type { ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { displayNameOf, useCurrentUser } from "@/entities/user";
import { Avatar } from "@/shared/ui/Avatar";

const NEW_POST = "/create?type=post";
const NEW_ROUTE = "/create?type=route";

const actions: readonly {
  id: "route" | "photo" | "place";
  Icon: ComponentType<{ className?: string }>;
}[] = [
  { id: "route", Icon: Route },
  { id: "photo", Icon: Camera },
  { id: "place", Icon: MapPin },
];

// Desktop-only shortcut: the route button opens the route form, everything else the post form
export function ComposePost() {
  const { t } = useTranslation("composePost");
  const { data: user } = useCurrentUser();

  return (
    <section className="hidden flex-col gap-3 rounded-md border border-hairline bg-surface p-4 lg:flex">
      <div className="flex items-center gap-3">
        {user && (
          <Avatar
            src={user.avatarUrl ?? undefined}
            alt={displayNameOf(user)}
            size={40}
          />
        )}
        <Link
          to={NEW_POST}
          className="flex h-12 flex-1 items-center rounded-field border border-hairline bg-surface-soft px-4 text-body text-ink-muted transition hover:border-border-strong motion-reduce:transition-none"
        >
          {t("composePost.placeholder")}
        </Link>
      </div>
      <div className="flex gap-2">
        {actions.map(({ id, Icon }) => (
          <Link
            key={id}
            to={id === "route" ? NEW_ROUTE : NEW_POST}
            className="inline-flex h-11 items-center gap-2 rounded-field px-4 text-button text-ink transition hover:bg-surface-soft motion-reduce:transition-none"
          >
            <Icon className="size-5 text-primary" />
            {t(`composePost.${id}`)}
          </Link>
        ))}
      </div>
    </section>
  );
}
