import { credentialsSchema } from "@/lib/account";
import { signIn } from "@/server/accounts";
import { ALLOWANCES, createRoute } from "@/server/route";

export const POST = createRoute(credentialsSchema, signIn, { allowance: ALLOWANCES.signIn });
