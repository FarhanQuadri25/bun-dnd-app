import { db } from "@/drizzle/db";
import { todosTable } from "@/drizzle/db/schema";
import { Hono } from "hono";
import { handle } from "hono/vercel";
import { desc, eq } from "drizzle-orm";

// export const runtime = 'edge';

const app = new Hono().basePath("/api");

// 🧠 Test route
app.get("/hello", (c) => {
    return c.json({ message: "Hello Next.js!" });
});

// ✅ GET all todos
app.get("/todos", async (c) => {
    try {
        const todos = await db
            .select()
            .from(todosTable)
            .orderBy(desc(todosTable.id));

        return c.json({ success: true, data: todos }, 200);
    } catch (err) {
        console.error("GET /todos error:", err);
        return c.json({ success: false, message: "Failed to fetch todos" }, 500);
    }
});

// ✅ POST create new todo
app.post("/create-todos", async (c) => {
    try {
        const { title, description, isCompleted } = await c.req.json();

        if (!title) {
            return c.json({ success: false, message: "Title is required" }, 400);
        }

        const [todo] = await db
            .insert(todosTable)
            .values({
                title,
                description,
                isCompleted: isCompleted ?? false,
            })
            .returning();

        return c.json({ success: true, data: todo, message: "Todo created ✅" }, 201);
    } catch (err) {
        console.error("POST /todos error:", err);
        return c.json({ success: false, message: "Failed to create todo" }, 500);
    }
});

// ✅ PUT update todo by ID
app.put("/edit-todos/:id", async (c) => {
    try {
        const id = Number(c.req.param("id"));
        const { title, description, isCompleted } = await c.req.json();

        const [updated] = await db
            .update(todosTable)
            .set({ title, description, isCompleted })
            .where(eq(todosTable.id, id))
            .returning();

        if (!updated) {
            return c.json({ success: false, message: "Todo not found" }, 404);
        }

        return c.json({ success: true, data: updated, message: "Todo updated ✅" }, 200);
    } catch (err) {
        console.error("PUT /todos error:", err);
        return c.json({ success: false, message: "Failed to update todo" }, 500);
    }
});

// ✅ DELETE todo by ID
app.delete("/delete-todos/:id", async (c) => {
    try {
        const id = Number(c.req.param("id"));

        const [deleted] = await db
            .delete(todosTable)
            .where(eq(todosTable.id, id))
            .returning();

        if (!deleted) {
            return c.json({ success: false, message: "Todo not found" }, 404);
        }

        return c.json({ success: true, message: "Todo deleted 🗑️" }, 200);
    } catch (err) {
        console.error("DELETE /todos error:", err);
        return c.json({ success: false, message: "Failed to delete todo" }, 500);
    }
});

export const GET = handle(app);
export const POST = handle(app);
export const PUT = handle(app);
export const PATCH = handle(app);
export const DELETE = handle(app);
