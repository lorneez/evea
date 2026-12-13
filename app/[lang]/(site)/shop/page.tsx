import View from "@/components/views/shop";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () =>
  localizedMeta("/shop", "shop", "the night ritual: overnight lip treatment, silk sleep mask, overnight moisturizer and more considered pieces.");

export default function Page() {
  return <View />;
}
