import { useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postKeys } from "@/entities/post";
import { createPost, newPostSubmission } from "./createPost";
import type { PostFormData } from "../model/types";

export function useCreatePost() {
    const queryClient = useQueryClient()
    // Survives retries of the same form so the post is not created twice
    const submission = useRef(newPostSubmission())
    return useMutation({
        mutationFn: (data: PostFormData) => createPost(data, submission.current),
        // The new post must show up in the feed
        onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.all }),
    })
}
