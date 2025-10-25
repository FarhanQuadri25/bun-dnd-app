import { db } from "./db";
import { todosTable } from "./db/schema";

async function seedDatabase() {
    // Delete existing todos
    await db.delete(todosTable);
    console.log("✅ All todos deleted");

    // Sample todos
    const todos = [
        { title: "Learn Next.js 16", description: "Explore new features", isCompleted: false },
        { title: "Setup PostgreSQL", description: "Install and configure locally", isCompleted: true },
        { title: "Practice Drizzle ORM", description: "Write schemas and queries", isCompleted: false },
        { title: "Build Todo App", description: "Full CRUD with Hono", isCompleted: false },
    ];

    // Insert sample data
    await db.insert(todosTable).values(todos);
    console.log("🌱 Database seeded successfully!");
}

// Run the seeder
seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error("❌ Seeding failed:", err);
        process.exit(1);
    });
