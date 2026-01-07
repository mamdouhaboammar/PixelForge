/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { db, saveSessionSnapshot, getLastSession, getAllSessions } from '../services/db';
import { SessionData, ToolId } from '../types';
import { eventBus } from './EventBus';

class SessionManagerCore {
  private currentSessionId: string | null = null;
  private autoSaveTimer: any = null;
  private pendingState: Partial<SessionData> | null = null;

  constructor() {
    this.init();
  }

  private init() {
    // Auto-save loop
    if (typeof window !== 'undefined') {
        window.addEventListener('beforeunload', () => {
            if (this.pendingState) {
                this.commitState(true);
            }
        });
    }
  }

  // Called by hooks when state changes
  updateState(toolId: ToolId, state: any, thumbnail?: string) {
    this.pendingState = {
        toolId,
        state,
        thumbnail,
        lastActive: Date.now()
    };
    
    // Debounce save
    if (this.autoSaveTimer) clearTimeout(this.autoSaveTimer);
    this.autoSaveTimer = setTimeout(() => this.commitState(), 2000); // Auto-save every 2s of inactivity
  }

  async commitState(force = false) {
      if (!this.pendingState) return;

      const session: SessionData = {
          id: this.currentSessionId || `session-${this.pendingState.toolId}-${Date.now()}`,
          toolId: this.pendingState.toolId as ToolId,
          state: this.pendingState.state,
          thumbnail: this.pendingState.thumbnail,
          lastActive: Date.now(),
          autoSaved: true
      };

      this.currentSessionId = session.id;
      await saveSessionSnapshot(session);
      
      if (!force) this.pendingState = null;
  }

  async recoverLastSession(toolId?: ToolId): Promise<SessionData | undefined> {
      return await getLastSession(toolId);
  }

  async getRecentSessions(): Promise<SessionData[]> {
      return await getAllSessions();
  }

  startNewSession(toolId: ToolId) {
      this.currentSessionId = `session-${toolId}-${Date.now()}`;
      this.pendingState = null;
  }

  loadSession(sessionId: string) {
      this.currentSessionId = sessionId;
  }
}

export const SessionManager = new SessionManagerCore();