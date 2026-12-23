export const WATTS = [500, 600, 900];
export const MAX_SECONDS = 60 * 60;

/** 加熱量（W × 秒）が同じになる時間を、秒単位の四捨五入で返す */
export function convertSeconds(seconds, fromWatt, toWatt) {
  return Math.round((seconds * fromWatt) / toWatt);
}

export function clampSeconds(seconds) {
  return Math.min(MAX_SECONDS, Math.max(0, seconds));
}

/** 秒を10秒きざみで増減する。端数があるときは、まず次の10秒の区切りに合わせる */
export function stepTenSeconds(seconds, direction) {
  const next =
    direction > 0
      ? (Math.floor(seconds / 10) + 1) * 10
      : (Math.ceil(seconds / 10) - 1) * 10;
  return clampSeconds(next);
}

export function splitTime(seconds) {
  return { minutes: Math.floor(seconds / 60), seconds: seconds % 60 };
}
