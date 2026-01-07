/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Extracts the first SVG block from a model response.
 * Returns null if none found; the caller will raise a typed error.
 */
export function extractSvg(responseText: string): string | null {
    if (!responseText) return null;

    // Prefer fenced svg blocks
    const fenced = responseText.match(/```(?:svg|xml)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
        const inner = fenced[1].trim();
        const innerSvg = inner.match(/<svg[\s\S]*?<\/svg>/i);
        if (innerSvg?.[0]) return innerSvg[0].trim();
        return inner;
    }

    // Raw svg
    const directSvg = responseText.match(/<svg[\s\S]*?<\/svg>/i);
    if (directSvg?.[0]) return directSvg[0].trim();

    return null;
}
