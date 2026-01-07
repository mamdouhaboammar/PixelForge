<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1nVs-vYV405o6JJ7fsuNzrPHGqf3f8smP

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Manual QA Checklist (IconSmith)
- Generate icon with prompt `Shield secure` and verify progress bar + activity log update live.
- Cancel during generation and confirm UI returns to idle without losing last icon.
- Ensure ready state shows SVG preview and export controls; refining keeps previous icon visible.
- Trigger an error (e.g., disconnect network) and verify error code, details toggle, and copy debug info.
- Open history panel and confirm new iterations are saved with version info.
