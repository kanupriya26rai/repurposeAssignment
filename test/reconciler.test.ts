import { reconcile } from '../src/reconciler';
import { Delivery, Usage, InventoryItem } from '../src/types';

describe('Reconciler', () => {
    it('should correctly identify discrepancies', () => {
        const delivery: Delivery = { banana: 25 };
        const usage: Usage = { banana: 10 };
        const inventory: InventoryItem[] = [{ item: 'banana', quantity: 10 }]; // Expected: 25 - 10 = 15. Actual: 10. Discrepancy: -5

        const result = reconcile(delivery, usage, inventory);

        expect(result.items).toHaveLength(1);
        expect(result.items[0]).toEqual({
            item: 'banana',
            expected: 15,
            actual: 10,
            discrepancy: -5,
            status: 'DISCREPANCY',
        });
        expect(result.summary).toContain('1 discrepancy found');
    });

    it('should report OK when counts match', () => {
        const delivery: Delivery = { banana: 25 };
        const usage: Usage = { banana: 10 };
        const inventory: InventoryItem[] = [{ item: 'banana', quantity: 15 }]; // Expected: 15. Actual: 15.

        const result = reconcile(delivery, usage, inventory);

        expect(result.items[0].status).toBe('OK');
        expect(result.summary).toContain('0 discrepancy found');
    });

    it('should report UNKNOWN when delivery data is missing', () => {
        const delivery: Delivery = { lettuce: null };
        const usage: Usage = {};
        const inventory: InventoryItem[] = [{ item: 'lettuce', quantity: 0 }];

        const result = reconcile(delivery, usage, inventory);

        expect(result.items[0]).toEqual({
            item: 'lettuce',
            expected: 0,
            actual: 0,
            discrepancy: 0,
            status: 'UNKNOWN',
        });
    });

    it('should assume 0 for missing inventory items', () => {
        const delivery: Delivery = { apple: 10 };
        const usage: Usage = { apple: 5 };
        const inventory: InventoryItem[] = []; // Missing apple in inventory

        const result = reconcile(delivery, usage, inventory);

        expect(result.items[0]).toEqual({
            item: 'apple',
            expected: 5,
            actual: 0, // Assumed 0
            discrepancy: -5,
            status: 'DISCREPANCY',
        });
    });
});
