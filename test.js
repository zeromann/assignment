const PriorityQueue = require("./module");
const pool = require("./db");

async function runTests() {
    try {
        console.log("=================================");
        console.log("Persistent Priority Queue Tests");
        console.log("=================================\n");

        await pool.initializeDatabase();

        // Clean database before testing
        await pool.query("DELETE FROM queue_items");

        const queue = await new PriorityQueue().init();

        // INSERT

        console.log("1. INSERT");

        await queue.insert(
            "task-1",
            5,
            "Normal task"
        );

        await queue.insert(
            "task-2",
            1,
            "Critical task"
        );

        await queue.insert(
            "task-3",
            10,
            "Low priority task"
        );

        await queue.insert(
            "task-4",
            3,
            "Important task"
        );

        console.log("Inserted 4 tasks.");
        console.log(queue.heap);

        // PEEK

        console.log("\n2. PEEK");

        console.log(queue.peek());

        // EXTRACT MIN

        console.log("\n3. EXTRACT_MIN");

        const min = await queue.extract_min();

        console.log("Removed:", min);

        // UPDATE

        console.log("\n4. UPDATE");

        const updated = await queue.update(
            "task-3",
            2,
            "Updated low priority task"
        );

        console.log("Updated:", updated);

        console.log("New minimum:", queue.peek());

        // EXTRACT MAX

        console.log("\n5. EXTRACT_MAX");

        const max = await queue.extract_max();

        console.log("Removed:", max);

        // DELETE

        console.log("\n6. DELETE");

        const deleted = await queue.delete("task-4");

        console.log("Deleted:", deleted);

        // IS EMPTY

        console.log("\n7. IS_EMPTY");

        console.log("Is queue empty?", queue.is_empty());

        // PERSISTENCE TEST

        console.log("\n8. PERSISTENCE TEST");

        console.log("Current queue in memory:");
        console.log(queue.heap);

        // Create a completely new queue object
        const newQueue = await new PriorityQueue().init();

        console.log("\nLoaded from PostgreSQL:");
        console.log(newQueue.heap);

        console.log("\nPeek after reloading:");
        console.log(newQueue.peek());

        console.log("\n=================================");
        console.log("All tests completed successfully!");
        console.log("=================================");

    } catch (error) {
        console.error("\nTEST FAILED:");
        console.error(error);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

runTests();