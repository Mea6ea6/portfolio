// Entry point: loads the styles (the order is the cascade order) and starts every module once.
import "@fontsource-variable/nunito";
import "./styles/theme.css";
import "./styles/base.css";
import "./styles/header.css";
import "./styles/cards.css";
import "./styles/popup.css";
import "./styles/sections.css";
import "./styles/effects.css";
import "./styles/scenery.css";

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
