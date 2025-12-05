import { Delivery, Usage, InventoryItem } from './types';

export function parseDelivery(content: string): Delivery {
    const delivery: Delivery = {};
    if (!content) return delivery;

    const lines = content.split(/\r?\n/);
    for (const raw of lines) {
        const line = raw.trim();
        if (!line) continue;

        const eq = line.indexOf('=');
        if (eq === -1) continue;

        const key = line.slice(0, eq).trim();
        if (!key) continue;

        let value = line.slice(eq + 1).trim();

        // fast strip matching surrounding quotes (single or double)
        if (value.length >= 2) {
            const first = value.charAt(0);
            const last = value.charAt(value.length - 1);
            if ((first === '"' || first === "'") && first === last) {
                value = value.slice(1, -1).trim();
            }
        }

        if (value === '') {
            delivery[key] = null;
            continue;
        }

        // integer quantity expected — parse base 10 and validate
        const num = parseInt(value, 10);
        delivery[key] = Number.isFinite(num) ? num : null;
    }

    return delivery;
}

export function parseUsage(content: string): Usage {
    const usage: Usage = {};
    const lines = content.split('\n');

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Check for header
        if (i === 0 && line.toLowerCase() === 'food,quantity') {
            continue;
        }

        const [item, quantity] = line.split(',');
        if (item && quantity) {
            const num = parseInt(quantity, 10);
            if (!isNaN(num)) {
                usage[item.trim()] = (usage[item.trim()] || 0) + num;
            }
        }
    }
    return usage;
}

export function parseInventory(content: string): InventoryItem[] {
    // Let JSON.parse throw if invalid
    return JSON.parse(content);
}
