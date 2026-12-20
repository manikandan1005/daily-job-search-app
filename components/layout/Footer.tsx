import { FooterSocialLinks } from "@/components/ui/FollowUs";
import { FOLLOW_US } from "@/constants/jobs";
import Link from "next/link";
import Container from "@/components/layout/Container";
import { FOOTER_COPY, SITE_BRAND } from "@/constants/site";

export default function Footer() {
  return (
    <footer className="dark relative mt-6 bg-surface pt-9 pb-6 text-text-secondary tab:pt-12 lap1:pt-16 desk:pt-20">
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 32"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-full -mb-px h-4 w-full fill-surface tab:h-5 lap1:h-7 desk:h-8"
      >
        <path d="M0 10 C400 58 515 -9 880 5 S1260 10 1440 1 V32 H0Z" />
      </svg>
      <Container>
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 tab:gap-8 lap1:grid-cols-[1.35fr_0.8fr_0.85fr_1.3fr] lap1:gap-6 lap2:gap-10 desk:gap-14">
          <div className="col-span-2 lap1:col-span-1 flex flex-col gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center lap1:min-h-8 font-heading text-xl tab:text-2xl font-extrabold tracking-tight text-text no-underline w-fit"
            >
              <span className="text-brand-accent">{SITE_BRAND.openTag}</span>
              <span>{SITE_BRAND.name}</span>
              <span className="text-brand-accent">{SITE_BRAND.closeTag}</span>
            </Link>
            <p className="text-[length:var(--fs-small)] leading-[var(--lh-small)] text-text-secondary max-w-prose">
              <span className="font-semibold text-text">
                {SITE_BRAND.footerFirst}
                {SITE_BRAND.footerSecond}
              </span>{" "}
              {SITE_BRAND.taglinePrefix}{" "}
              <span className="font-semibold text-text">
                {SITE_BRAND.taglineHighlightOne}
              </span>
              {SITE_BRAND.taglineMiddle}{" "}
              <span className="font-semibold text-text">
                {SITE_BRAND.taglineHighlightTwo}
              </span>{" "}
              {SITE_BRAND.taglineSuffix}
            </p>
          </div>

          {[
            { heading: FOOTER_COPY.categoriesHeading, links: FOOTER_COPY.categories },
            { heading: FOOTER_COPY.quickLinksHeading, links: FOOTER_COPY.quickLinks },
          ].map(({ heading, links }) => (
            <nav key={heading} aria-label={heading}>
              <h3 className="mb-3 text-base font-bold text-text tab:text-lg desk:text-xl">
                {heading}
              </h3>
              <ul className="m-0 list-none p-0">
                {links.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-11 items-center text-[length:var(--fs-small)] font-medium text-text-secondary no-underline transition-colors hover:text-primary lap1:min-h-9"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <section className="col-span-2 tab:max-w-sm lap1:col-span-1">
            <h3 className="mb-3 text-base font-bold text-text tab:text-lg desk:text-xl">
              {FOLLOW_US.title}
            </h3>
            <div className="rounded-lg border border-secondary/40 p-4 lap2:p-5">
              <div className="mb-5 flex items-center gap-3">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-8 shrink-0 fill-brand-accent">
                  <circle cx="5" cy="19" r="2.5" />
                  <path d="M3 3a18 18 0 0 1 18 18M3 10a11 11 0 0 1 11 11" fill="none" stroke="currentColor" strokeWidth="3" className="text-brand-accent" />
                </svg>
                <p className="text-sm leading-snug tab:text-base">
                  <strong className="block text-text">Daily job updates</strong>
                  Freshers &amp; internships
                </p>
              </div>
              <FooterSocialLinks />
            </div>
          </section>
        </div>

        <div className="mt-8 border-t border-secondary/40 pt-6 text-center text-[length:var(--fs-small)] lap1:mt-12 desk:mt-14">
          © {new Date().getFullYear()} {SITE_BRAND.copyrightSuffix}
        </div>
      </Container>
    </footer>
  );
}
