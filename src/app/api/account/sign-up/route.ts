import { credentialsSchema } from "@/lib/account";
import { signUp } from "@/server/accounts";
import { ALLOWANCES, createRoute } from "@/server/route";

export const POST = createRoute(credentialsSchema, signUp, { allowance: ALLOWANCES.signIn });
