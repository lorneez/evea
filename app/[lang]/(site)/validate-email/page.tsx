import ValidateEmail from "@/components/account/validate-email";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () => localizedMeta("/validate-email", "confirming your email.", "finish creating your evéa account.", { index: false });

export default async function Page({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  return <ValidateEmail code={(await searchParams).code ?? ""} />;
}
