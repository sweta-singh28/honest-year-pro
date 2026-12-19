import { ALLOWANCES, createAction } from "@/server/route";
import { shareStory, stopSharing } from "@/server/saved-years";

export const POST = createAction(shareStory, { allowance: ALLOWANCES.storage });
export const DELETE = createAction(stopSharing, { allowance: ALLOWANCES.storage });
