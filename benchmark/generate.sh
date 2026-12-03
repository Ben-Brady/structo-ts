./flatc --ts -o ./src/comparison/entity/flatbuf/generated ./src/comparison/entity/flatbuf/proto.fbs
sed -i "s/\.js/\.ts/g" ./src/comparison/entity/flatbuf/generated/*

./flatc --ts -o ./src/comparison/user/flatbuf/generated ./src/comparison/user/flatbuf/proto.fbs
sed -i "s/\.js/\.ts/g" ./src/comparison/user/flatbuf/generated/*
