"use client";

import { useT } from "@/i18n/client";
import { translateDeep } from "@/i18n/translate";
import Link from "@/i18n/link";
import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ScallopEdge } from "@/components/ui/scallop-edge";
import { navigationContent as navigationContent_SRC } from "@/content/navigation";
import { brand as brand_SRC, isBrandConfigured } from "@/lib/brand";
import { formatLocalPhone, normalizeWhatsAppDigits } from "@/lib/whatsapp";

export function PublicFooter() {
  const t = useT();
  const navigationContent = translateDeep(navigationContent_SRC, t);
  const brand = translateDeep(brand_SRC, t);
  const { footer } = navigationContent;
  const waDigits = isBrandConfigured(brand.whatsapp)
    ? normalizeWhatsAppDigits(brand.whatsapp)
    : null;

  return (
    <footer data-theme="light" className="relative z-10 bg-tint-rose text-text">
      <ScallopEdge className="absolute inset-x-0 bottom-full -mb-px text-tint-rose" />

      {/* Signed like an invitation: name, one line, one way to reach us */}
      <Container className="flex flex-col items-center pt-2 text-center sm:pt-6 lg:pt-12">
        <p
          className="font-heading font-bold leading-[1.6] text-primary"
          style={{ fontSize: "clamp(2.25rem, 5vw + 1rem, 4.5rem)" }}
        >
          {brand.name.ar}
        </p>
        <p className="max-w-[34em] text-balance text-xs sm:text-base">{footer.about}</p>

        {waDigits && (
          <div className="mt-3 flex w-full flex-col items-center gap-1.5 sm:mt-7 sm:gap-2">
            <p className="text-xs font-semibold sm:text-base">{footer.whatsapp}</p>
            <Button asChild className="min-h-11 w-full max-w-[16rem] gap-2.5 sm:max-w-xs">
              <a href={`https://wa.me/${waDigits}`} target="_blank" rel="noopener noreferrer">
                <WhatsappLogo className="h-5 w-5" weight="fill" aria-hidden="true" />
                <bdi dir="ltr" className="tabular-nums">
                  {formatLocalPhone(waDigits)}
                </bdi>
              </a>
            </Button>
          </div>
        )}

        <div className="mt-4 grid w-full max-w-md grid-cols-2 items-start gap-x-4 border-t border-primary/25 pt-3 text-start sm:mt-10 sm:pt-5 lg:flex lg:max-w-none lg:flex-col lg:items-center lg:gap-1 lg:pt-6 lg:text-center">
          {footer.groups.map((group) => (
            <nav
              key={group.title}
              aria-label={group.title}
              className="lg:flex lg:items-center lg:gap-8"
            >
              <p className="text-sm font-bold text-primary sm:mb-1 sm:text-base lg:mb-0">{group.title}</p>
              <ul className="flex list-none flex-col p-0 lg:flex-row lg:gap-8">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-9 items-center text-sm decoration-primary decoration-1 underline-offset-8 transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-11 sm:text-base"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </Container>

      <div className="mt-2 bg-primary text-on-primary sm:mt-5 lg:mt-8">
        <Container className="flex flex-wrap items-center justify-between gap-x-8 text-xs sm:py-1 sm:text-sm">
          <p className="py-2">
            © {new Date().getFullYear()} {footer.bottom.copyright}
          </p>
          <div className="flex gap-6">
            {[
              { href: "/privacy", label: footer.bottom.privacy },
              { href: "/terms", label: footer.bottom.terms },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </Container>
      </div>
    </footer>
  );
}
