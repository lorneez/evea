import LegalPage, { legalMeta } from "@/components/legal-page";
import { LEGAL_DOCS } from "@/lib/legal/docs";

export const generateMetadata = () => legalMeta(LEGAL_DOCS.accessibility);

export default function Page() {
  return <LegalPage doc={LEGAL_DOCS.accessibility} />;
}
