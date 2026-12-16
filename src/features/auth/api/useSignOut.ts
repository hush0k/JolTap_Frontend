import { useNavigate } from "react-router"
import { useQueryClient } from "@tanstack/react-query"
import { logout } from "./logout"

// Signs the user out: the tokens are dropped at once, the server call finishes in the background
export function useSignOut() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    return () => {
        void logout()
        void navigate("/login", { replace: true })
        // The next visitor must not see the data of this user
        queryClient.clear()
    }
}
