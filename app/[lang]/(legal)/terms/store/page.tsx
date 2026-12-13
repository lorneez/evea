import LegalPage, { legalMeta } from "@/components/legal-page";
import { LEGAL_DOCS } from "@/lib/legal/docs";

export const generateMetadata = () => legalMeta(LEGAL_DOCS.termsStore);

export default function Page() {
  return <LegalPage doc={LEGAL_DOCS.termsStore} />;
}
