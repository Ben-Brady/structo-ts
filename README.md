# Structo

Create performant binary serialisers with zod style defintions.

| [Repository](https://github.com/Ben-Brady/structo-ts) | [Quickstart](https://ben-brady.github.io/structo-ts/documents/1._Quickstart.html) | [Documentation](https://ben-brady.github.io/structo-ts/) |
| ----------------------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------- |

- Web & Node.js/Bun compatible
- Extremely Fast!
    - [benchmarks](./benchmark) shows similar performance better performance than over libraries
    - Similar performance to hand written serializationn
- Pure Javascript, base size is <1KB and each datatype is a few hundred bytes
    - Each serializer is completely seperate from the base library, meaning you only pay for what you use.
- No build step
- No fixed format
- Extendable with your own custom datatypes, all the included types are built using only exported utilities

```bash
npm install @nnilky/structo
```

```ts
import { st } from "@nnilky/structo";

const File = st.object({
    filename: st.string(st.u16()),
    createdAt: st.asDate(st.u64()),
    data: st.bytes(st.u64()),
})

const bytes: Uint8Array = st.write(File, {
    filename "image.png",
    age: Date.now(),
    data: fs.readFileSync("./image.png").buffer,
})
send(bytes)

// On client
const bytes = recieve()
const { filename, createdAt, data } = st.read(File, bytes)
```

---

## Benchmarks

The source code of these bencharmsk can be found [here](./benchmark).

### Reading

|                                          |                                            |
| ---------------------------------------- | ------------------------------------------ |
| ![](./benchmark/graphs/reading-user.svg) | ![](./benchmark/graphs/reading-entity.svg) |

### Writing

|                                          |                                            |
| ---------------------------------------- | ------------------------------------------ |
| ![](./benchmark/graphs/writing-user.svg) | ![](./benchmark/graphs/writing-entity.svg) |
