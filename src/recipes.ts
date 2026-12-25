import { st } from "./index.ts";

/**
 * Equivelent to `st.asAscii(st.fixedBytes(length))`
 * ---
 * @group Recipes
 */
export const fixedAscii = (length: number) => st.asAscii(st.fixedBytes(length));

/**
 * Equivelent to `st.asLiteral(st.asAscii(st.fixedBytes(text.length)), text)`
 * ---
 * @group Recipes
 */
export const asciiLiteral = (text: string) => st.asLiteral(fixedAscii(text.length), text);

/**
 * Equivelent to `st.sentinelString(0)`
 * ---
 * @group Recipes
 */
export const cString = () => st.sentinelString(0);
