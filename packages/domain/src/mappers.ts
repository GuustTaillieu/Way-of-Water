import { Struct } from "effect";
import type { Video } from "./schemas";

/**
 * Maps an internal `Video` to a public/member-safe summary.
 * Explicitly omits `streamAssetId`.
 */
export const toPublicVideo = (video: Video): Omit<Video, "streamAssetId"> =>
  Struct.omit(video, ["streamAssetId"]);

/**
 * Maps an internal `Video` to a public/member-safe catalog item.
 */
export const toListVideoResponse = (video: Video, canAccess: boolean) => ({
  ...toPublicVideo(video),
  canAccess,
});
