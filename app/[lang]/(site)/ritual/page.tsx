import View from "@/components/views/ritual";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () =>
  localizedMeta("/ritual", "ritual", "a considered nighttime routine, step by step: the order of the evening and why it matters.");

export default function Page() {
  return <View />;
}
