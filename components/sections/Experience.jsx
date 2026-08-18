import siteConfig from "@/lib/siteConfig";
import Reveal from "@/components/common/Reveal";
import styles from "./Experience.module.css";

export default function Experience() {
  const { kicker, heading, roles } = siteConfig.experience;

  return (
    <section className={styles.section} id="experience">
      <div className={styles.inner}>
        <div className={styles.head}>
          <Reveal as="p" className={styles.kicker}>
            {kicker}
          </Reveal>
          <Reveal as="h2" className={styles.heading} delay={0.05}>
            {heading}
          </Reveal>
        </div>

        <div className={styles.timeline}>
          {roles.map((item, idx) => (
            <Reveal
              as="div"
              className={styles.item}
              key={item.company}
              delay={idx * 0.1}
              style={{ "--accent": item.accent }}
            >
              <div className={styles.dotWrap}>
                <span className={styles.dot} />
                {idx < roles.length - 1 && <span className={styles.line} />}
              </div>

              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <div>
                    <h3 className={styles.roleTitle}>{item.role}</h3>
                    <h4 className={styles.companyName}>{item.company}</h4>
                  </div>
                  <div className={styles.meta}>
                    <span className={styles.period}>{item.period}</span>
                    {item.location && (
                      <span className={styles.location}>{item.location}</span>
                    )}
                  </div>
                </div>

                <ul className={styles.points}>
                  {item.points.map((pt, pIdx) => (
                    <li key={pIdx} className={styles.point}>
                      {pt}
                    </li>
                  ))}
                </ul>

                {item.skills?.length ? (
                  <div className={styles.skills}>
                    {item.skills.map((skill) => (
                      <span key={skill} className={styles.skillBadge}>
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : null}

                <span className={styles.cardGlow} aria-hidden="true" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
