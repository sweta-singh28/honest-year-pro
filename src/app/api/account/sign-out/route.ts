import { signOut } from "@/server/accounts";
import { ALLOWANCES, createAction } from "@/server/route";

export const POST = createAction(signOut, { allowance: ALLOWANCES.storage });
