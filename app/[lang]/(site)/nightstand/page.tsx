import View from "@/components/views/nightstand";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () =>
  localizedMeta("/nightstand", "the nightstand", "the night ritual: a silk sleep mask, an evening candle and a night journal. coming soon.", { image: "/products/nightstand.jpg" });

export default function Page() {
  return <View />;
}
