import { siCss, siFigma, siGit, siGithub, siHtml5, siJavascript, siReact, siTypescript } from "simple-icons";

export interface Skill {
  name: string;
  link: string;
  /** SVG path (24x24, filled). */
  path: string;
}

// Feather-style "code" glyph for VS Code (the brand icon is not part of simple-icons).
const codeGlyph = "M8.3 6.3 2.600 12l5.700 5.700 1.400-1.400L5.400 12l4.300-4.300zM15.700 6.300l-1.400 1.400 4.300 4.300-4.300 4.300 1.400 1.400L21.400 12z";

export const skills: Skill[] = [
  { name: "HTML", link: "https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/HTML_basics", path: siHtml5.path },
  { name: "CSS", link: "https://developer.mozilla.org/en-US/docs/Learn/CSS/First_steps/What_is_CSS", path: siCss.path },
  { name: "JavaScript", link: "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/First_steps/What_is_JavaScript", path: siJavascript.path },
  { name: "TypeScript", link: "https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html", path: siTypescript.path },
  { name: "React", link: "https://react.dev/", path: siReact.path },
  { name: "VS Code", link: "https://code.visualstudio.com/docs/editor/whyvscode", path: codeGlyph },
  { name: "Git", link: "https://www.git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F", path: siGit.path },
  { name: "GitHub", link: "https://docs.github.com/en/get-started/start-your-journey/about-github-and-git", path: siGithub.path },
  { name: "Figma", link: "https://help.figma.com/hc/en-us/articles/14563969806359-What-is-Figma", path: siFigma.path },
];
