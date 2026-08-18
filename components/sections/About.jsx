import siteConfig from "@/lib/siteConfig";
import Reveal from "@/components/common/Reveal";
import styles from "./About.module.css";

// Render *word* as a warm accent span.
function renderAccents(text) {
  return text.split(/(\*[^*]+\*)/g).map((chunk, i) => {
    if (chunk.startsWith("*") && chunk.endsWith("*")) {
      return (
        <span className={styles.accent} key={i}>
          {chunk.slice(1, -1)}
        </span>
      );
    }
    return chunk;
  });
}

export default function About() {
  const { kicker, statement, paragraphs, stats, education } = siteConfig.about;

  return (
    <section className={styles.section} id="about">
      <div className={styles.inner}>
        <Reveal as="p" className={styles.kicker}>
          {kicker}
        </Reveal>

        <Reveal as="h2" className={styles.statement} delay={0.05}>
          {renderAccents(statement)}
        </Reveal>

        <div className={styles.body}>
          <div className={styles.paras}>
            {paragraphs.map((p, i) => (
              <Reveal as="p" className={styles.para} key={i} delay={0.05 * i}>
                {p}
              </Reveal>
            ))}
          </div>

          <div className={styles.stats}>
            {stats.map((s, i) => (
              <Reveal className={styles.stat} key={s.label} delay={0.08 * i}>
                <span className={styles.statValue}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
              </Reveal>
            ))}
          </div>
        </div>

        {education?.length ? (
          <div className={styles.educationBlock}>
            <Reveal as="h3" className={styles.eduHeading} delay={0.1}>
              Education
            </Reveal>
            <div className={styles.eduGrid}>
              {education.map((edu, i) => (
                <Reveal
                  key={edu.degree}
                  className={styles.eduCard}
                  delay={0.12 * (i + 1)}
                >
                  <div className={styles.eduIcon}>
                    <svg
                      viewBox="0 0 24 24"
                      width="22"
                      height="22"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                  <div className={styles.eduInfo}>
                    <h4 className={styles.eduDegree}>{edu.degree}</h4>
                    <p className={styles.eduInst}>{edu.institution}</p>
                    {edu.location && (
                      <span className={styles.eduLoc}>{edu.location}</span>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
