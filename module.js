const pool = require("./db");

class PriorityQueue {
    constructor() {
        this.heap = [];
    }

    // Initialize queue from PostgreSQL
    async init() {
        await pool.initializeDatabase();

        const result = await pool.query(
            "SELECT id, priority, value FROM queue_items"
        );

        this.heap = result.rows;

        this.buildHeap();

        return this;
    }


    // Heap helper methods

    parent(index) {
        return Math.floor((index - 1) / 2);
    }

    leftChild(index) {
        return index * 2 + 1;
    }

    rightChild(index) {
        return index * 2 + 2;
    }

    swap(i, j) {
        [this.heap[i], this.heap[j]] =
            [this.heap[j], this.heap[i]];
    }

    compare(a, b) {
        if (a.priority !== b.priority) {
            return a.priority < b.priority;
        }

        return a.id < b.id;
    }

    bubbleUp(index) {
        while (index > 0) {
            const parent = this.parent(index);

            if (this.compare(this.heap[index], this.heap[parent])) {
                this.swap(index, parent);
                index = parent;
            } else {
                break;
            }
        }
    }

    bubbleDown(index) {
        while (true) {
            const left = this.leftChild(index);
            const right = this.rightChild(index);

            let smallest = index;

            if (
                left < this.heap.length &&
                this.compare(this.heap[left], this.heap[smallest])
            ) {
                smallest = left;
            }

            if (
                right < this.heap.length &&
                this.compare(this.heap[right], this.heap[smallest])
            ) {
                smallest = right;
            }

            if (smallest === index) {
                break;
            }

            this.swap(index, smallest);
            index = smallest;
        }
    }

    buildHeap() {
        for (
            let i = Math.floor(this.heap.length / 2) - 1;
            i >= 0;
            i--
        ) {
            this.bubbleDown(i);
        }
    }

    findIndex(id) {
        return this.heap.findIndex(item => item.id === id);
    }

    // Required operations

    async insert(id, priority, value) {
        if (!id) {
            throw new Error("ID is required");
        }

        if (!Number.isFinite(priority)) {
            throw new Error("Priority must be a number");
        }

        if (this.findIndex(id) !== -1) {
            throw new Error(`Item '${id}' already exists`);
        }

        const item = {
            id,
            priority,
            value
        };

        await pool.query(
            `INSERT INTO queue_items (id, priority, value)
             VALUES ($1, $2, $3)`,
            [id, priority, value]
        );

        this.heap.push(item);
        this.bubbleUp(this.heap.length - 1);

        return item;
    }

    async extract_min() {
        if (this.is_empty()) {
            return null;
        }

        const min = this.heap[0];

        await pool.query(
            "DELETE FROM queue_items WHERE id = $1",
            [min.id]
        );

        const last = this.heap.pop();

        if (this.heap.length > 0) {
            this.heap[0] = last;
            this.bubbleDown(0);
        }

        return min;
    }

    async extract_max() {
        if (this.is_empty()) {
            return null;
        }

        let maxIndex = 0;

        for (let i = 1; i < this.heap.length; i++) {
            if (
                this.heap[i].priority >
                this.heap[maxIndex].priority
            ) {
                maxIndex = i;
            }
        }

        const max = this.heap[maxIndex];

        await pool.query(
            "DELETE FROM queue_items WHERE id = $1",
            [max.id]
        );

        const last = this.heap.pop();

        if (maxIndex < this.heap.length) {
            this.heap[maxIndex] = last;

            const parent = this.parent(maxIndex);

            if (
                maxIndex > 0 &&
                this.compare(
                    this.heap[maxIndex],
                    this.heap[parent]
                )
            ) {
                this.bubbleUp(maxIndex);
            } else {
                this.bubbleDown(maxIndex);
            }
        }

        return max;
    }

    peek() {
        if (this.is_empty()) {
            return null;
        }

        return this.heap[0];
    }

    async update(id, newPriority, newValue) {
        const index = this.findIndex(id);

        if (index === -1) {
            return null;
        }

        if (!Number.isFinite(newPriority)) {
            throw new Error("Priority must be a number");
        }

        const oldItem = this.heap[index];

        await pool.query(
            `UPDATE queue_items
             SET priority = $1, value = $2
             WHERE id = $3`,
            [newPriority, newValue, id]
        );

        this.heap[index] = {
            id,
            priority: newPriority,
            value: newValue
        };

        const parent = this.parent(index);

        if (
            index > 0 &&
            this.compare(this.heap[index], this.heap[parent])
        ) {
            this.bubbleUp(index);
        } else {
            this.bubbleDown(index);
        }

        return this.heap[this.findIndex(id)];
    }

    async delete(id) {
        const index = this.findIndex(id);

        if (index === -1) {
            return null;
        }

        const removed = this.heap[index];

        await pool.query(
            "DELETE FROM queue_items WHERE id = $1",
            [id]
        );

        const last = this.heap.pop();

        if (index < this.heap.length) {
            this.heap[index] = last;

            const parent = this.parent(index);

            if (
                index > 0 &&
                this.compare(
                    this.heap[index],
                    this.heap[parent]
                )
            ) {
                this.bubbleUp(index);
            } else {
                this.bubbleDown(index);
            }
        }

        return removed;
    }

    is_empty() {
        return this.heap.length === 0;
    }
}

module.exports = PriorityQueue;