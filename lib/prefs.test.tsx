import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useRole } from './prefs';
describe('useRole - security fix', () => {
  it('reads ft_role, not old role', async () => {
    localStorage.setItem('ft_role', 'retailer');
    localStorage.setItem('role', 'farmer');
    const { result } = renderHook(() => useRole());
    await vi.waitFor(() => expect(result.current).toBe('retailer'));
  });
});