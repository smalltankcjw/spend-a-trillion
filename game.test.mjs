import test from "node:test";
import assert from "node:assert/strict";
import { budget, items, trade, remaining } from "./game.mjs";
const q = items.map(() => 0);
test("정확히 1조 원 구매", () =>
  assert.equal(remaining(trade(q, 0, 200000000)), 0));
test("초과 구매 차단", () => assert.equal(trade(q, 0, 200000001), q));
test("보유량 초과 판매 차단", () => assert.equal(trade(q, 1, -1), q));
test("모든 상품 판매 시 전액 환불", () =>
  items.forEach(({ id }) =>
    assert.equal(remaining(trade(trade(q, id, 1), id, -1)), budget),
  ));
