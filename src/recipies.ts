import { st } from "./index.ts";

export const fixedAscii = (length: number) => st.asAscii(st.fixedBytes(length));
export const asciiLiteral = (text: string) => st.literal(fixedAscii(text.length), text);
