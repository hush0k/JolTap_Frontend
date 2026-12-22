import type { RequestHandler } from "msw"
import { userHandlers } from "@/entities/user/mocks"
import { achievementHandlers } from "@/entities/achievement/mocks"
import { locationHandlers } from "@/entities/location/mocks"
import { postHandlers } from "@/entities/post/mocks"
import { tripHandlers } from "@/entities/companion-trip/mocks"
import { joinTripHandlers } from "@/features/join-trip/mocks"
import { createTripHandlers } from "@/features/create-trip/mocks"
import { notificationHandlers } from "@/entities/notification/mocks"
import { routeHandlers, routeRatingHandlers, userRoutesHandlers } from "@/entities/route/mocks"
import { commentsHandlers } from "@/features/comments/mocks"
import { createPostHandlers } from "@/features/create-post/mocks"
import { createRouteHandlers } from "@/features/create-route/mocks"
import { draftsHandlers } from "@/features/drafts/mocks"
import { managePostHandlers } from "@/features/manage-post/mocks"
import { manageRouteHandlers } from "@/features/manage-route/mocks"
import { likePostHandlers } from "@/features/like-post/mocks"
import { savePostHandlers } from "@/features/save-post/mocks"
import { homeSidebarRightHandlers } from "@/widgets/home-sidebar-right/mocks"
import { accountSettingsHandlers } from "@/features/account-settings/mocks"
import { devHandlers } from "./devHandlers"

// Single registry of MSW handlers. Extension point: when a slice gets mocks,
// export its handlers from the slice public API and spread them here.
export const handlers: RequestHandler[] = [
  // First match wins: dev data from mockData.js overrides slice fixtures in the browser
  ...devHandlers,
  ...locationHandlers,
  // Before postHandlers: /post/drafts would otherwise match /post/:id
  ...draftsHandlers,
  // Before userHandlers: both serve /routes/user/:id, this one with real content
  ...userRoutesHandlers,
  ...userHandlers,
  ...achievementHandlers,
  ...postHandlers,
  ...tripHandlers,
  ...notificationHandlers,
  ...joinTripHandlers,
  ...createTripHandlers,
  ...routeHandlers,
  ...routeRatingHandlers,
  ...createPostHandlers,
  ...createRouteHandlers,
  ...likePostHandlers,
  ...managePostHandlers,
  ...manageRouteHandlers,
  ...commentsHandlers,
  ...savePostHandlers,
  ...homeSidebarRightHandlers,
  ...accountSettingsHandlers,
]
