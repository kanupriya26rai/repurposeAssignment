import { parseDelivery, parseUsage, parseInventory } from '../src/parsers';

describe('Parsers', () => {
    describe('parseDelivery', () => {
        it('should parse valid delivery data', () => {
            const input = `banana=50\nfish=100\ncarrots="20"`;
            const result = parseDelivery(input);
            expect(result).toEqual({
                banana: 50,
                fish: 100,
                carrots: 20,
            });
        });

        it('should handle empty values as null', () => {
            const input = `lettuce=\nbanana=10`;
            const result = parseDelivery(input);
            expect(result).toEqual({
                lettuce: null,
                banana: 10,
            });
        });

        it('should handle quoted values correctly', () => {
            const input = `a="10"\nb='20'`;
            const result = parseDelivery(input);
            expect(result).toEqual({
                a: 10,
                b: 20
            });
        });

        it('should handle non-numeric values as null', () => {
            const input = `bad="abc"`;
            const result = parseDelivery(input);
            expect(result).toEqual({
                bad: null
            });
        });

        it('should ignore invalid lines', () => {
            const input = `banana=50\ninvalid\n=10`;
            const result = parseDelivery(input);
            expect(result).toEqual({
                banana: 50,
            });
        });
    });

    describe('parseUsage', () => {
        it('should parse valid usage CSV with header', () => {
            const input = `food,quantity\nbanana,8\nfish,25\nbanana,12`;
            const result = parseUsage(input);
            expect(result).toEqual({
                banana: 20, // 8 + 12
                fish: 25,
            });
        });

        it('should parse valid usage CSV without header', () => {
            const input = `banana,8\nfish,25`;
            const result = parseUsage(input);
            expect(result).toEqual({
                banana: 8,
                fish: 25,
            });
        });

        it('should handle empty lines', () => {
            const input = `food,quantity\nbanana,8\n\nfish,25`;
            const result = parseUsage(input);
            expect(result).toEqual({
                banana: 8,
                fish: 25,
            });
        });
    });

    describe('parseInventory', () => {
        it('should parse valid inventory JSON', () => {
            const input = `[
        { "item": "banana", "quantity": 18 },
        { "item": "fish", "quantity": 5 }
      ]`;
            const result = parseInventory(input);
            expect(result).toEqual([
                { item: 'banana', quantity: 18 },
                { item: 'fish', quantity: 5 },
            ]);
        });

        it('should throw on invalid JSON', () => {
            const input = `invalid json`;
            expect(() => parseInventory(input)).toThrow();
        });
    });
});
