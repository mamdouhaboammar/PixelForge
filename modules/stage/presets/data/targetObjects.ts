/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Target Object Presets
 * Comprehensive catalog of mockup target objects
 */

import { StagePreset, EnvironmentMode } from '../../core/types';

// ============================================
// Preset Categories
// ============================================
export const PRESET_CATEGORIES = [
    { id: 'packaging', name: 'Packaging', nameAr: 'تغليف', icon: 'package' },
    { id: 'apparel', name: 'Apparel', nameAr: 'ملابس', icon: 'shirt' },
    { id: 'stationery', name: 'Stationery', nameAr: 'قرطاسية', icon: 'pencil' },
    { id: 'tech', name: 'Tech Devices', nameAr: 'أجهزة', icon: 'smartphone' },
    { id: 'signage', name: 'Signage', nameAr: 'لافتات', icon: 'sign' },
    { id: 'drinkware', name: 'Drinkware', nameAr: 'أكواب', icon: 'coffee' },
    { id: 'bags', name: 'Bags', nameAr: 'حقائب', icon: 'shopping-bag' },
    { id: 'home', name: 'Home & Living', nameAr: 'منزلية', icon: 'home' }
] as const;

// ============================================
// Preset Data
// ============================================
export const TARGET_OBJECT_PRESETS: StagePreset[] = [
    // ========== PACKAGING ==========
    {
        id: 'box-cardboard',
        name: 'Cardboard Box',
        category: 'packaging',
        tags: ['shipping', 'ecommerce', 'product', 'kraft'],
        basePrompt: 'A kraft cardboard shipping box, closed, with the design applied as a label or print on the front face',
        constraints: ['Design should be oriented correctly on the front panel'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 75, source: 'softbox', mood: 'minimal' },
        suggestedCamera: { distance: 'medium', angle: 'perspective' }
    },
    {
        id: 'box-luxury',
        name: 'Luxury Gift Box',
        category: 'packaging',
        tags: ['premium', 'gift', 'high-end', 'magnetic'],
        basePrompt: 'A premium matte black magnetic closure gift box with the design elegantly embossed or printed on the lid',
        constraints: ['Design should appear as subtle embossing or foil stamping'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 70, source: 'studio', mood: 'cinematic' },
        suggestedCamera: { distance: 'close-up', angle: 'perspective' }
    },
    {
        id: 'bottle-cosmetic',
        name: 'Cosmetic Bottle',
        category: 'packaging',
        tags: ['beauty', 'skincare', 'dropper', 'serum'],
        basePrompt: 'A frosted glass cosmetic dropper bottle with the design as a minimalist label wrapped around the body',
        constraints: ['Label should not cover more than 60% of bottle height'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 85, source: 'softbox', mood: 'minimal' },
        suggestedCamera: { distance: 'close-up', angle: 'eye-level' }
    },
    {
        id: 'pouch-stand',
        name: 'Stand-up Pouch',
        category: 'packaging',
        tags: ['food', 'snacks', 'flexible', 'resealable'],
        basePrompt: 'A stand-up resealable pouch bag with the design printed covering the entire front face',
        constraints: ['Design should account for curved edges near the bottom'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 80, source: 'studio', mood: 'vibrant' },
        suggestedCamera: { distance: 'medium', angle: 'eye-level' }
    },
    {
        id: 'can-beverage',
        name: 'Beverage Can',
        category: 'packaging',
        tags: ['drink', 'aluminum', 'soda', 'energy'],
        basePrompt: 'A sleek aluminum beverage can (330ml) with the design wrapped around as the label',
        constraints: ['Consider the cylindrical wrap and seam'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 80, source: 'studio', mood: 'vibrant' },
        suggestedCamera: { distance: 'close-up', angle: 'perspective' }
    },

    // ========== APPAREL ==========
    {
        id: 'tshirt-crew',
        name: 'T-Shirt (Crew Neck)',
        category: 'apparel',
        tags: ['clothing', 'fashion', 'casual', 'unisex'],
        basePrompt: 'A crew neck cotton t-shirt laid flat or on a model, with the design printed on the chest area',
        constraints: ['Design should be centered on chest, appropriate size for the garment'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 75, source: 'softbox', mood: 'minimal' },
        suggestedCamera: { distance: 'medium', angle: 'eye-level' }
    },
    {
        id: 'hoodie',
        name: 'Hoodie',
        category: 'apparel',
        tags: ['clothing', 'streetwear', 'casual', 'unisex'],
        basePrompt: 'A pullover hoodie with the design printed on the front chest or back',
        constraints: ['Account for the kangaroo pocket when placing design on front'],
        recommendedEnvironments: ['studio', 'lifestyle', 'outdoor'],
        suggestedLighting: { intensity: 70, source: 'natural', mood: 'cool' },
        suggestedCamera: { distance: 'medium', angle: 'eye-level' }
    },
    {
        id: 'cap-baseball',
        name: 'Baseball Cap',
        category: 'apparel',
        tags: ['headwear', 'sports', 'casual', 'embroidery'],
        basePrompt: 'A structured baseball cap with the design as an embroidered patch or print on the front panel',
        constraints: ['Design should fit within the front panel arc'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 75, source: 'studio', mood: 'minimal' },
        suggestedCamera: { distance: 'close-up', angle: 'perspective' }
    },

    // ========== STATIONERY ==========
    {
        id: 'business-card',
        name: 'Business Card',
        category: 'stationery',
        tags: ['corporate', 'print', 'identity', 'professional'],
        basePrompt: 'A stack of premium business cards with the design on the front, shown with subtle shadow on a clean surface',
        constraints: ['Standard 3.5x2 inch format, maintain bleed areas'],
        recommendedEnvironments: ['studio'],
        suggestedLighting: { intensity: 85, source: 'softbox', mood: 'minimal' },
        suggestedCamera: { distance: 'close-up', angle: 'top-down' }
    },
    {
        id: 'letterhead',
        name: 'Letterhead',
        category: 'stationery',
        tags: ['corporate', 'print', 'identity', 'document'],
        basePrompt: 'A crisp A4 letterhead paper with the design as a header, placed on a desk with subtle props',
        constraints: ['Design should be in the header area, leaving space for content'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 80, source: 'natural', mood: 'minimal' },
        suggestedCamera: { distance: 'medium', angle: 'perspective' }
    },
    {
        id: 'notebook',
        name: 'Notebook',
        category: 'stationery',
        tags: ['journal', 'print', 'cover', 'hardcover'],
        basePrompt: 'A hardcover notebook with the design on the front cover, slightly open or stacked',
        constraints: ['Design should cover the front face, account for spine'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 75, source: 'softbox', mood: 'warm' },
        suggestedCamera: { distance: 'medium', angle: 'perspective' }
    },

    // ========== TECH DEVICES ==========
    {
        id: 'phone-case',
        name: 'Phone Case',
        category: 'tech',
        tags: ['accessory', 'mobile', 'protective', 'custom'],
        basePrompt: 'A slim phone case (iPhone or universal) with the design printed on the back panel',
        constraints: ['Account for camera cutout placement'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 80, source: 'studio', mood: 'minimal' },
        suggestedCamera: { distance: 'close-up', angle: 'perspective' }
    },
    {
        id: 'laptop-skin',
        name: 'Laptop Skin',
        category: 'tech',
        tags: ['accessory', 'computer', 'vinyl', 'cover'],
        basePrompt: 'A laptop with a custom vinyl skin on the lid, showing the design in full',
        constraints: ['Account for Apple logo cutout if applicable'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 75, source: 'softbox', mood: 'cool' },
        suggestedCamera: { distance: 'medium', angle: 'top-down' }
    },

    // ========== SIGNAGE ==========
    {
        id: 'billboard',
        name: 'Billboard',
        category: 'signage',
        tags: ['outdoor', 'advertising', 'large-format', 'urban'],
        basePrompt: 'An urban billboard with the design displayed, shown in a realistic city environment',
        constraints: ['Design should be legible from distance, consider resolution'],
        recommendedEnvironments: ['outdoor', 'lifestyle'],
        suggestedLighting: { intensity: 90, source: 'natural', mood: 'vibrant' },
        suggestedCamera: { distance: 'wide', angle: 'low-angle' }
    },
    {
        id: 'poster-frame',
        name: 'Framed Poster',
        category: 'signage',
        tags: ['print', 'wall-art', 'frame', 'gallery'],
        basePrompt: 'A framed poster hanging on a wall with the design displayed, in a modern interior setting',
        constraints: ['Standard poster ratios (18x24, 24x36)'],
        recommendedEnvironments: ['lifestyle', 'studio'],
        suggestedLighting: { intensity: 70, source: 'ambient', mood: 'warm' },
        suggestedCamera: { distance: 'medium', angle: 'eye-level' }
    },

    // ========== DRINKWARE ==========
    {
        id: 'mug-ceramic',
        name: 'Ceramic Mug',
        category: 'drinkware',
        tags: ['coffee', 'tea', 'printed', 'gift'],
        basePrompt: 'A white ceramic coffee mug with the design printed on the side, shown on a surface with steam',
        constraints: ['Design wraps around the curved surface'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 75, source: 'softbox', mood: 'warm' },
        suggestedCamera: { distance: 'close-up', angle: 'perspective' }
    },
    {
        id: 'tumbler',
        name: 'Travel Tumbler',
        category: 'drinkware',
        tags: ['insulated', 'portable', 'stainless', 'eco'],
        basePrompt: 'A stainless steel insulated tumbler with the design as a wrap-around print or laser engraving',
        constraints: ['Design should account for cylindrical wrap'],
        recommendedEnvironments: ['studio', 'lifestyle', 'outdoor'],
        suggestedLighting: { intensity: 80, source: 'studio', mood: 'minimal' },
        suggestedCamera: { distance: 'close-up', angle: 'perspective' }
    },

    // ========== BAGS ==========
    {
        id: 'tote-bag',
        name: 'Canvas Tote Bag',
        category: 'bags',
        tags: ['eco', 'shopping', 'reusable', 'cotton'],
        basePrompt: 'A natural cotton canvas tote bag with the design printed on the front face',
        constraints: ['Design should be centered, accounting for bag fold'],
        recommendedEnvironments: ['studio', 'lifestyle', 'outdoor'],
        suggestedLighting: { intensity: 75, source: 'natural', mood: 'minimal' },
        suggestedCamera: { distance: 'medium', angle: 'eye-level' }
    },
    {
        id: 'paper-bag',
        name: 'Paper Shopping Bag',
        category: 'bags',
        tags: ['retail', 'kraft', 'gift', 'branded'],
        basePrompt: 'A kraft paper shopping bag with rope handles, featuring the design on the front panel',
        constraints: ['Account for the gusset and fold lines'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 75, source: 'softbox', mood: 'minimal' },
        suggestedCamera: { distance: 'medium', angle: 'perspective' }
    },

    // ========== HOME & LIVING ==========
    {
        id: 'pillow',
        name: 'Throw Pillow',
        category: 'home',
        tags: ['decor', 'soft', 'printed', 'interior'],
        basePrompt: 'A square throw pillow with the design printed on the fabric, placed on a couch or styled setting',
        constraints: ['Design covers the front face, account for seams and edges'],
        recommendedEnvironments: ['lifestyle', 'studio'],
        suggestedLighting: { intensity: 70, source: 'natural', mood: 'warm' },
        suggestedCamera: { distance: 'medium', angle: 'perspective' }
    },
    {
        id: 'wall-art',
        name: 'Canvas Wall Art',
        category: 'home',
        tags: ['decor', 'canvas', 'gallery', 'print'],
        basePrompt: 'A stretched canvas wall art with the design displayed, hanging in a modern living space',
        constraints: ['Standard canvas ratios, consider gallery wrap edges'],
        recommendedEnvironments: ['lifestyle'],
        suggestedLighting: { intensity: 70, source: 'ambient', mood: 'warm' },
        suggestedCamera: { distance: 'wide', angle: 'eye-level' }
    },
    {
        id: 'coaster',
        name: 'Coaster Set',
        category: 'home',
        tags: ['decor', 'table', 'cork', 'ceramic'],
        basePrompt: 'A set of coasters stacked or arranged with the design on the top surface',
        constraints: ['Circular or square format, design must fit within the coaster bounds'],
        recommendedEnvironments: ['studio', 'lifestyle'],
        suggestedLighting: { intensity: 75, source: 'softbox', mood: 'minimal' },
        suggestedCamera: { distance: 'close-up', angle: 'top-down' }
    }
];

export default TARGET_OBJECT_PRESETS;
