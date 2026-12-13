import View from "@/components/views/about";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () =>
  localizedMeta("/about", "about", "for the woman who appreciates beauty, understands its value, and chooses to invest in herself.");

export default function Page() {
  return <View />;
}
