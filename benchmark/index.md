# Benchmarks

`bun src/comparison/index.ts`


# Writing

| 1 Entity | 250 Entity | 25k Entity |
| -------- | ---------- | ---------- |
| ![](./graphs/writing/entity/1.png) | ![](./graphs/writing/entity/250.png) | ![](./graphs/writing/entity/25k.png) |

---

| 1 Users | 250 Users | 25k Users |
| -------- | ---------- | ---------- |
| ![](./graphs/writing/user/1.png) | ![](./graphs/writing/user/250.png) | ![](./graphs/writing/user/25k.png) |

# Reading

| 1 Entity | 250 Entity | 25k Entity |
| -------- | ---------- | ---------- |
| ![](./graphs/reading/entity/1.png) | ![](./graphs/reading/entity/250.png) | ![](./graphs/reading/entity/25k.png) |

---

| 1 Users | 250 Users | 25k Users |
| -------- | ---------- | ---------- |
| ![](./graphs/reading/user/1.png) | ![](./graphs/reading/user/250.png) | ![](./graphs/reading/user/25k.png) |

## Methodology

There are two core scenarios:

- Serializing a user with string data
- Serializing an entity with numeric data

I use each framework to best approximate the format, for any framework that doesn't use a schema I just cast the value to not add the overhead of validation.

```ts
export type User = {
    id: string;
    name: string;
    createdAt: Date;
};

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
