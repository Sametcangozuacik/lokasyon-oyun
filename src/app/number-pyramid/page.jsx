import NumberPyramidGame from "./NumberPyramidGame";

export const metadata = {
  title: "Sayı Piramidi",
  description: "Her tuğla altındaki iki tuğlanın toplamıdır, eksikleri tamamla.",
};

export default function Page() {
  return <NumberPyramidGame />;
}
