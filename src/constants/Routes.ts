export const ROUTES = {
  HOME: "Home",
  REELS: "Reels",
  SETTINGS: "Settings",
  PROFILE: "Profile",
} as const;

export type RouteName = (typeof ROUTES)[keyof typeof ROUTES];

export type RootTabParamList = {
  [ROUTES.HOME]: undefined;
  [ROUTES.REELS]: undefined;
  [ROUTES.SETTINGS]: undefined;
  [ROUTES.PROFILE]: undefined;
};
