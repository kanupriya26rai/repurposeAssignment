import * as fs from 'fs';
import * as path from 'path';
import { parseDelivery, parseUsage, parseInventory } from './parsers';
import { reconcile } from './reconciler';

function getFilePath(argIndex: number, defaultName: string): string {
    const arg = process.argv[argIndex];
    if (arg) {
        return path.resolve(arg);
    }
    return path.join(process.cwd(), defaultName);
}

function loadData<T>(filePath: string, description: string, parser: (content: string) => T): T {
    if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath} (${description})`);
    }

    let content: string;
    try {
        content = fs.readFileSync(filePath, 'utf-8');
    } catch (error: any) {
        throw new Error(`Failed to read ${description} file at ${filePath}: ${error.message}`);
    }

    try {
        return parser(content);
    } catch (error: any) {
        throw new Error(`Error parsing ${description} file: ${error.message}`);
    }
}

function main() {
    try {
        // Args: node dist/index.js [delivery] [usage] [inventory]
        // process.argv[0] is node, [1] is script path
        const deliveryPath = getFilePath(2, 'delivery.txt');
        const usagePath = getFilePath(3, 'usage.csv');
        const inventoryPath = getFilePath(4, 'inventory.json');

        console.log(`Reading files...`);
        console.log(`Delivery:  ${deliveryPath}`);
        console.log(`Usage:     ${usagePath}`);
        console.log(`Inventory: ${inventoryPath}`);
        console.log('');

        const delivery = loadData(deliveryPath, 'Delivery', parseDelivery);
        const usage = loadData(usagePath, 'Usage', parseUsage);
        const inventory = loadData(inventoryPath, 'Inventory', parseInventory);

        const report = reconcile(delivery, usage, inventory);

        console.log('Zoo Food Audit Report');
        console.log('=====================');
        console.log('');

        for (const item of report.items) {
            if (item.status === 'OK') {
                console.log(`${item.item}: OK`);
            } else if (item.status === 'UNKNOWN') {
                console.log(`${item.item}: UNKNOWN (missing data)`);
            } else {
                console.log(`${item.item}: DISCREPANCY ${item.discrepancy > 0 ? '+' : ''}${item.discrepancy} (expected: ${item.expected}, actual: ${item.actual})`);
            }
        }

        console.log('');
        console.log(`Summary: ${report.summary}`);

    } catch (error: any) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

main();
