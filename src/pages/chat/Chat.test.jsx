import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/utils';
import Chat from './Chat';

/**
 * One end to end path through the page: the list renders, a conversation
 * opens, and a message typed into the composer lands in the thread. The pure
 * logic underneath is covered in chatModel.test.js.
 */
describe('Chat page', () => {
  it('sends a message with the Enter key', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Chat />, { route: '/dashboard/chat' });

    const list = screen.getByRole('navigation', { name: 'Conversations' });
    expect(within(list).getByText('Design Team')).toBeInTheDocument();

    await user.click(within(list).getByText('Liam Carter'));
    const box = screen.getByRole('textbox', { name: 'Message' });
    await user.type(box, 'Ready for review{Enter}');

    expect(within(screen.getByRole('log')).getByText('Ready for review')).toBeInTheDocument();
    expect(box).toHaveValue('');
  });

  it('keeps Shift+Enter as a new line instead of sending', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Chat />, { route: '/dashboard/chat' });

    const box = screen.getByRole('textbox', { name: 'Message' });
    await user.type(box, 'Line one{Shift>}{Enter}{/Shift}Line two');

    expect(box).toHaveValue('Line one\nLine two');
  });

  it('filters the list by search term', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Chat />, { route: '/dashboard/chat' });

    await user.type(screen.getByRole('textbox', { name: 'Search conversations' }), 'safari');

    const list = screen.getByRole('navigation', { name: 'Conversations' });
    expect(within(list).getByText('Noah Patel')).toBeInTheDocument();
    expect(within(list).queryByText('Design Team')).toBeNull();
  });
});
