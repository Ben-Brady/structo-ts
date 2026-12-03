# Benchmarks

`bun src/comparison/index.ts`

# User

```ts
export type User = {
    id: string;
    name: string;
    createdAt: Date;
};
```
| Writing   | Reading       |
| -------- | ---------- |
| ![](./graphs/writing-user.svg) | ![](./graphs/reading-user.svg) |


# Entity

```ts
export interface Entity {
    id: number; /* u32 */
    type: number; /* u16 */
    health: number; /* u16 */
    position: {
        x: number; /* float64 */
        y: number; /* float64 */
        z: number; /* float64 */
    };
    rotation: {
        w: number; /* float32 */
        x: number; /* float32 */
        y: number; /* float32 */
        z: number; /* float32 */
    }
}
```

| Entity   | User       |
| -------- | ---------- |
| ![](./graphs/writing-entity.svg) | ![](./graphs/reading-entity.svg) |

## Methodology

I use each framework to best approximate the format, for any framework that doesn't use a schema I just cast the value to not add the overhead of validation.
