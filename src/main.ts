// Entry point: loads the fonts and styles, then starts every module once.
import "@fontsource-variable/nunito";
// Styles: the order is the cascade order (tokens, base, components, layout, features, effects).
import "./styles/themes/theme.css";
import "./styles/base/base.css";
import "./styles/components/glass.css";
import "./styles/features/background.css";
import "./styles/base/motion.css";
import "./styles/base/scrollbars.css";
import "./styles/layout/header.css";
import "./styles/components/cards.css";
import "./styles/components/popup.css";
import "./styles/features/about.css";
import "./styles/features/timeline.css";
import "./styles/features/documents.css";
import "./styles/features/skills.css";
import "./styles/features/contact.css";
import "./styles/components/effects.css";
import "./styles/features/scenery.css";

import { setupBackground } from "./ts/features/background/background";
import { reveal } from "./ts/ui/reveal";
import { setupAbout } from "./ts/features/about/about";
import { setupContact } from "./ts/features/contact/contact";
import { initI18n } from "./i18n";
import { setupNav } from "./ts/features/nav/nav";
import { setupProjects } from "./ts/features/projects/projects";
import { setupProjectPopup } from "./ts/features/projects/popup";
import { setupTheme } from "./ts/ui/theme";
import { setupLangButton } from "./ts/ui/langButton";
import { setupRipple } from "./ts/ui/ripple";

initI18n();
setupTheme();
setupProjectPopup();
setupAbout();
setupProjects();
setupNav();
setupBackground();
reveal();
setupContact();

setupLangButton();
setupRipple();
