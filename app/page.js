"use client";
import { useState, useEffect, useRef } from "react";
import {
  Wallet,
  ShoppingBag,
  RotateCcw,
  Timer,
  ArrowDownUp,
  X,
  Plus,
  Minus,
  ReceiptText,
  CircleHelp,
} from "lucide-react";
import { items, budget, remaining, trade } from "../game.mjs";
const cats = ["전체", "음식", "라이프", "탈것", "부동산", "특별 상품"];
const won = (n) => n.toLocaleString("ko-KR") + "원";
const zero = () => items.map(() => 0);
const pad = (n) => String(n).padStart(2, "0");
export default function Home() {
  const [q, setQ] = useState(zero),
    [end, setEnd] = useState(0),
    [sec, tick] = useState(600);
  const [cat, filter] = useState(0),
    [sort, order] = useState("기본순"),
    [modal, show] = useState(""),
    [amount, setAmount] = useState({});
  const dialog = useRef(null);
  const left = remaining(q),
    pct = (budget - left) / 1e10,
    done = !left || !sec;
  const owned = items.filter((i) => q[i.id]),
    count = q.reduce((a, b) => a + b, 0);
  useEffect(() => {
    if (!end || done) return;
    const timer = setInterval(
      () => tick(Math.max(0, Math.ceil((end - Date.now()) / 1000))),
      200,
    );
    return () => clearInterval(timer);
  }, [end, done]);
  useEffect(() => {
    if (done) show("결과");
  }, [done]);
  useEffect(() => {
    if (modal) dialog.current.showModal();
    else dialog.current.close();
  }, [modal]);
  function reset() {
    setQ(zero());
    setEnd(0);
    tick(600);
    show("");
    setAmount({});
    filter(0);
    order("기본순");
    window.scrollTo(0, 0);
  }
  function change(id, n) {
    if (done || (end && Date.now() >= end) || !n) return;
    const next = trade(q, id, n);
    if (next === q) return;
    if (!end) setEnd(Date.now() + 600000);
    setQ(next);
  }
  const list = items.filter((i) => !cat || cat === i.category);
  if (sort !== "기본순")
    list.sort(
      (a, b) => (a.price - b.price) * (sort === "낮은 가격순" ? 1 : -1),
    );
  const top = owned
    .slice()
    .sort((a, b) => b.price * q[b.id] - a.price * q[a.id])[0];
  return (
    <>
      <header>
        <nav>
          <strong>
            <Wallet />
            1조 원 쓰기
          </strong>
          <button aria-label="게임 방법" onClick={() => show("게임 방법")}>
            <CircleHelp />
          </button>
          <button aria-label="처음부터" onClick={() => show("다시 시작")}>
            <RotateCcw />
          </button>
          <button
            className="bag"
            onClick={() => show(done ? "결과" : "구매 내역")}
          >
            <ShoppingBag />
            {done ? "결과 보기" : "구매 내역"} <b>{owned.length}</b>
          </button>
        </nav>
      </header>
      <main>
        <section>
          <img className="cash" src="/0.png" alt="" />
          <img className="coin" src="/1.png" alt="" />
          <div className="label">
            남은 잔액{" "}
            <span className={sec <= 60 ? "urgent" : ""}>
              <Timer />
              {pad(Math.floor(sec / 60))}:{pad(sec % 60)}
            </span>
          </div>
          <h1>
            {left.toLocaleString("ko-KR")}
            <small>원</small>
          </h1>
          <div className="progress">
            <div>
              <i style={{ width: pct + "%" }} />
            </div>
            <b>{pct === 100 ? 100 : Math.floor(pct * 100) / 100}% 사용</b>
          </div>
        </section>
        <p className="hint">
          {done
            ? left
              ? "시간 종료! 구매 결과를 확인해 보세요."
              : "성공! 1조 원을 모두 썼어요."
            : end
              ? "지금까지 " +
                won(budget - left) +
                " 사용 · " +
                count.toLocaleString("ko-KR") +
                "개 구매"
              : "첫 구매부터 10분 안에 1조 원을 모두 써보세요!"}
        </p>
        <div className="tools">
          <div>
            {cats.map((c, i) => (
              <button
                className={cat === i ? "active" : ""}
                key={c}
                onClick={() => filter(i)}
              >
                {c}
              </button>
            ))}
          </div>
          <label>
            <ArrowDownUp />
            <select
              aria-label="상품 정렬"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              {["기본순", "낮은 가격순", "높은 가격순"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <article>
          {list.map(({ id, name, price }) => {
            const n = Number(amount[id] ?? 1);
            const set = (v) => setAmount({ ...amount, [id]: v });
            return (
              <div className="card" key={id}>
                {q[id] > 0 && <em>보유 {q[id].toLocaleString("ko-KR")}개</em>}
                <img src={"/" + (id + 2) + ".png"} alt="" />
                <h2>{name}</h2>
                <strong>{won(price)}</strong>
                <div className="step">
                  <button
                    aria-label={name + " 수량 감소"}
                    disabled={n <= 1}
                    onClick={() => set(n - 1)}
                  >
                    <Minus />
                  </button>
                  <input
                    inputMode="numeric"
                    aria-label={name + " 거래 수량"}
                    value={amount[id] ?? 1}
                    onChange={(e) =>
                      set(e.target.value.replace(/\D/g, "").slice(0, 9))
                    }
                    onBlur={() => set(n || 1)}
                  />
                  <button
                    aria-label={name + " 수량 증가"}
                    disabled={n >= 999999999}
                    onClick={() => set(n + 1)}
                  >
                    <Plus />
                  </button>
                </div>
                <div className="actions">
                  <button
                    disabled={done || !n || q[id] < n}
                    onClick={() => change(id, -n)}
                  >
                    판매
                  </button>
                  <button
                    disabled={done || !n || n * price > left}
                    onClick={() => change(id, n)}
                  >
                    구매
                  </button>
                </div>
              </div>
            );
          })}
        </article>
        <footer>게임 속 상품 가격은 가상으로 설정되었습니다.</footer>
      </main>
      <dialog ref={dialog} onCancel={() => show("")}>
        <div className="heading">
          <ReceiptText />
          {modal}
          <button aria-label="닫기" onClick={() => show("")}>
            <X />
          </button>
        </div>
        {modal === "게임 방법" ? (
          <p>
            첫 구매부터 10분 동안 잔액을 정확히 0원으로 만들면 성공이에요.
            숫자를 눌러 거래 수량을 직접 입력하세요. 판매하면 구매 금액을 전부
            돌려받아요. 창을 열어도 시간은 흐르고 새로고침하면 초기화돼요.
          </p>
        ) : modal === "다시 시작" ? (
          <p>구매 내역과 타이머를 초기화할까요?</p>
        ) : (
          <>
            {done && (
              <h2>
                {left ? "시간 종료" : "1조 원 쓰기 성공!"} · {sec}초 남음
              </h2>
            )}
            <p>
              총 사용 금액 <b>{won(budget - left)}</b>
              <br />
              잔액 {won(left)}
            </p>
            {top ? (
              <>
                <p>가장 많이 쓴 상품은 {top.name}입니다.</p>
                {owned.map((i) => (
                  <div className="row" key={i.id}>
                    {i.name} × {q[i.id]} <b>{won(i.price * q[i.id])}</b>
                  </div>
                ))}
              </>
            ) : (
              <p>아직 구매한 상품이 없어요.</p>
            )}
          </>
        )}
        <button
          className="ok"
          onClick={
            modal === "다시 시작" || modal === "결과" ? reset : () => show("")
          }
        >
          {modal === "다시 시작" || modal === "결과" ? "다시 시작" : "확인"}
        </button>
      </dialog>
    </>
  );
}
