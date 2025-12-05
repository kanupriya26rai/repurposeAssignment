import * as fs from 'fs';
import * as path from 'path';
import { parseDelivery, parseUsage, parseInventory } from '../src/parsers';
import { reconcile } from '../src/reconciler';

describe('Integration Tests', () => {
    const fixturesDir = path.join(__dirname, 'fixtures');

    it('should reconcile valid data correctly', () => {
        const deliveryContent = fs.readFileSync(path.join(fixturesDir, 'valid_delivery.txt'), 'utf-8');
        const usageContent = fs.readFileSync(path.join(fixturesDir, 'valid_usage.csv'), 'utf-8');
        const inventoryContent = fs.readFileSync(path.join(fixturesDir, 'valid_inventory.json'), 'utf-8');

        const delivery = parseDelivery(deliveryContent);
        const usage = parseUsage(usageContent);
        const inventory = parseInventory(inventoryContent);

        const report = reconcile(delivery, usage, inventory);

        // Expected:
        // banana: 10 - 5 = 5. Actual 5. OK.
        // fish: 20 - 10 = 10. Actual 10. OK.
        // lettuce: 5 - 2 = 3. Actual 3. OK.

        expect(report.summary).toContain('0 discrepancy found');
        report.items.forEach(item => {
            expect(item.status).toBe('OK');
        });
    });

    it('should throw error for malformed inventory', () => {
        const inventoryContent = fs.readFileSync(path.join(fixturesDir, 'malformed_inventory.json'), 'utf-8');
        expect(() => parseInventory(inventoryContent)).toThrow();
    });

    it('should handle malformed delivery/usage gracefully', () => {
        const deliveryContent = fs.readFileSync(path.join(fixturesDir, 'malformed_delivery.txt'), 'utf-8');
        const usageContent = fs.readFileSync(path.join(fixturesDir, 'malformed_usage.csv'), 'utf-8');
        // Use valid inventory for this test to isolate delivery/usage issues
        const inventoryContent = fs.readFileSync(path.join(fixturesDir, 'valid_inventory.json'), 'utf-8');

        const delivery = parseDelivery(deliveryContent);
        const usage = parseUsage(usageContent);
        const inventory = parseInventory(inventoryContent);

        const report = reconcile(delivery, usage, inventory);

        // delivery: banana=10, lettuce=null
        // usage: banana=5, lettuce=2
        // inventory: banana=5, fish=10, lettuce=3

        // banana: expected 10 - 5 = 5. Actual 5. OK.
        // lettuce: delivery is null -> UNKNOWN.

        const banana = report.items.find(i => i.item === 'banana');
        expect(banana).toBeDefined();
        expect(banana?.status).toBe('OK');

        const lettuce = report.items.find(i => i.item === 'lettuce');
        expect(lettuce).toBeDefined();
        expect(lettuce?.status).toBe('UNKNOWN');
    });
});
