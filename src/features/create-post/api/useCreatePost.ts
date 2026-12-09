import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postKeys } from "@/entities/post";
import { createPost } from "./createPost";

export function useCreatePost() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: createPost,
        // The new post must show up in the feed
        onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.all }),
    })
}
