export type Food = "Vegetarian" | "Non-vegetarian";
export type Alcohol = "Yes" | "No";

const BETWEEN = " | ";

/** What goes into the sheet's Comment column: "Food: Vegetarian | Alcohol: No", then any note that was there `before`. */
export const writePreferences = (food: Food, alcohol: Alcohol, before = "") =>
  [`Food: ${food}`, `Alcohol: ${alcohol}`, readPreferences(before).note].filter(Boolean).join(BETWEEN);

/** The Comment column again: the choices one by one, and what else is written there. */
export function readPreferences(comment: string): { choices: [string, string][]; note: string } {
  const choices: [string, string][] = [];
  const rest: string[] = [];
  for (const part of comment.split(BETWEEN)) {
    const choice = /^(Food|Alcohol): (.+)$/.exec(part.trim());
    if (choice) choices.push([choice[1], choice[2]]);
    else if (part.trim()) rest.push(part.trim());
  }
  return { choices, note: rest.join(BETWEEN) };
}
