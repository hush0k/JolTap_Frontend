import type { RequestHandler } from "msw"
import { userHandlers } from "@/entities/user/mocks"
import { postHandlers } from "@/entities/post/mocks"
import { routeHandlers } from "@/entities/route/mocks"
import { likePostHandlers } from "@/features/like-post/mocks"
import { savePostHandlers } from "@/features/save-post/mocks"
import { homeSidebarRightHandlers } from "@/widgets/home-sidebar-right/mocks"

// Single registry of MSW handlers. Extension point: when a slice gets mocks,
// export its handlers from the slice public API and spread them here.
export const handlers: RequestHandler[] = [
  ...userHandlers,
  ...postHandlers,
  ...routeHandlers,
  ...likePostHandlers,
  ...savePostHandlers,
  ...homeSidebarRightHandlers,
]
