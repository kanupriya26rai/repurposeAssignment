import { Delivery, Usage, InventoryItem, DiscrepancyReport, DiscrepancyReportItem } from './types';

export function reconcile(delivery: Delivery, usage: Usage, inventory: InventoryItem[]): DiscrepancyReport {
    const reportItems: DiscrepancyReportItem[] = [];
    const allItems = new Set([
        ...Object.keys(delivery),
        ...Object.keys(usage),
        ...inventory.map(i => i.item)
    ]);

    let discrepancyCount = 0;

    for (const item of allItems) {
        const delivered = delivery[item];
        const used = usage[item] || 0;

        // If delivery is explicitly null (missing value), we can't calculate expected
        if (delivered === null) {
            const actual = inventory.find(i => i.item === item)?.quantity ?? 0;
            reportItems.push({
                item,
                expected: 0, // Placeholder
                actual,
                discrepancy: 0, // Placeholder
                status: 'UNKNOWN'
            });
            continue;
        }

        // If delivery is undefined (not in file), assume 0? Or should we treat it as 0?
        // "What arrived at the start of the week". If not listed, probably 0 arrived.
        const deliveredQty = delivered === undefined ? 0 : delivered;

        const expected = deliveredQty - used;

        const inventoryItem = inventory.find(i => i.item === item);
        const actual = inventoryItem?.quantity ?? 0;

        const discrepancy = actual - expected;
        let status: 'OK' | 'DISCREPANCY' | 'UNKNOWN' = 'OK';

        if (discrepancy !== 0) {
            status = 'DISCREPANCY';
            discrepancyCount++;
        }

        reportItems.push({
            item,
            expected,
            actual,
            discrepancy,
            status
        });
    }

    return {
        items: reportItems,
        summary: `${discrepancyCount} discrepancy found`
    };
}
