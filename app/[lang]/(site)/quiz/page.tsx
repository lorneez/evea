import View from "@/components/views/quiz";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () =>
  localizedMeta("/quiz", "what’s best for me", "four questions, one recommendation, and the reason it’s yours.");

export default function Page() {
  return <View />;
}
