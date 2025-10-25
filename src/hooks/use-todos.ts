import { api } from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// ========================
// 🧩 Types
// ========================
export interface Todo {
    id: number;
    title: string;
    description?: string | null;
    isCompleted: boolean;
    createdAt: string;
    updatedAt: string;
}

// ========================
// 📥 Fetch all todos
// ========================
export const useGetTodos = () => {
    return useQuery<Todo[]>({
        queryKey: ["todos"],
        queryFn: async () => {
            const response = await api.get("todos").json<{ success: boolean; data: Todo[] }>();
            return response.data;
        },
    });
};

// ========================
// ➕ Create todo (Optimistic Update)
// ========================
export const useCreateTodo = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newTodo: { title: string; description?: string }) => {
            const response = await api.post("create-todos", { json: newTodo }).json<{ data: Todo }>();
            return response.data;
        },
        onMutate: async (newTodo) => {
            await queryClient.cancelQueries({ queryKey: ["todos"] });

            const prevTodos = queryClient.getQueryData<Todo[]>(["todos"]) || [];

            const optimisticTodo: Todo = {
                id: Date.now(),
                title: newTodo.title,
                description: newTodo.description ?? "",
                isCompleted: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };

            queryClient.setQueryData(["todos"], [...prevTodos, optimisticTodo]);
            return { prevTodos };
        },
        onError: (_err, _newTodo, context) => {
            if (context?.prevTodos) queryClient.setQueryData(["todos"], context.prevTodos);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["todos"] });
        },
    });
};

// ========================
// ✏️ Edit todo (Optimistic Update)
// ========================
export const useEditTodo = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (updatedTodo: { id: number; title?: string; description?: string; isCompleted?: boolean }) => {
            const response = await api.put(`edit-todos/${updatedTodo.id}`, { json: updatedTodo }).json<{ data: Todo }>();
            return response.data;
        },
        onMutate: async (updatedTodo) => {
            await queryClient.cancelQueries({ queryKey: ["todos"] });

            const prevTodos = queryClient.getQueryData<Todo[]>(["todos"]) || [];

            queryClient.setQueryData(
                ["todos"],
                prevTodos.map((t) =>
                    t.id === updatedTodo.id ? { ...t, ...updatedTodo, updatedAt: new Date().toISOString() } : t
                )
            );

            return { prevTodos };
        },
        onError: (_err, _updatedTodo, context) => {
            if (context?.prevTodos) queryClient.setQueryData(["todos"], context.prevTodos);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["todos"] });
        },
    });
};

// ========================
// 🗑️ Delete todo (Optimistic Update)
// ========================
export const useDeleteTodo = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`delete-todos/${id}`).json();
            return id;
        },
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ["todos"] });

            const prevTodos = queryClient.getQueryData<Todo[]>(["todos"]) || [];
            queryClient.setQueryData(["todos"], prevTodos.filter((t) => t.id !== id));

            return { prevTodos };
        },
        onError: (_err, _id, context) => {
            if (context?.prevTodos) queryClient.setQueryData(["todos"], context.prevTodos);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["todos"] });
        },
    });
};
