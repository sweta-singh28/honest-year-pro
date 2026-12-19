import { ALLOWANCES, createAction, createRoute } from "@/server/route";
import { saveYearSchema } from "@/server/saved-state";
import { deleteYear, saveYear } from "@/server/saved-years";

export const PUT = createRoute(saveYearSchema, saveYear, {
  allowance: ALLOWANCES.storage,
  // The database keeps at most 2 MB in one value.
  maxBodyBytes: 1_900_000,
  tooLargeMessage: "This year is too large to save. Remove some entries and try again.",
});
export const DELETE = createAction(deleteYear, { allowance: ALLOWANCES.storage });
