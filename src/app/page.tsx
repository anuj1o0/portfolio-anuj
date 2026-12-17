import { Achievements } from "@/components/studio/achievements";
import { GitHubActivity } from "@/components/studio/activity";
import { ContactCard, FooterLine } from "@/components/studio/contact";
import { Dock, TopBar } from "@/components/studio/dock";
import { ExperienceStory } from "@/components/studio/experience";
import { Ide } from "@/components/studio/ide";
import { DynamicIsland } from "@/components/studio/island";
import { Block, PortfolioHead } from "@/components/studio/primitives";
import { ProfileBento } from "@/components/studio/profile";
import { ProjectGrid } from "@/components/studio/projects";
import { Websites } from "@/components/studio/websites";
import {
  ACHIEVEMENTS,
  CONTACT_NOTE,
  CURRENT,
  EDUCATION,
  FLAPS,
  GITHUB_USER,
  IDE_FILES,
  LEETCODE,
  PROFILE,
  PROJECTS,
  ROLES,
  SITES,
  SOCIALS,
  TERMINAL,
} from "@/data/resume";
import { getContributions } from "@/lib/github";

export default async function Page() {
  const activity = await getContributions(GITHUB_USER);

  return (
    <main className="font-satoshi min-h-screen bg-s-bg font-medium text-s-fg antialiased">
      <DynamicIsland />
      <TopBar name={PROFILE.name} location={PROFILE.location} timeZone={PROFILE.timeZone} tzLabel={PROFILE.tzLabel} />

      <section id="about" className="scroll-mt-6 pb-10 pt-8 md:pt-10">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <ProfileBento profile={PROFILE} socials={SOCIALS} flaps={FLAPS} current={CURRENT} education={EDUCATION} leetcode={LEETCODE} />
        </div>
      </section>

      <Block id="work">
        <PortfolioHead index="01" label="Projects" title="Selected projects" note="Open a project to read the full case study." />
        <ProjectGrid projects={PROJECTS} />
      </Block>

      <Block id="websites">
        <PortfolioHead
          index="02"
          label="Websites"
          title="Websites I've built"
          note="Sites I've designed and built, for my own products and as concepts. Hover the stack to fan it out."
        />
        <Websites sites={SITES} />
      </Block>

      <Block id="experience">
        <PortfolioHead index="03" label="Experience" title="Where I've worked" note="Engineering roles first, then freelance work." />
        <ExperienceStory roles={ROLES} />
      </Block>

      <Block id="skills">
        <PortfolioHead index="04" label="Skills" title="Skills and tools" note="Open a file in the editor to look around." />
        <Ide files={IDE_FILES} terminal={TERMINAL} />
        {activity && activity.days.length > 0 && <GitHubActivity days={activity.days} total={activity.total} user={GITHUB_USER} />}
      </Block>

      <Block id="achievements">
        <PortfolioHead index="05" label="Achievements" title="Achievements" />
        <Achievements items={ACHIEVEMENTS} />
      </Block>

      <Block id="contact">
        <PortfolioHead index="06" label="Contact" title="Get in touch" />
        <ContactCard email={PROFILE.email} phone={PROFILE.phone} note={CONTACT_NOTE} socials={SOCIALS} />
      </Block>

      <FooterLine name={PROFILE.name} />
      <Dock socials={SOCIALS} email={PROFILE.email} resume={PROFILE.resume} />
    </main>
  );
}
