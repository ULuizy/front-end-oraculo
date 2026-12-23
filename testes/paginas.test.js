// Os números de página da administração. Para rodar: npm test

import assert from "node:assert/strict";
import { test } from "node:test";
import { paginas } from "../src/admin/paginas.js";

test("as pontas, as vizinhas e um só … em cada falha", () => {
  assert.deepEqual(paginas(1, 1), [1]);
  assert.deepEqual(paginas(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(paginas(10, 20), [1, 2, 0, 8, 9, 10, 11, 12, 0, 19, 20]);
});
