/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ToolConfig } from './types';
import { Sparkles, Zap, Image as ImageIcon, Type, LayoutTemplate, Box, Pentagon, Presentation, Workflow } from 'lucide-react';

export const TOOLS: ToolConfig[] = [
  {
    id: 'mockups-spaces',
    nameEn: 'Mockups Spaces',
    nameAr: 'مساحات الموكاب',
    descriptionEn: 'Professional node-based mockup generation workspace.',
    descriptionAr: 'مساحة عمل احترافية لتوليد الموكاب بنظام العقد.',
    icon: 'Workflow',
    promptTemplate: '',
    requiresInputImage: false,
  },
  {
    id: 'icon-smith',
    nameEn: 'IconSmith AI',
    nameAr: 'IconSmith AI',
    descriptionEn: 'Generate production-ready SVG icons with AI',
    descriptionAr: 'توليد أيقونات SVG جاهزة للإنتاج بالذكاء الاصطناعي',
    icon: 'Pentagon',
    promptTemplate: '',
    requiresInputImage: false,
  },
  {
    id: 'slide-smith',
    nameEn: 'SlideSmith',
    nameAr: 'SlideSmith',
    descriptionEn: 'Transform plain text into designed slides with AI',
    descriptionAr: 'حوّل النص العادي إلى سلايدات مصممة بالذكاء الاصطناعي',
    icon: 'Presentation',
    promptTemplate: '',
    requiresInputImage: false,
  },
  {
    id: 'upscale',
    nameEn: 'Smart Upscaler 3.0',
    nameAr: 'مكبر ذكي 3.0',
    descriptionEn: 'Professional grade upscaling with AI quality analysis and artifact suppression.',
    descriptionAr: 'تكبير احترافي مع تحليل جودة ذكي ومنع التشوهات.',
    icon: 'Zap',
    promptTemplate: "Generate a high-resolution, highly detailed version of this image. Maintain the exact composition, colors, and content, but significantly increase sharpness and texture quality. The output should look like a 4k professional photo.",
    requiresInputImage: true,
  },
  {
    id: 'enhance',
    nameEn: 'Image Enhancer',
    nameAr: 'محسن الصور',
    descriptionEn: 'Fix lighting, color balance, and texture instantly.',
    descriptionAr: 'تحسين الإضاءة وتوازن الألوان والملمس فورياً.',
    icon: 'Sparkles',
    promptTemplate: "Enhance this image. Improve the lighting to be more natural, balance the colors to be vivid yet realistic, and refine the textures. Keep the original composition exactly as is.",
    requiresInputImage: true,
  },
  {
    id: 'concept-expander',
    nameEn: 'Creative Director',
    nameAr: 'المخرج الإبداعي',
    descriptionEn: 'AI-powered Moodboard & Storyboard generator for brands.',
    descriptionAr: 'مولد لوحات الإلهام والقصص المصورة المدعوم بالذكاء الاصطناعي.',
    icon: 'LayoutTemplate',
    promptTemplate: "", // Handled by specialized service
    requiresInputImage: false,
  },
  {
    id: 'reference',
    nameEn: 'Reference Generator',
    nameAr: 'مولد المراجع',
    descriptionEn: 'Create creative variations based on an input image style.',
    descriptionAr: 'إنشاء تنويعات إبداعية بناءً على نمط الصورة المدخلة.',
    icon: 'ImageIcon',
    promptTemplate: "Generate a creative variation of this reference image. Keep the main subject and style but introduce new artistic elements, lighting, or perspective. Make it look professional and aesthetic.",
    requiresInputImage: true,
  },
  {
    id: 'generate',
    nameEn: 'Prompt to Image',
    nameAr: 'نص إلى صورة',
    descriptionEn: 'Turn your text descriptions into stunning visuals.',
    descriptionAr: 'حول وصفك النصي إلى صور بصرية مذهلة.',
    icon: 'Type',
    promptTemplate: "", // User provided
    requiresInputImage: false,
  },
];

export const UI_TEXT = {
  en: {
    uploadTitle: "Upload Image",
    uploadDesc: "Drag & drop or click to upload (JPG, PNG)",
    generate: "Generate",
    processing: "Processing with Gemini 3 Pro...",
    download: "Download",
    compare: "Compare",
    history: "History",
    back: "Back to Dashboard",
    promptPlaceholder: "Describe the image you want to create...",
    errorGeneric: "Something went wrong. Please try again.",
    tryExample: "Try example",
  },
  ar: {
    uploadTitle: "رفع صورة",
    uploadDesc: "سحب وإفلات أو اضغط للرفع (JPG, PNG)",
    generate: "إنشاء",
    processing: "جاري المعالجة عبر Gemini 3 Pro...",
    download: "تحميل",
    compare: "مقارنة",
    history: "المحفوظات",
    back: "العودة للرئيسية",
    promptPlaceholder: "وصف الصورة التي تريد إنشاءها...",
    errorGeneric: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
    tryExample: "جرب مثال",
  }
};

