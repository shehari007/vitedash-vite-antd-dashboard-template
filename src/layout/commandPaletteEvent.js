/**
 * Any page can open the command palette without reaching into the header:
 *
 *   window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE));
 *
 * LayoutHeader listens for it next to its Ctrl+K and Cmd+K shortcut.
 */
export const OPEN_COMMAND_PALETTE = 'vd:open-command-palette';
