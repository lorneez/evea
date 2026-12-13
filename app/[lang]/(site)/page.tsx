import JsonLd from "@/components/json-ld";
import View from "@/components/views/home";
import { localizedMeta } from "@/lib/seo";
import { absolute } from "@/lib/site";

export const generateMetadata = () =>
  localizedMeta("/", "the art of taking care.", "the night ritual — considered nighttime beauty maintenance.", { absoluteTitle: true });

export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", name: "evéa", url: absolute("/"), logo: absolute("/icon.png") },
            { "@type": "WebSite", name: "evéa", url: absolute("/") },
          ],
        }}
      />
      <View />
    </>
  );
}
