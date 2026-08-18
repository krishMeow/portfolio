import siteConfig from "@/lib/siteConfig";
import Reveal from "@/components/common/Reveal";
import styles from "./Contact.module.css";

export default function Contact() {
  const { kicker, heading, copy, email, phone, phoneDisplay, location, socials } =
    siteConfig.contact;
  const year = new Date().getFullYear();

  return (
    <section className={styles.section} id="contact">
      <div className={styles.inner}>
        <Reveal as="p" className={styles.kicker}>
          {kicker}
        </Reveal>

        <Reveal as="h2" className={styles.heading} delay={0.05}>
          {heading}
        </Reveal>

        <Reveal as="p" className={styles.copy} delay={0.1}>
          {copy}
        </Reveal>

        <div className={styles.contactLinks}>
          {email && (
            <Reveal delay={0.15}>
              <a className={styles.contactCard} href={`mailto:${email}`}>
                <div className={styles.contactIcon}>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <path
                      d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M22 6l-10 7L2 6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className={styles.contactInfo}>
                  <span className={styles.contactType}>Email</span>
                  <span className={styles.contactValue}>{email}</span>
                </div>
                <svg
                  className={styles.arrow}
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  aria-hidden="true"
                >
                  <path
                    d="M7 17L17 7M9 7h8v8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </Reveal>
          )}

          {phone && (
            <Reveal delay={0.2}>
              <a className={styles.contactCard} href={`tel:${phone}`}>
                <div className={styles.contactIcon}>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <path
                      d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className={styles.contactInfo}>
                  <span className={styles.contactType}>Phone</span>
                  <span className={styles.contactValue}>{phoneDisplay || phone}</span>
                </div>
                <svg
                  className={styles.arrow}
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  aria-hidden="true"
                >
                  <path
                    d="M7 17L17 7M9 7h8v8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </Reveal>
          )}
        </div>

        <footer className={styles.footer}>
          <span className={styles.copyright}>
            © {year} {siteConfig.firstName} {siteConfig.lastName}. Built with Next.js & Three.js.
          </span>
          <nav className={styles.socials} aria-label="Social links">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                className={styles.social}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.label}
              </a>
            ))}
          </nav>
        </footer>
      </div>
    </section>
  );
}
