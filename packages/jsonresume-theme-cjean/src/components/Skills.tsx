import type { JSX } from "@vincle/core";

import { t } from "../lib/i18n.js";
import type { Resume } from "../schema.js";
import Section from "./Section.js";

interface SkillsProps extends JSX.HTMLAttributes {
  skills: Resume["skills"];
}

export default function Skills({ skills, ...props }: SkillsProps) {
  if (!skills || skills.length === 0) return null;

  return (
    <Section sectionId="skills" name={t("skills")} {...props}>
      <dl>
        {skills.map((skill) => (
          <div className="mb-4 break-inside-avoid" key={skill.name}>
            <dt className="text-xl font-bold tracking-tight text-gray-900">
              {skill.name}
            </dt>
            <dd>
              <ul className="my-3 flex flex-wrap gap-2 leading-8">
                {skill.keywords?.map((keyword) => (
                  <li className="badge" key={keyword}>
                    {keyword}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
