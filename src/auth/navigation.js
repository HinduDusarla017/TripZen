export function getSafeReturnPath(from) {
  const path = from?.pathname;
  if (
    typeof path !== 'string' ||
    !path.startsWith('/') ||
    path.startsWith('//') ||
    ['/login', '/signup', '/forgot-password', '/onboarding'].includes(path)
  ) {
    return '/';
  }
  return `${path}${from.search || ''}${from.hash || ''}`;
}

export function navigateThroughPortal(
  navigate,
  from,
  startPortalReveal,
  extraState = {}
) {
  try {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      startPortalReveal();
    }
  } catch {
    // Authentication and navigation do not depend on the transition.
  }

  navigate(getSafeReturnPath(from), {
    replace: true,
    state: extraState,
  });
}
