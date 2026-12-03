import type { Serializer } from "../../types.ts";

/**
 * Helper to simply getting the size of a type
 *
 * - checks `serializer.size`
 * - checks `serializer.estimateSize(value)`
 * - otherwise `0`
 */
export function estimateSize<T>(serializer: Serializer<T, any>, value: T): number {
    if (Number.isInteger(serializer.size)) {
        return serializer.size as number;
    } else if (serializer.estimateSize) {
        return serializer.estimateSize(value);
    } else {
        return 0;
    }
}
