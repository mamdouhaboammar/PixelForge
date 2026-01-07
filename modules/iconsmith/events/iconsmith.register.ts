/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { IconsmithCore } from '../IconsmithCore';

/**
 * Register IconSmith feature with the application
 * Called during app initialization
 */
export function registerIconsmithFeature(): () => void {
  // Setup core event handlers
  IconsmithCore.setup();

  // Return cleanup function
  return () => {
    IconsmithCore.cleanup();
  };
}
