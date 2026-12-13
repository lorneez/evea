import SignUp from "@/components/account/sign-up";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () => localizedMeta("/signup", "create an account", "create your evéa account with an email and a password.", { index: false });

export default function Page() {
  return <SignUp />;
}
