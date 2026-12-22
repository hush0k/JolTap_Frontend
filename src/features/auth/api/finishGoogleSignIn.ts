import { readGoogleResult } from "../lib/googleOAuth"
import { googleLogin } from "./googleLogin"

// Trades what Google brought back to the callback page for our tokens; resolves with the page to open next
export async function finishGoogleSignIn(hash: string): Promise<string> {
    const { idToken, returnTo } = readGoogleResult(hash)
    await googleLogin(idToken)
    return returnTo
}
