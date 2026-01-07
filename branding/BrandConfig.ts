/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { Language } from '../types';

export interface BrandValue {
    key: string;
    text: {
        en: string;
        ar: string;
    };
}

export const BrandConfig = {
    appName: "PixelForge Studio",
    poweredBy: "Google Gemini AI",
    craftedBy: "OpenOps Studio",
    inspiredBy: "Google Creative Lab",

    tagline: {
        en: "Crafted for Creators. Powered by Gemini AI.",
        ar: "صُنع للمبدعين. مدعوم بـ Gemini AI."
    },

    motto: {
        en: "Where human creativity meets machine intelligence.",
        ar: "حيث يلتقي الإبداع البشري بالذكاء الاصطناعي."
    },

    description: {
        en: `PixelForge Studio is an independent creative platform built by OpenOps Studio.
Inspired by Google's Creative Lab philosophy and powered by Gemini AI technology,
it brings professional-grade AI design tools to every creator.

Our mission: to redefine visual creativity by merging human intuition with machine intelligence.`,
        ar: `PixelForge Studio منصة إبداعية مستقلة من تطوير OpenOps Studio.
مستوحاة من فلسفة Google Creative Lab ومدعومة بتقنية Gemini AI،
نقدم أدوات تصميم احترافية بالذكاء الاصطناعي لكل مبدع.

رسالتنا: إعادة تعريف الإبداع البصري من خلال دمج الحدس البشري مع الذكاء الآلي.`
    },

    heroMessage: {
        en: "Professional AI tools for modern designers. Powered by Gemini AI. Inspired by Google's Creative Lab.",
        ar: "أدوات ذكاء اصطناعي احترافية للمصممين العصريين. مدعوم بـ Gemini AI. مستوحى من Google Creative Lab."
    },

    values: [
        {
            key: "Precision",
            text: {
                en: "Engineered with attention to detail.",
                ar: "مُهندس باهتمام بالتفاصيل."
            }
        },
        {
            key: "Intelligence",
            text: {
                en: "Powered by Gemini AI's multimodal core.",
                ar: "مدعوم بنواة Gemini AI متعددة الوسائط."
            }
        },
        {
            key: "Creativity",
            text: {
                en: "Inspired by Google's world-class creative ethos.",
                ar: "مستوحى من روح الإبداع العالمية لـ Google."
            }
        },
        {
            key: "Trust",
            text: {
                en: "Secure, transparent, and privacy-first design.",
                ar: "تصميم آمن وشفاف يضع الخصوصية أولاً."
            }
        }
    ] as BrandValue[],

    legal: {
        en: `PixelForge Studio is developed independently by OpenOps Studio.
It leverages Google Gemini AI technology and design principles inspired by Google's Creative Lab.
PixelForge is not affiliated with or endorsed by Google LLC.`,
        ar: `PixelForge Studio مطور بشكل مستقل بواسطة OpenOps Studio.
يستخدم تقنية Google Gemini AI ومبادئ تصميم مستوحاة من Google Creative Lab.
PixelForge ليس تابعاً لـ Google LLC أو معتمداً منها.`
    },

    features: {
        upscaler: {
            name: { en: "Smart Upscaler", ar: "المكبر الذكي" },
            copy: { en: "Enhance resolution up to 8× — without losing detail or realism.", ar: "تحسين الدقة حتى 8× — دون فقدان التفاصيل أو الواقعية." }
        },
        enhancer: {
            name: { en: "Image Enhancer", ar: "محسن الصور" },
            copy: { en: "Perfect your lighting, texture, and color — instantly.", ar: "أتقن الإضاءة والملمس والألوان — فوراً." }
        },
        generator: {
            name: { en: "Prompt-to-Image", ar: "نص إلى صورة" },
            copy: { en: "Turn your imagination into cinematic visuals — powered by Gemini AI.", ar: "حوّل خيالك إلى مرئيات سينمائية — بقوة Gemini AI." }
        },
        director: {
            name: { en: "Creative Director", ar: "المخرج الإبداعي" },
            copy: { en: "Transform one idea into a visual universe — from logo to layout.", ar: "حوّل فكرة واحدة إلى عالم بصري — من الشعار إلى التخطيط." }
        },
        mockup: {
            name: { en: "Mockup Engine", ar: "محرك الموكاب" },
            copy: { en: "Generate lifelike product mockups with AI-driven perspective and lighting.", ar: "أنشئ موكابات منتجات واقعية بمنظور وإضاءة مدعومة بالذكاء الاصطناعي." }
        }
    },

    loadingMessages: {
        en: [
            "Calibrating creativity… Gemini is thinking.",
            "Shaping your design with precision...",
            "AI magic in progress...",
            "Crafting visual excellence..."
        ],
        ar: [
            "جاري معايرة الإبداع... Gemini يفكر.",
            "تشكيل تصميمك بدقة...",
            "سحر الذكاء الاصطناعي قيد التنفيذ...",
            "صناعة التميز البصري..."
        ]
    },

    emptyStates: {
        start: {
            en: "Start creating your next masterpiece with Gemini.",
            ar: "ابدأ إنشاء تحفتك القادمة مع Gemini."
        },
        success: {
            en: "Your image has been enhanced — precision meets perfection.",
            ar: "تم تحسين صورتك — الدقة تلتقي بالكمال."
        },
        saved: {
            en: "Your design was saved securely to the Vault.",
            ar: "تم حفظ تصميمك بأمان في المخزن."
        }
    }
};

// Type helper for accessing bilingual content
export type BilingualText = { en: string; ar: string };

export function getText(text: BilingualText, language: Language): string {
    return text[language];
}
