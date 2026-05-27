export const Platform = {
  facebook: "facebook",
  tiktok: "tiktok"
} as const;

export type Platform = typeof Platform[keyof typeof Platform];

export type MinMax = {
  min: string;
  max: string;
}

export interface HookType { id: string; name: string; description: string; }
