const AUTH_ERROR_MESSAGES = {
  'auth/popup-closed-by-user':
    'Google sign-in was cancelled. You can try again whenever you are ready.',
  'auth/popup-blocked':
    'Your browser blocked the sign-in popup. Allow popups for this site and try again.',
  'auth/cancelled-popup-request':
    'A Google sign-in popup is already open. Complete or close it before retrying.',
  'auth/unauthorized-domain':
    'This domain is not authorized for sign-in. Add it under Firebase Authentication settings.',
  'auth/operation-not-allowed':
    'Google sign-in is not enabled for this Firebase project.',
  'auth/network-request-failed':
    'A network error interrupted sign-in. Check your connection and try again.',
  'auth/email-already-in-use':
    'An account already uses this email. Sign in with that account; we will not merge accounts automatically.',
  'auth/account-exists-with-different-credential':
    'An account with this email uses another sign-in method. Sign in with that method; accounts are not merged automatically.',
  'auth/weak-password':
    'Choose a password with at least 6 characters.',
  'auth/invalid-email':
    'Enter a valid email address.',
  'auth/invalid-credential':
    'The email or password is incorrect. Check your details and try again.',
  'auth/user-not-found':
    'The email or password is incorrect. Check your details and try again.',
  'auth/wrong-password':
    'The email or password is incorrect. Check your details and try again.',
  'auth/too-many-requests':
    'There have been too many attempts. Wait a little while before trying again.',
  'auth/user-disabled':
    'This account is currently disabled. Contact support for assistance.',
  'auth/requires-recent-login':
    'For your security, sign in again before making this change.',
};

export function getAuthErrorMessage(error) {
  return (
    AUTH_ERROR_MESSAGES[error?.code] ||
    'Google sign-in could not be completed. Please try again.'
  );
}
