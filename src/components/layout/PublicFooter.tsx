import Link from "next/link";
import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { Container } from "@/components/ui/container";
import { ScallopEdge } from "@/components/ui/scallop-edge";
import { navigationContent } from "@/content/navigation";
import { brand, isBrandConfigured } from "@/lib/brand";
import { normalizeWhatsAppDigits } from "@/lib/whatsapp";

/** "201275729927" → "0127 572 9927", the way it is written locally */
function localPhone(digits: string): string {
  const local = digits.replace(/^20/, "0");
  return local.replace(/^(\d{4})(\d{3})(\d{4})$/, "$1 $2 $3");
}

export function PublicFooter() {
  const { footer } = navigationContent;
  const waDigits = isBrandConfigured(brand.whatsapp)
    ? normalizeWhatsAppDigits(brand.whatsapp)
    : null;

  return (
    <footer data-theme="light" className="relative z-10 bg-[#FDE4DA] text-text">
      <ScallopEdge className="absolute inset-x-0 bottom-full -mb-px text-[#FDE4DA]" />

      <Container className="pb-6 pt-8 lg:pt-12">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div>
            <p
              className="font-invite font-bold text-primary"
              style={{ fontSize: "clamp(3.5rem, 8vw, 7rem)", lineHeight: 1.6 }}
            >
              {brand.name.ar}
            </p>
            <p className="mt-3 max-w-[28em] text-lg">{footer.about}</p>

            {waDigits && (
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-7 inline-flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 text-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <WhatsappLogo className="h-7 w-7 text-primary" weight="light" aria-hidden="true" />
                <span>{footer.whatsapp}</span>
                <bdi
                  dir="ltr"
                  className="whitespace-nowrap font-semibold tabular-nums underline decoration-primary decoration-1 underline-offset-8 transition-colors group-hover:text-primary"
                >
                  {localPhone(waDigits)}
                </bdi>
              </a>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-8 sm:gap-x-14 lg:pt-8">
            {footer.groups.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <p className="mb-2 font-semibold text-primary">{group.title}</p>
                <ul className="flex list-none flex-col p-0">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-11 items-center text-lg decoration-primary decoration-1 underline-offset-8 transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 text-sm lg:mt-16">
          <p className="py-3">
            © {new Date().getFullYear()} {footer.bottom.copyright}
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-primary">
              {footer.bottom.privacy}
            </Link>
            <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-primary">
              {footer.bottom.terms}
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
