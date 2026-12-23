import NumberGuessGame from "./NumberGuessGame";

export const metadata = {
  title: "Sayı Tahmini",
  description: "İpuçlarını kullanarak gizli sayıyı bul.",
};

export default function Page() {
  return <NumberGuessGame />;
}
