import SignIn from "@/components/account/sign-in";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () => localizedMeta("/signin", "sign in", "sign in to your evéa account.", { index: false });

export default function Page() {
  return <SignIn />;
}
