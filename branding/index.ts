/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

// Branding Module - PixelForge Studio
// Re-exports all branding components for clean imports

export { BrandConfig, getText } from './BrandConfig';
export type { BrandValue, BilingualText } from './BrandConfig';

export {
    getBrandMessage,
    getTagline,
    getMotto,
    getLegalDisclaimer,
    getRandomLoadingMessage
} from './BrandMessagingSystem';
export type { BrandMessageType } from './BrandMessagingSystem';

export { BrandFooter } from './BrandFooter';
export { AboutDialog } from './AboutDialog';
export { SplashBranding } from './SplashBranding';
export { LegalDisclaimer } from './LegalDisclaimer';
