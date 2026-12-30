import "pretendard/dist/web/variable/pretendardvariable.css";
import "./style.css";
export const metadata = {
  title: "1조 원 쓰기 | 10분 챌린지",
  description: "10분 안에 잔액을 0원으로 만들어 보세요.",
  icons: { icon: "/0.png" },
};
export default function Layout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
