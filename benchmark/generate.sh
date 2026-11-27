./flatc --ts -o ./src/comparison/entity/flatbuf/generated ./src/comparison/entity/flatbuf/proto.fbs
sed -i "s/\.js/\.ts/g" ./src/comparison/entity/flatbuf/generated/*
