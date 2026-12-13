import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="h-section mt-4">this page isn’t here.</h1>
      <Link href="/" className="link-u mt-8 py-2 text-burgundy">return home</Link>
    </main>
  );
}
