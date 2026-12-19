import type { Waypoint } from "@/components/map/city";
import { Bento } from "@/components/signal/bento";
import { Contact, Footer } from "@/components/signal/contact";
import { Experience } from "@/components/signal/experience";
import { Header } from "@/components/signal/header";
import { Hero } from "@/components/signal/hero";
import { Skills } from "@/components/signal/skills";
import { Toasts } from "@/components/signal/toasts";
import { Section, SectionHead } from "@/components/signal/ui";
import { Websites } from "@/components/signal/websites";
import { Wins } from "@/components/signal/wins";
import { Work } from "@/components/signal/work";
import {
  ACHIEVEMENTS,
  BUILDS,
  CONTACT_NOTE,
  CURRENT,
  EDUCATION,
  GITHUB_USER,
  ISA_COUNTRIES,
  JOURNEY,
  LEETCODE,
  ME_PHOTOS,
  PROFILE,
  PROJECTS,
  SITES,
  SKILL_LAYERS,
  SOCIALS,
  TRIPS,
} from "@/data/resume";
import { getContributions } from "@/lib/github";

// The route drawn on the "Now" map tile (map viewBox units), one stop per year.
const ROUTE: Waypoint[] = [
  { x: 780, y: 850, year: "2022", label: "Bennett University", side: "down" },
  { x: 905, y: 700, year: "2023", label: "First client site", side: "up" },
  { x: 1060, y: 610, year: "2024", label: "Amazon ML", side: "down" },
  { x: 1165, y: 452, year: "2025", label: "HERE intern", side: "up" },
  { x: 1320, y: 575, year: "2026", label: "Graduated", side: "down" },
  { x: 1390, y: 335, year: "2026", label: "SE II, HERE" },
];

export default async function Page() {
  const activity = await getContributions(GITHUB_USER);

  return (
    <Toasts>
      <Header name={PROFILE.name} email={PROFILE.email} resume={PROFILE.resume} socials={SOCIALS} />
      <main id="about" className="overflow-x-clip">
        <Hero
          profile={PROFILE}
          socials={SOCIALS}
          builds={BUILDS}
          intro="I build automation for map production at HERE, and websites and products for clients."
          proof={[
            "Software Engineer II at HERE Technologies",
            "BankXL: live SaaS with paying users",
            "90+ hours a month saved by automation",
            "20+ bank statement formats parsed",
            "9.15 CGPA",
            `${LEETCODE.rating}+ LeetCode rating · ${LEETCODE.solved}+ solved`,
          ]}
          photos={ME_PHOTOS}
          photoCaption="Off the clock"
        />

        <section className="relative pb-20 pt-6 md:pb-28 md:pt-8">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <Bento
              profile={PROFILE}
              trips={TRIPS}
              route={ROUTE}
              current={{ company: CURRENT.company, title: CURRENT.title, team: CURRENT.team, programs: CURRENT.programs }}
              education={EDUCATION}
              leetcode={LEETCODE}
              activity={activity}
              githubUser={GITHUB_USER}
            />
          </div>
        </section>

        <Section id="work">
          <SectionHead n="01" label="Work" title="Things I've shipped" note="Pick a project. BankXL is live, and you can try it right here." />
          <Work projects={PROJECTS} />
          <div className="mt-20">
            <p className="sg-label mb-6 text-m-mute">Websites I&apos;ve designed and built</p>
            <Websites sites={SITES} />
          </div>
        </Section>

        <Section id="experience">
          <SectionHead n="02" label="Experience" title="The road so far" note="From university to full time at HERE. Open any stop for the details." />
          <Experience stops={JOURNEY} isa={ISA_COUNTRIES} />
        </Section>

        <Section id="skills">
          <SectionHead n="03" label="Skills" title="What I work with" note="Hover any skill to see where I've used it." />
          <Skills layers={SKILL_LAYERS} />
        </Section>

        <Section id="achievements">
          <SectionHead n="04" label="Achievements" title="Along the way" />
          <Wins items={ACHIEVEMENTS} />
        </Section>

        <Section id="contact">
          <SectionHead n="05" label="Contact" title="Let's build something" />
          <Contact email={PROFILE.email} phone={PROFILE.phone} resume={PROFILE.resume} note={CONTACT_NOTE} socials={SOCIALS} />
        </Section>

        <Footer name={PROFILE.name} />
      </main>
    </Toasts>
  );
}
