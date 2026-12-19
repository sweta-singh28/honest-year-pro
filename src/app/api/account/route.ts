import { deleteAccount, openAccount } from "@/server/accounts";
import { ALLOWANCES, createAction } from "@/server/route";

export const GET = createAction(openAccount, { allowance: ALLOWANCES.storage });
export const DELETE = createAction(deleteAccount, { allowance: ALLOWANCES.signIn });
