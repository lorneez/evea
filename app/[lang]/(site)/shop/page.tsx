import View from "@/components/views/shop";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () =>
  localizedMeta("/shop", "shop", "the night ritual: silk sleep mask, evening candle and night journal, with the pieces still in development.");

export default function Page() {
  return <View />;
}
