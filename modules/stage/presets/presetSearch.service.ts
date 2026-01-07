/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Preset Search Service
 * Fuzzy search for target object presets using Fuse.js
 */

import Fuse, { IFuseOptions } from 'fuse.js';
import { StagePreset, EnvironmentMode } from '../core/types';
import { TARGET_OBJECT_PRESETS, PRESET_CATEGORIES } from './data/targetObjects';

// ============================================
// Search Configuration
// ============================================
const FUSE_OPTIONS: IFuseOptions<StagePreset> = {
    keys: [
        { name: 'name', weight: 2 },
        { name: 'category', weight: 1.5 },
        { name: 'tags', weight: 1 },
        { name: 'basePrompt', weight: 0.5 }
    ],
    threshold: 0.4,
    includeScore: true,
    ignoreLocation: true,
    minMatchCharLength: 2
};

// ============================================
// Search Result Type
// ============================================
export interface PresetSearchResult {
    preset: StagePreset;
    score: number;
}

// ============================================
// Preset Search Service
// ============================================
export class PresetSearchService {
    private fuse: Fuse<StagePreset>;
    private presets: StagePreset[];

    constructor(customPresets?: StagePreset[]) {
        this.presets = customPresets || TARGET_OBJECT_PRESETS;
        this.fuse = new Fuse(this.presets, FUSE_OPTIONS);
    }

    /**
     * Search presets by query string
     */
    search(query: string): PresetSearchResult[] {
        if (!query || query.trim().length < 2) {
            return this.presets.map(preset => ({ preset, score: 0 }));
        }

        return this.fuse.search(query).map(result => ({
            preset: result.item,
            score: result.score || 0
        }));
    }

    /**
     * Filter presets by category
     */
    filterByCategory(category: string): StagePreset[] {
        return this.presets.filter(p => p.category === category);
    }

    /**
     * Filter presets by tag
     */
    filterByTag(tag: string): StagePreset[] {
        return this.presets.filter(p => p.tags.includes(tag));
    }

    /**
     * Filter presets by recommended environment
     */
    filterByEnvironment(env: EnvironmentMode): StagePreset[] {
        return this.presets.filter(p => p.recommendedEnvironments.includes(env));
    }

    /**
     * Get presets with combined filters
     */
    getFiltered(options: {
        query?: string;
        category?: string;
        tag?: string;
        environment?: EnvironmentMode;
    }): PresetSearchResult[] {
        let results = this.presets;

        // Apply category filter
        if (options.category) {
            results = results.filter(p => p.category === options.category);
        }

        // Apply tag filter
        if (options.tag) {
            results = results.filter(p => p.tags.includes(options.tag));
        }

        // Apply environment filter
        if (options.environment) {
            results = results.filter(p => p.recommendedEnvironments.includes(options.environment));
        }

        // Apply search query
        if (options.query && options.query.trim().length >= 2) {
            const fuseTmp = new Fuse(results, FUSE_OPTIONS);
            return fuseTmp.search(options.query).map(r => ({
                preset: r.item,
                score: r.score || 0
            }));
        }

        return results.map(preset => ({ preset, score: 0 }));
    }

    /**
     * Get all unique tags
     */
    getAllTags(): string[] {
        const tags = new Set<string>();
        this.presets.forEach(p => p.tags.forEach(t => tags.add(t)));
        return Array.from(tags).sort();
    }

    /**
     * Get all categories
     */
    getCategories() {
        return PRESET_CATEGORIES;
    }

    /**
     * Get preset by ID
     */
    getById(id: string): StagePreset | undefined {
        return this.presets.find(p => p.id === id);
    }

    /**
     * Get suggested presets based on design type
     * (could be enhanced with AI in the future)
     */
    getSuggestedForDesignType(designType: string): StagePreset[] {
        const typeToTags: Record<string, string[]> = {
            logo: ['corporate', 'identity', 'branded'],
            illustration: ['print', 'decor', 'gallery'],
            pattern: ['fabric', 'textile', 'soft'],
            photo: ['print', 'frame', 'wall-art'],
            packaging: ['product', 'retail', 'ecommerce']
        };

        const relevantTags = typeToTags[designType.toLowerCase()] || [];
        if (relevantTags.length === 0) {
            return this.presets.slice(0, 6); // Return first 6 as default
        }

        const scored = this.presets.map(preset => {
            const matchCount = preset.tags.filter(t => relevantTags.includes(t)).length;
            return { preset, matchCount };
        });

        return scored
            .filter(s => s.matchCount > 0)
            .sort((a, b) => b.matchCount - a.matchCount)
            .slice(0, 6)
            .map(s => s.preset);
    }

    /**
     * Add custom preset at runtime
     */
    addPreset(preset: StagePreset): void {
        this.presets.push(preset);
        this.fuse = new Fuse(this.presets, FUSE_OPTIONS);
    }
}

// ============================================
// Singleton Instance
// ============================================
export const presetSearchService = new PresetSearchService();
