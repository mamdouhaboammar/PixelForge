/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Gemini Proxy - Cloud Run Function
 * 
 * Secure proxy that keeps API key server-side only.
 * Deploy to Google Cloud Run and set GEMINI_API_KEY as a secret.
 * 
 * Usage:
 *   gcloud run deploy gemini-proxy --source . --region=me-central1 \
 *     --set-secrets=GEMINI_API_KEY=gemini-api-key:latest
 */

import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";
import http from "http";

const PORT = process.env.PORT || 8080;

/**
 * CORS Configuration
 * In production, set ALLOWED_ORIGIN env var to your domain
 * Examples: https://pixelforge.studio, https://your-app.vercel.app
 */
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

/**
 * Get CORS headers based on request origin
 */
function getCorsHeaders(requestOrigin) {
    // In development (wildcard), allow all origins
    if (ALLOWED_ORIGIN === "*") {
        return {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        };
    }

    // In production, validate origin
    const allowedOrigins = ALLOWED_ORIGIN.split(",").map(o => o.trim());

    if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
        return {
            "Access-Control-Allow-Origin": requestOrigin,
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Credentials": "true",
        };
    }

    // Reject unknown origins
    return {
        "Access-Control-Allow-Origin": "null",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
    };
}

// Safety settings matching the main app
const PERMISSIVE_SAFETY_SETTINGS = [
    { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
    { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
    { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
    { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
];

/**
 * Parse request body as JSON
 */
async function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", () => {
            try {
                resolve(JSON.parse(body));
            } catch (e) {
                reject(new Error("Invalid JSON"));
            }
        });
        req.on("error", reject);
    });
}

/**
 * Send JSON response
 */
function sendJSON(res, status, data, corsHeaders) {
    res.writeHead(status, {
        "Content-Type": "application/json",
        ...corsHeaders,
    });
    res.end(JSON.stringify(data));
}

/**
 * Main request handler
 */
async function handleRequest(req, res) {
    const requestOrigin = req.headers.origin;
    const corsHeaders = getCorsHeaders(requestOrigin);

    // Handle CORS preflight
    if (req.method === "OPTIONS") {
        res.writeHead(204, corsHeaders);
        res.end();
        return;
    }

    // Only allow POST
    if (req.method !== "POST") {
        return sendJSON(res, 405, { error: "Method not allowed" }, corsHeaders);
    }

    // Get API key from environment (Secret Manager in Cloud Run)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("[Proxy] GEMINI_API_KEY not configured");
        return sendJSON(res, 500, { error: "API configuration error" }, corsHeaders);
    }

    try {
        const body = await parseBody(req);

        if (!body.model || !body.contents) {
            return sendJSON(res, 400, { error: "Missing required fields: model and contents" }, corsHeaders);
        }

        // Initialize Gemini client
        const ai = new GoogleGenAI({ apiKey });

        // Prepare config with safety settings
        const config = {
            ...body.config,
            safetySettings: body.config?.safetySettings || PERMISSIVE_SAFETY_SETTINGS,
        };

        // Call Gemini API
        const response = await ai.models.generateContent({
            model: body.model,
            contents: body.contents,
            config,
        });

        // Return response
        return sendJSON(res, 200, response, corsHeaders);

    } catch (error) {
        console.error("[Proxy] Error:", error.message);

        // Handle rate limiting
        if (error.message?.includes("429") || error.message?.includes("RESOURCE_EXHAUSTED")) {
            return sendJSON(res, 429, { error: "Rate limit exceeded. Please try again later." }, corsHeaders);
        }

        return sendJSON(res, 500, { error: error.message || "Internal proxy error" }, corsHeaders);
    }
}

// Create server
const server = http.createServer(handleRequest);

server.listen(PORT, () => {
    console.log(`[Gemini Proxy] Running on port ${PORT}`);
});
