import { notFound } from "next/navigation";

/** Any address with no page of its own, so the 404 comes in the reader's language. */
export default function Unknown() {
  notFound();
}
