import ForgotPassword from "@/components/account/forgot-password";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () => localizedMeta("/forgot-password", "reset your password.", "email yourself a link to choose a new password.", { index: false });

export default function Page() {
  return <ForgotPassword />;
}
