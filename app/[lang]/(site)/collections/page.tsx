import View from "@/components/views/collections";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () =>
  localizedMeta("/collections", "collections", "the night ritual, gathered into collections at every scale.");

export default function Page() {
  return <View />;
}
