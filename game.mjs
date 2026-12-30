export const budget = 1e12;
export const items = [
  ["치즈버거", 5000, 1],
  ["아메리카노", 4000, 1],
  ["페퍼로니 피자", 25000, 1],
  ["게임 콘솔", 600000, 2],
  ["스마트폰", 1500000, 2],
  ["노트북", 3000000, 2],
  ["프로 카메라", 5000000, 2],
  ["명품 시계", 50000000, 2],
  ["슈퍼 바이크", 30000000, 3],
  ["슈퍼카", 500000000, 3],
  ["헬리콥터", 8e9, 3],
  ["개인 전용기", 65e9, 3],
  ["크루즈선", 320e9, 3],
  ["풀빌라", 4e9, 4],
  ["강남 빌딩", 85e9, 4],
  ["개인 섬", 135e9, 4],
  ["축구 경기장", 240e9, 5],
  ["우주 로켓", 98e9, 5],
  ["럭셔리 호텔", 185e9, 4],
  ["중세 성", 42e9, 4],
].map(([name, price, category], id) => ({ id, name, price, category }));
export const remaining = (q) =>
  items.reduce((v, i) => v - i.price * q[i.id], budget);
export function trade(q, id, n) {
  if (
    !Number.isSafeInteger(n) ||
    n < -q[id] ||
    n > Math.floor(remaining(q) / items[id].price)
  )
    return q;
  return q.map((v, k) => (k === id ? v + n : v));
}
