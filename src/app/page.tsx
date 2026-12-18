import { BankXLFeature } from "@/components/map/bankxl";
import type { Waypoint } from "@/components/map/city";
import { Arrival, Contact } from "@/components/map/contact";
import { Drive, RoadBanner } from "@/components/map/drive";
import { Hero } from "@/components/map/hero";
import { SkillLayers } from "@/components/map/layers";
import { NavBar } from "@/components/map/navbar";
import { Places } from "@/components/map/places";
import { CommitTraffic, Gantry } from "@/components/map/signs";
import { Toaster } from "@/components/map/toast";
import { Section, SectionHead } from "@/components/map/ui";
import { Websites } from "@/components/map/websites";
import {
  ACHIEVEMENTS,
  CONTACT_NOTE,
  DIRECTIONS,
  GITHUB_USER,
  ISA_COUNTRIES,
  JOURNEY,
  PROFILE,
  PROJECTS,
  SITES,
  SKILL_LAYERS,
  SOCIALS,
} from "@/data/resume";
import { getContributions } from "@/lib/github";

// The hero map's route, one waypoint per stop on the journey (viewBox units).
const ROUTE: Waypoint[] = [
  { x: 780, y: 850, year: "2022", label: "Bennett University", side: "down" },
  { x: 905, y: 700, year: "2023", label: "First client site", side: "up" },
  { x: 1060, y: 610, year: "2024", label: "Amazon ML", side: "down" },
  { x: 1165, y: 452, year: "2025", label: "HERE intern", side: "up" },
  { x: 1320, y: 575, year: "2026", label: "Graduated", side: "down" },
  { x: 1390, y: 335, year: "2026", label: "SE II, HERE" },
];

const READOUTS = [
  { value: "90+ hrs", label: "saved a month at HERE" },
  { value: "650+", label: "LeetCode problems" },
  { value: "9.15", label: "CGPA, B.Tech" },
];

export default async function Page() {
  const activity = await getContributions(GITHUB_USER);
  const [bankxl, ...others] = PROJECTS;
  const road = JOURNEY.map((s) => `${s.place.toUpperCase()} ${s.date.slice(-4)}`).join("   ·   ");

  return (
    <>
      <NavBar name={PROFILE.name} email={PROFILE.email} resume={PROFILE.resume} socials={SOCIALS} />
      <main className="overflow-x-clip">
        <Hero profile={PROFILE} socials={SOCIALS} directions={DIRECTIONS} points={ROUTE} readouts={READOUTS} />

        <Section id="work">
          <SectionHead n="01" label="Projects" title="Places I've built." note="Products and experiments, from a live SaaS to a facial emotion model." />
          <BankXLFeature project={bankxl} />
          <Places projects={others} />
        </Section>

        <Section id="websites" className="bg-m-raise/50">
          <SectionHead n="02" label="Street view" title="Websites I've built." note="Hover a window to scroll the whole page." />
          <Websites sites={SITES} />
        </Section>

        <Section id="journey">
          <SectionHead n="03" label="Journey" title="The drive so far." note="From my first year at university to full time at HERE. Scroll to drive." />
          <RoadBanner text={road} />
          <div className="mt-12">
            <Drive stops={JOURNEY} isa={ISA_COUNTRIES} />
          </div>
        </Section>

        <Section id="skills" className="bg-m-raise/50">
          <SectionHead n="04" label="Skills" title="Map layers." note="What I work with, grouped by district. Switch layers off to focus." />
          <SkillLayers layers={SKILL_LAYERS} />
          {activity && activity.days.length > 0 && <CommitTraffic days={activity.days} total={activity.total} user={GITHUB_USER} />}
        </Section>

        <Section id="achievements">
          <SectionHead n="05" label="Achievements" title="Signs along the way." />
          <Gantry items={ACHIEVEMENTS} />
        </Section>

        <Section id="contact" className="bg-m-raise/50">
          <SectionHead n="06" label="Contact" title="Where to next?" />
          <Contact
            email={PROFILE.email}
            phone={PROFILE.phone}
            resume={PROFILE.resume}
            note={CONTACT_NOTE}
            socials={SOCIALS}
            name={PROFILE.name}
            city={PROFILE.location}
          />
        </Section>

        <Arrival name={PROFILE.name} />
      </main>
      <Toaster />
    </>
  );
}
