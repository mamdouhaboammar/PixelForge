/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { IconsmithWorkspace } from '../ui/IconsmithWorkspace';

vi.mock('../vault/IconsmithVault', () => ({
  iconsmithVault: {
    listHistory: vi.fn().mockResolvedValue([]),
    saveIcon: vi.fn().mockResolvedValue(undefined),
  },
}));

vi.mock('../runtime/icon.pipeline', () => ({
  runIconPipeline: async (_input: any, onProgress: any) => {
    onProgress('validating', 'Validating', 10);
    onProgress('ready', 'Done', 100);
    return {
      svgCode: '<svg viewBox="0 0 24 24"></svg>',
      imageUrl: 'data:image/svg+xml;base64,PHN2Zw==',
      historyId: 'history-1',
      version: 1,
    };
  },
}));

describe('IconsmithWorkspace integration', () => {
  it('renders ready state after generation', async () => {
    render(<IconsmithWorkspace />);

    const input = screen.getByPlaceholderText(/futuristic rocket ship/i);
    fireEvent.change(input, { target: { value: 'Shield secure' } });

    const submit = screen.getByRole('button', { name: /Generate Icon/i });
    fireEvent.click(submit);

    await waitFor(() => {
      expect(screen.getByText(/Icon Preview/)).toBeInTheDocument();
    });

    await waitFor(() => {
      const img = screen.getByAltText(/Generated icon/i);
      expect(img).toBeInTheDocument();
    });
  });
});
