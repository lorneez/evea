import Account from "@/components/account/account";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () => localizedMeta("/account", "your account", "your name, notifications, password and data.", { index: false });

export default function Page() {
  return <Account />;
}
