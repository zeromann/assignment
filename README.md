# Persistent Priority Queue

A Node.js priority queue implemented with a binary min-heap and persisted in PostgreSQL.

## Features

- Maintains the lowest-priority item at the top of the queue.
- Uses `id` as the tie-breaker when two items have the same priority.
- Persists queue items in PostgreSQL.
- Automatically creates the `queue_items` table when the queue is initialized.
- Supports inserting, peeking, updating, deleting, and extracting minimum or maximum items.

## Requirements

- Node.js
- PostgreSQL running locally or on a reachable host
- A PostgreSQL database, defaulting to `priority_queue_db`

The database itself must exist before running the application. The project creates the `queue_items` table automatically.

## Installation


npm install


## Database Configuration

The connection uses these environment variables:

| Variable | Default |
| --- | --- |
| `PGHOST` | `localhost` |
| `PGPORT` | `5432` |
| `PGUSER` | `postgres` |
| `PGPASSWORD` | `abhinav78` |
| `PGDATABASE` | `priority_queue_db` |

PowerShell example:

```powershell
$env:PGHOST = "localhost"
$env:PGPORT = "5432"
$env:PGUSER = "postgres"
$env:PGPASSWORD = "your-password"
$env:PGDATABASE = "priority_queue_db"
```

For real deployments, set `PGPASSWORD` through your environment instead of relying on the development fallback in `db.js`.

## Running Tests


npm test


The test script exercises insertion, peeking, minimum extraction, updating, maximum extraction, deletion, empty-state checking, and persistence by loading a second queue instance from PostgreSQL.

## Usage

```javascript
const PriorityQueue = require("./module");

async function main() {
	const queue = await new PriorityQueue().init();

	await queue.insert("task-1", 5, "Normal task");
	await queue.insert("task-2", 1, "Critical task");

	console.log(queue.peek());
	// { id: "task-2", priority: 1, value: "Critical task" }

	await queue.update("task-1", 2, "Updated task");
	console.log(await queue.extract_min());
	console.log(await queue.extract_max());
}

main().catch(console.error);
```

## API

| Method | Description |
| --- | --- |
| `await queue.init()` | Loads persisted items and builds the heap. |
| `await queue.insert(id, priority, value)` | Adds a new item. |
| `queue.peek()` | Returns the minimum item without removing it, or `null`. |
| `await queue.extract_min()` | Removes and returns the minimum item, or `null`. |
| `await queue.extract_max()` | Removes and returns the highest-priority-number item, or `null`. |
| `await queue.update(id, newPriority, newValue)` | Updates an item and restores heap order. |
| `await queue.delete(id)` | Deletes and returns an item, or `null` if it does not exist. |
| `queue.is_empty()` | Returns `true` when the queue has no items. |

## Database Schema

The application creates this table automatically:

```sql
CREATE TABLE queue_items (
	id TEXT PRIMARY KEY,
	priority INTEGER NOT NULL,
	value TEXT
);
```

## Project Files

- `module.js` - Priority queue implementation.
- `db.js` - PostgreSQL connection and table initialization.
- `test.js` - Demonstration and persistence test script.
