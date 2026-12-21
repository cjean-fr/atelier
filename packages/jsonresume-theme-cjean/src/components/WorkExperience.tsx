import type { JSX } from "@vincle/core";

import { t } from "../lib/i18n.js";
import { type Resume } from "../schema.js";
import Period from "./Period.js";
import Section from "./Section.js";

interface WorkExperienceProps extends JSX.HTMLAttributes {
  works: Resume["work"];
  showLogos?: boolean;
}

export default function WorkExperience({
  works,
  showLogos,
}: WorkExperienceProps) {
  if (!works || works.length === 0) return null;

  return (
    <Section sectionId="work" name={t("work_experience")}>
      <ol className="timeline" reversed>
        {works.map((work) => (
          <li className="timeline-item" key={work.name + work.startDate}>
            <article className="group">
              <div className="flex items-start gap-4">
                {showLogos && (
                  <div className="mt-1 shrink-0">
                    {work.logo ? (
                      <img
                        src={work.logo}
                        alt=""
                        width="48"
                        height="48"
                        className="h-12 w-12 rounded-lg object-contain"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 font-bold text-gray-400 uppercase select-none">
                        {work.name?.charAt(0)}
                      </div>
                    )}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="grid grid-cols-1 gap-x-4 md:grid-cols-[1fr_auto] print:grid-cols-[minmax(0,1fr)_auto]">
                    <div className="min-w-0">
                      <header>
                        <h3 className="truncate text-xl font-bold tracking-tight text-gray-900 md:whitespace-normal print:whitespace-normal">
                          {work.position}
                        </h3>
                      </header>

                      <div className="mt-1 text-gray-600">
                        {work.url ? (
                          <a
                            href={work.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            translate="no"
                            className="hover:text-primary font-medium text-gray-700 underline-offset-4 transition-colors hover:underline"
                          >
                            {work.name}
                          </a>
                        ) : (
                          <span
                            translate="no"
                            className="font-medium text-gray-700"
                          >
                            {work.name}
                          </span>
                        )}
                        {work.description && (
                          <span className="ml-2 text-sm text-gray-500">
                            - {work.description}
                          </span>
                        )}
                      </div>
                    </div>

                    <Period
                      startDate={work.startDate}
                      endDate={work.endDate}
                      format="month"
                      className="mt-1 flex shrink-0 text-sm text-gray-500 capitalize md:mt-1.5 md:items-start md:text-right print:mt-1 print:justify-self-end print:text-right print:whitespace-nowrap"
                    />
                  </div>
                </div>
              </div>

              {work.summary && (
                <p className="mt-3 text-sm leading-relaxed text-pretty text-gray-600">
                  {work.summary}
                </p>
              )}

              <ul className="bullet-list">
                {work.highlights?.map((highlight: string) => (
                  <li className="bullet-item" key={highlight}>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </article>
          </li>
        ))}
      </ol>
    </Section>
  );
}
