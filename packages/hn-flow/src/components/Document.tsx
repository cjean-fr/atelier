import type { Section } from "../lib/hn";
import { raw, type JSX } from "@vincle/core";

const HN = "https://news.ycombinator.com";
// The sections the Firebase API can list; the other links of the original lead to the real site.
const link = (
  section: Section | undefined,
  name: Section,
  label: string = name,
) =>
  section === name ? (
    <a class="topsel" href={`/${name}`}>
      {label}
    </a>
  ) : (
    <a href={`/${name}`}>{label}</a>
  );

export function Document({
  title,
  section,
  children,
}: {
  title?: string;
  section?: Section;
  children: JSX.Element;
}) {
  return (
    <>
      {raw("<!DOCTYPE html>\n")}
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          {title && <title>{title}</title>}
          <link rel="icon" href="/y18.svg" />
          <link rel="stylesheet" href="/style.css" />
          <script src="/replies.js" defer></script>
        </head>
        <body>
          <center>
            <table id="hnmain" border={0} cellpadding={0} cellspacing={0}>
              <tbody>
                <tr>
                  <td class="bar">
                    <table class="barin" cellpadding={0} cellspacing={0}>
                      <tbody>
                        <tr>
                          <td class="logocell">
                            <a href="/" aria-label="Hacker News">
                              <img
                                src="/y18.svg"
                                width="18"
                                height="18"
                                alt="Y"
                              />
                            </a>
                          </td>
                          <td class="navcell">
                            <span class="pagetop">
                              <b class="hnname">
                                <a href="/">Hacker News</a>
                              </b>
                              {link(section, "newest", "new")} |{" "}
                              <a href={`${HN}/front`}>past</a> |{" "}
                              <a href={`${HN}/newcomments`}>comments</a> |{" "}
                              {link(section, "ask")} | {link(section, "show")} |{" "}
                              {link(section, "jobs")} |{" "}
                              <a href={`${HN}/submit`}>submit</a>
                            </span>
                          </td>
                          <td class="logincell">
                            <span class="pagetop">
                              <a href={`${HN}/login`}>login</a>
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
                <tr class="gap"></tr>
                <tr id="bigbox">
                  <td>{children}</td>
                </tr>
                <tr>
                  <td>
                    <div class="rule"></div>
                    <br />
                    <center>
                      <span class="yclinks">
                        <a href={`${HN}/newsguidelines.html`}>Guidelines</a> |{" "}
                        <a href={`${HN}/newsfaq.html`}>FAQ</a> |{" "}
                        <a href={`${HN}/lists`}>Lists</a> |{" "}
                        <a href="https://github.com/HackerNews/API">API</a> |{" "}
                        <a href={`${HN}/security.html`}>Security</a> |{" "}
                        <a href="https://www.ycombinator.com/legal/">Legal</a> |{" "}
                        <a href="https://vincle.cjean.fr">
                          Built with Vincle Flow
                        </a>
                      </span>
                      <br />
                      <br />
                      <span class="yclinks">
                        Live from the public HN API, streamed with Vincle Flow.
                        Unofficial clone, for a test.
                      </span>
                    </center>
                  </td>
                </tr>
              </tbody>
            </table>
          </center>
        </body>
      </html>
    </>
  );
}
