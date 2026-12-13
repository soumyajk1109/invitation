/** Floor height along the walk. The courtyard is flat; a short flight rises into the doorway. */
export function templeGround(z: number) {
  if (z >= 6.4) return 0;
  if (z <= 4.7) return 0.46;
  return ((6.4 - z) / (6.4 - 4.7)) * 0.46;
}
