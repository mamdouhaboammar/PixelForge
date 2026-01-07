# IconSmith AI - QA Checklist

## Build Validation ✅
- [x] TypeScript compiles without errors
- [x] Build succeeds (`npm run build`)
- [x] All dependencies installed (Dexie, JSZip, Zustand, lucide-react)
- [x] No import errors

## Manual Testing TODO

### Basic Generation Flow
- [ ] Navigate to IconSmith AI workspace
- [ ] Enter a semantic intent (e.g., "email envelope")
- [ ] Click "Generate Icon" or press Cmd+Enter
- [ ] Verify loading state appears
- [ ] Verify icon preview renders when complete
- [ ] Verify icon is added to history

### Refinement Flow
- [ ] Generate an icon first
- [ ] Enter refinement feedback (e.g., "make it more rounded")
- [ ] Click "Refine Icon" or press Cmd+R
- [ ] Verify previous icon is preserved
- [ ] Verify new icon shows with version incremented
- [ ] Verify refinement chain is maintained in history

### Advanced Options
- [ ] Click "Show Advanced Options"
- [ ] Change icon style (minimal → outline → filled, etc.)
- [ ] Change icon size (16×16 → 32×32 → 64×64)
- [ ] Add visual metaphor
- [ ] Generate icon with custom settings
- [ ] Verify settings are applied

### Export Flow
- [ ] Generate an icon
- [ ] Select PNG format
- [ ] Click "Download" or press Cmd+E
- [ ] Verify PNG file downloads with semantic intent filename
- [ ] Select ZIP format
- [ ] Click "Download"
- [ ] Verify ZIP contains 5 sizes (16, 24, 32, 48, 64px)

### History Panel
- [ ] Generate multiple icons
- [ ] Press Cmd+H or click history button
- [ ] Verify history panel slides in from right
- [ ] Verify all icons show with thumbnails
- [ ] Click "Restore" on a historical icon
- [ ] Verify icon is restored to canvas
- [ ] Delete an icon from history
- [ ] Verify icon is removed (including children if refinements exist)

### Error Handling
- [ ] Disconnect network
- [ ] Try to generate icon
- [ ] Verify error message displays
- [ ] Verify error is actionable (retry, etc.)
- [ ] Generate invalid request (empty prompt)
- [ ] Verify validation error appears

### Cancellation
- [ ] Start generating an icon
- [ ] Press Escape or click Cancel
- [ ] Verify generation stops
- [ ] Verify loading state clears
- [ ] Verify no partial results

### Keyboard Shortcuts
- [ ] Cmd+Enter: Generate
- [ ] Cmd+R: Refine
- [ ] Cmd+E: Export
- [ ] Cmd+H: Toggle history
- [ ] Cmd+Shift+A: Toggle advanced options
- [ ] Escape: Cancel

### Accessibility
- [ ] Tab through all interactive elements
- [ ] Verify focus indicators are visible
- [ ] Verify screen reader announces elements correctly
- [ ] Verify ARIA labels are present
- [ ] Verify error alerts use `role="alert"`
- [ ] Test with keyboard-only navigation

### Memory Management
- [ ] Generate 10+ icons
- [ ] Open DevTools → Memory
- [ ] Verify Object URLs are revoked on icon change
- [ ] Navigate away from IconSmith
- [ ] Verify cleanup runs (check console for logs)
- [ ] Return to IconSmith
- [ ] Verify no memory leaks

### Edge Cases
- [ ] Very long semantic intent (200+ characters)
- [ ] Special characters in prompt (@#$%^&*)
- [ ] Empty prompt submission
- [ ] Rapid successive generations (clicking multiple times)
- [ ] Switching tools mid-generation
- [ ] Browser tab background/foreground during generation

## Known Limitations (Expected Behavior)
- SVG export shows warning "SVG conversion in development, PNG will be downloaded"
- Gemini generates PNG rasters, not true SVG vectors
- History is pruned after 100 entries (auto-cleanup)
- Export ZIP uses dynamic import (JSZip loaded on-demand)

## Performance Benchmarks
- [ ] Generation time < 10s (typical)
- [ ] Refinement time < 8s (typical)
- [ ] History load time < 500ms
- [ ] Export ZIP time < 2s
- [ ] UI remains responsive during generation

## Cross-Browser Testing
- [ ] Chrome/Edge (Chromium)
- [ ] Firefox
- [ ] Safari

## Integration Verification
- [ ] IconsmithCore registered in initializeCores ✅
- [ ] Event Bus wiring functional
- [ ] IndexedDB persistence works
- [ ] Gemini client integration works
- [ ] Shortcuts registered in system
- [ ] Tool card appears on dashboard
- [ ] Routing to /tool/icon-smith works

---

## Test Results
**Build Status**: ✅ PASSED (4.21s, 0 errors)  
**Manual Testing**: 🔄 PENDING  
**Date**: [Add date when manual testing complete]  
**Tester**: [Add name]
