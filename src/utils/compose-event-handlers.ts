/**
 * Calls the user's handler first, then ours unless the user called `event.preventDefault()`.
 * Pass `{ checkForDefaultPrevented: false }` to always run ours.
 */
export function composeEventHandlers<E extends { defaultPrevented: boolean }>(
  userHandler: ((event: E) => void) | undefined,
  ownHandler: ((event: E) => void) | undefined,
  { checkForDefaultPrevented = true }: { checkForDefaultPrevented?: boolean } = {},
): (event: E) => void {
  return (event) => {
    userHandler?.(event);
    if (!checkForDefaultPrevented || !event.defaultPrevented) ownHandler?.(event);
  };
}
