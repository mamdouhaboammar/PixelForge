/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { BrandConfig, getText } from "./BrandConfig";
import { Language } from "../types";

export type BrandMessageType = "hero" | "footer" | "about" | "splash" | "loading";

export function getBrandMessage(type: BrandMessageType, language: Language): string {
    switch (type) {
        case "hero":
            return getText(BrandConfig.heroMessage, language);
        case "footer":
            return language === 'en'
                ? `⚙️ Powered by ${BrandConfig.poweredBy} · 🎨 Crafted by ${BrandConfig.craftedBy}`
                : `⚙️ مدعوم بـ ${BrandConfig.poweredBy} · 🎨 صُنع بواسطة ${BrandConfig.craftedBy}`;
        case "about":
            return getText(BrandConfig.description, language);
        case "splash":
            return `${BrandConfig.appName} — ${getText(BrandConfig.motto, language)}`;
        case "loading":
            const messages = BrandConfig.loadingMessages[language];
            return messages[Math.floor(Math.random() * messages.length)];
        default:
            return "";
    }
}

export function getTagline(language: Language): string {
    return getText(BrandConfig.tagline, language);
}

export function getMotto(language: Language): string {
    return getText(BrandConfig.motto, language);
}

export function getLegalDisclaimer(language: Language): string {
    return getText(BrandConfig.legal, language);
}

export function getRandomLoadingMessage(language: Language): string {
    const messages = BrandConfig.loadingMessages[language];
    return messages[Math.floor(Math.random() * messages.length)];
}
