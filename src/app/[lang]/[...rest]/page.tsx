import { notFound } from "next/navigation";

/** Unknown URLs render the localized not-found page inside the language layout. */
export default function CatchAll() {
  notFound();
}
