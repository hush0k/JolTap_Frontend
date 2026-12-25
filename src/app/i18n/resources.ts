import type { Language, Locales } from '@/shared/config'
import { supportedLanguages, commonLocales } from '@/shared/config'
import { loginLocales } from '@/pages/login/locales'
import { authLocales } from '@/features/auth/locales'
import { registerPageLocales } from '@/pages/register/locales'
import { registerLocales } from '@/features/register/locales'
import { createPostLocales } from '@/features/create-post/locales'
import { createRouteLocales } from '@/features/create-route/locales'
import { draftsLocales } from '@/features/drafts/locales'
import { likePostLocales } from '@/features/like-post/locales'
import { savePostLocales } from '@/features/save-post/locales'
import { searchLocales } from '@/features/search/locales'
import { shareContentLocales } from '@/features/share-content/locales'
import { managePostLocales } from '@/features/manage-post/locales'
import { manageRouteLocales } from '@/features/manage-route/locales'
import { composePostLocales } from '@/features/compose-post/locales'
import { commentsLocales } from '@/features/comments/locales'
import { locationLocales } from '@/entities/location/locales'
import { mediaLocales } from '@/entities/media/locales'
import { rankLocales } from '@/entities/rank/locales'
import { userLocales } from '@/entities/user/locales'
import { postLocales } from '@/entities/post/locales'
import { companionTripLocales } from '@/entities/companion-trip/locales'
import { joinTripLocales } from '@/features/join-trip/locales'
import { manageTripRequestsLocales } from '@/features/manage-trip-requests/locales'
import { notificationsListLocales } from '@/features/notifications-list/locales'
import { createTripLocales } from '@/features/create-trip/locales'
import { notificationLocales } from '@/entities/notification/locales'
import { routeLocales } from '@/entities/route/locales'
import { homePageLocales } from '@/pages/home/locales'
import { routesPageLocales } from '@/pages/routes/locales'
import { friendsPageLocales } from '@/pages/friends/locales'
import { ratingPageLocales } from '@/pages/rating/locales'
import { createPageLocales } from '@/pages/create/locales'
import { searchPageLocales } from '@/pages/search/locales'
import { profilePageLocales } from '@/pages/profile/locales'
import { companionsBoardLocales } from '@/widgets/companions-board/locales'
import { notificationsBoardLocales } from '@/widgets/notifications-board/locales'
import { ranksCarouselLocales } from '@/widgets/ranks-carousel/locales'
import { headerLocales } from '@/widgets/header/locales'
import { mobileTopBarLocales } from '@/widgets/mobile-top-bar/locales'
import { feedLocales } from '@/widgets/feed/locales'
import { uploadStatusLocales } from '@/widgets/upload-status/locales'
import { profileHeaderLocales } from '@/widgets/profile-header/locales'
import { profileAchievementsLocales } from '@/widgets/profile-achievements/locales'
import { profilePublicationsLocales } from '@/widgets/profile-publications/locales'
import { searchExploreLocales } from '@/widgets/search-explore/locales'
import { inDevelopmentLocales } from '@/widgets/in-development/locales'
import { profileSidebarLocales } from '@/widgets/profile-sidebar/locales'
import { homeSidebarLeftLocales } from '@/widgets/home-sidebar-left/locales'
import { homeSidebarRightLocales } from '@/widgets/home-sidebar-right/locales'
import { bottomTabBarLocales } from '@/widgets/bottom-tab-bar/locales'
import { accountSettingsLocales } from '@/features/account-settings/locales'
import { appearanceSettingsLocales } from '@/features/appearance-settings/locales'
import { settingsBoardLocales } from '@/widgets/settings-board/locales'
import { offlineRoutesLocales } from '@/widgets/offline-routes/locales'
import { datePickerLocales } from '@/shared/ui/DatePicker/locales'

// Реестр неймспейсов: каждый слайс держит переводы у себя в locales/,
// здесь их только подключаем. Ключ = имя неймспейса для useTranslation().
export const namespaces = {
  login: loginLocales,
  auth: authLocales,
  registerPage: registerPageLocales,
  register: registerLocales,
  location: locationLocales,
  media: mediaLocales,
  rank: rankLocales,
  user: userLocales,
  post: postLocales,
  companionTrip: companionTripLocales,
  joinTrip: joinTripLocales,
  createTrip: createTripLocales,
  notificationsList: notificationsListLocales,
  manageTripRequests: manageTripRequestsLocales,
  notification: notificationLocales,
  route: routeLocales,
  createPost: createPostLocales,
  createRoute: createRouteLocales,
  drafts: draftsLocales,
  likePost: likePostLocales,
  savePost: savePostLocales,
  composePost: composePostLocales,
  managePost: managePostLocales,
  shareContent: shareContentLocales,
  manageRoute: manageRouteLocales,
  comments: commentsLocales,
  search: searchLocales,
  datePicker: datePickerLocales,
  homePage: homePageLocales,
  routesPage: routesPageLocales,
  friendsPage: friendsPageLocales,
  ratingPage: ratingPageLocales,
  createPage: createPageLocales,
  searchPage: searchPageLocales,
  profilePage: profilePageLocales,
  companionsBoard: companionsBoardLocales,
  notificationsBoard: notificationsBoardLocales,
  ranksCarousel: ranksCarouselLocales,
  header: headerLocales,
  mobileTopBar: mobileTopBarLocales,
  feed: feedLocales,
  uploadStatus: uploadStatusLocales,
  homeSidebarLeft: homeSidebarLeftLocales,
  profileHeader: profileHeaderLocales,
  profileSidebar: profileSidebarLocales,
  inDevelopment: inDevelopmentLocales,
  offlineRoutes: offlineRoutesLocales,
  profileAchievements: profileAchievementsLocales,
  profilePublications: profilePublicationsLocales,
  searchExplore: searchExploreLocales,
  homeSidebarRight: homeSidebarRightLocales,
  bottomTabBar: bottomTabBarLocales,
  accountSettings: accountSettingsLocales,
  appearanceSettings: appearanceSettingsLocales,
  settingsBoard: settingsBoardLocales,
  common: commonLocales,
}

type Namespaces = typeof namespaces
type Resources = { [Ns in keyof Namespaces]: Namespaces[Ns][Language] }

function buildResources() {
  const entries = supportedLanguages.map((lng) => {
    const bundle = Object.fromEntries(
      Object.entries(namespaces).map(([ns, locales]) => [ns, (locales as Locales<unknown>)[lng]]),
    )
    return [lng, bundle]
  })
  return Object.fromEntries(entries) as Record<Language, Resources>
}

export const resources = buildResources()
export type { Resources }