export const HELP_TEXT = {
  en: {
    // Upscaler
    upscale_analyze: "Scans your image to detect noise, blur, and compression. We use this to auto-tune the upscale settings.",
    upscale_scale: "Target Resolution.\n• 2x: Fast, good for web.\n• 4x: High quality, good for print.\n• 8x: Ultra high, best for large formats.",
    upscale_preset: "Helps the AI understand what textures to generate.\n• Universal: Balanced approach.\n• Photo: Preserves skin/grain.\n• UI/Text: Keeps lines sharp.",
    upscale_artifact: "Smart filter that removes JPEG blockiness and 'ringing' artifacts around edges.",

    // Enhancer
    enhance_analyze: "AI detects scene type (e.g., Portrait, Landscape) and lighting flaws to suggest an auto-fix.",
    enhance_exposure: "Controls overall image brightness. Increase to brighten dark photos.",
    enhance_contrast: "Difference between light and dark areas. Higher contrast creates a 'punchier' look.",
    enhance_temp: "Adjusts warmth. Positive for Golden Hour feel, negative for cool/blue tones.",
    enhance_clarity: "Enhances mid-tone contrast to bring out texture and structure without affecting overall brightness.",
    enhance_vibrance: "Smart saturation. Boosts muted colors while protecting skin tones from becoming too orange.",
    enhance_style_ref: "Upload an image (e.g., a movie screenshot) to copy its color grading and mood to your photo.",

    // Prompt/Generator
    prompt_engine: "The core text input. Be descriptive about subject, lighting, and style.",
    prompt_optimize: "Uses Gemini 3 Pro to rewrite your simple prompt into a professional creative brief with camera angles and lighting.",
    mixlab_fusion: "Advanced blending. Upload images to guide the AI:\n• Style: Copy colors/brushwork.\n• Structure: Keep the layout/shapes.\n• Content: Keep the main subject.",
    mixlab_weight: "How much of the reference image influences the final result (0-100%).",

    // Director
    director_brief: "Describe your project goal (e.g., 'Coffee Brand Identity'). AI will generate a structured plan.",
    director_mode: "• Moodboard: Generates textures, palettes, and lifestyle shots.\n• Storyboard: Generates sequential frames for video/film.",

    // Reference
    ref_creativity: "Higher values allow the AI to deviate more from the original image structure.",
    ref_style_inf: "How strictly to follow the artistic style of the input image.",

    // Mockup
    mockup_preset: "Choose a target object preset to auto-configure the scene.",
  },
  ar: {
    // Upscaler
    upscale_analyze: "يفحص صورتك لاكتشاف الضوضاء والتشويش. نستخدم هذا لضبط إعدادات التكبير تلقائيًا.",
    upscale_scale: "الدقة المستهدفة.\n• 2x: سريع، جيد للويب.\n• 4x: جودة عالية، جيد للطباعة.\n• 8x: دقة فائقة، للأحجام الكبيرة.",
    upscale_preset: "يساعد الذكاء الاصطناعي على فهم الأنسجة.\n• عام: متوازن.\n• صور: يحافظ على البشرة.\n• نصوص: يحافظ على حدة الخطوط.",
    upscale_artifact: "فلتر ذكي يزيل تشوهات الـ JPEG والحواف المكسرة.",

    // Enhancer
    enhance_analyze: "يكتشف الـ AI نوع المشهد (بورتريه، طبيعة) وعيوب الإضاءة لاقتراح إصلاح تلقائي.",
    enhance_exposure: "يتحكم في سطوع الصورة العام.",
    enhance_contrast: "الفرق بين المناطق الفاتحة والداكنة. تباين أعلى يعطي مظهرًا أقوى.",
    enhance_temp: "يعدل دفء الصورة. موجب للألوان الذهبية، سالب للألوان الباردة.",
    enhance_clarity: "يعزز تباين النغمات المتوسطة لإبراز التفاصيل والملامس.",
    enhance_vibrance: "تشبع ذكي. يعزز الألوان الباهتة مع حماية لون البشرة.",
    enhance_style_ref: "ارفع صورة (مثلاً لقطة فيلم) لنسخ تدرج ألوانها وجوها إلى صورتك.",

    // Prompt/Generator
    prompt_engine: "وصف الصورة. كن دقيقاً حول الموضوع والإضاءة.",
    prompt_optimize: "يستخدم Gemini 3 Pro لإعادة كتابة وصفك البسيط إلى ملخص إبداعي احترافي.",
    mixlab_fusion: "دمج متقدم. ارفع صوراً لتوجيه الـ AI:\n• النمط: لنسخ الألوان.\n• الهيكل: للحفاظ على التخطيط.\n• المحتوى: للحفاظ على العنصر الأساسي.",
    mixlab_weight: "مدى تأثير هذه الصورة المرجعية على النتيجة النهائية (0-100%).",

    // Director
    director_brief: "صف هدف مشروعك (مثلاً: هوية بصرية لمقهى). سيقوم الـ AI بإنشاء خطة منظمة.",
    director_mode: "• Moodboard: يولد أنسجة وألوان.\n• Storyboard: يولد مشاهد متسلسلة للفيديو.",

    // Reference
    ref_creativity: "القيم الأعلى تسمح للـ AI بالخروج عن هيكل الصورة الأصلية بشكل أكبر.",
    ref_style_inf: "مدى الالتزام بالنمط الفني للصورة المدخلة.",

    // Mockup
    mockup_preset: "اختر كائنًا مستهدفًا لتكوين المشهد تلقائيًا.",
  }
};