/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Vectorization options for PNG to SVG conversion
 */
export interface VectorizationOptions {
    /** Output mode: filled shapes or outline strokes */
    mode: 'filled' | 'outline';

    /** Stroke weight for outline mode (1-4) */
    strokeWeight: number;

    /** Corner smoothing level (0-1, where 1 is maximum smoothing) */
    smoothing: number;

    /** Path simplification level (0-10, higher = fewer points) */
    simplifyLevel: number;

    /** Threshold for binarization (0-255) */
    threshold: number;

    /** Target grid size for viewBox */
    gridSize: 24 | 32 | 48;

    /** Invert colors (trace white instead of black) */
    invert?: boolean;

    /** Turd size - suppress speckles up to this size */
    turdSize?: number;

    /** Stroke width for SVG paths */
    strokeWidth?: number;

    /** Fill color for SVG paths */
    fillColor?: string;
}

/**
 * Default vectorization options
 */
export const DEFAULT_VECTORIZATION_OPTIONS: VectorizationOptions = {
    mode: 'filled',
    strokeWeight: 2,
    smoothing: 0.5,
    simplifyLevel: 2,
    threshold: 128,
    gridSize: 24,
    invert: false,
    turdSize: 2,
};

/**
 * Result of vectorization process
 */
export interface VectorizationResult {
    /** Clean SVG code */
    svg: string;

    /** SVG as data URL */
    svgDataUrl: string;

    /** Path count in output */
    pathCount: number;

    /** Processing time in ms */
    durationMs: number;

    /** Applied options */
    options: VectorizationOptions;

    /** Quality metrics */
    quality: {
        /** Estimated visibility at 16px */
        smallSizeScore: number;
        /** Path complexity score */
        complexityScore: number;
        /** Issues detected */
        issues: string[];
    };
}

/**
 * Pre-processing result
 */
export interface PreprocessResult {
    /** Processed image data (binarized) */
    imageData: ImageData;

    /** Canvas context for further processing */
    ctx: CanvasRenderingContext2D;

    /** Original dimensions */
    width: number;
    height: number;
}

/**
 * Tracing result from potrace
 */
export interface TraceResult {
    /** Raw SVG paths */
    svg: string;

    /** Number of paths generated */
    pathCount: number;
}
