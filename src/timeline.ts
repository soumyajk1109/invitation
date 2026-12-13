import { clamp, type StoryBeat } from "./wedding.config";
export { clamp };

export function beatWeight(kind: StoryBeat["kind"]) {
  if (kind === "meet") return 1.45;
  if (kind === "invite") return 1.25;
  if (kind === "walk") return 2.8;
  if (kind === "finale") return 1.55;
  return 1;
}

export function locate(progress: number, weights: number[]) {
  const total = weights.reduce((sum, weight) => sum + weight, 0) || 1;
  const target = clamp(progress) * total;
  let cursor = 0;
  for (let index = 0; index < weights.length; index += 1) {
    const span = weights[index];
    const next = cursor + span;
    if (target <= next || index === weights.length - 1) {
      return {
        index,
        local: span === 0 ? 0 : clamp((target - cursor) / span),
        travelled: cursor + (span === 0 ? 0 : clamp((target - cursor) / span) * span),
        total,
      };
    }
    cursor = next;
  }
  return { index: 0, local: 0, travelled: 0, total };
}

export function walkAmount(progress: number, weights: number[]) {
  const place = locate(progress, weights);
  if (place.index < 3) return 0;
  if (place.index > 3) return 1;
  return place.local;
}
