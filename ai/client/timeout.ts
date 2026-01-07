/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

export function withTimeout<T>(ms: number, signal?: AbortSignal): { controller: AbortController; promise: Promise<T> } {
    const controller = new AbortController();

    if (signal) {
        signal.addEventListener('abort', () => controller.abort(), { once: true });
    }

    const promise = new Promise<T>((_, reject) => {
        const timer = setTimeout(() => {
            controller.abort();
            reject(new Error('Request timed out'));
        }, ms);

        controller.signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
    });

    return { controller, promise };
}
