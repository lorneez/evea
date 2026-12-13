import View from "@/components/views/cart";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () =>
  localizedMeta("/cart", "your vanity", "your vanity: the pieces you have chosen, arranged and ready to share.", { index: false });

export default function Page() {
  return <View />;
}
