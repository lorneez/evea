import ResetPassword from "@/components/account/reset-password";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () => localizedMeta("/reset-password", "choose a new password.", "set a new password for your evéa account.", { index: false });

export default async function Page({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  return <ResetPassword code={(await searchParams).code ?? ""} />;
}
