import { useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/firebase';
import { AuthContext } from './AuthContext';
import {
  associateTravelDNADraft,
  readUserTravelDNA,
  updateUserTravelDNA,
} from './travelDNA';

function getUserProfile(user) {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    emailVerified: user.emailVerified,
  };
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [portalReveal, setPortalReveal] = useState(false);
  const [travelDNA, setTravelDNA] = useState(null);
  const [travelDNAError, setTravelDNAError] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(getUserProfile(currentUser));
        setAuthError('');
        if (!currentUser) setPortalReveal(false);
        if (currentUser) {
          try {
            setTravelDNA(readUserTravelDNA(currentUser.uid));
            setTravelDNAError('');
          } catch {
            setTravelDNA(null);
            setTravelDNAError(
              'Your saved Travel DNA could not be loaded from this device.'
            );
          }
        } else {
          setTravelDNA(null);
          setTravelDNAError('');
        }
        setLoading(false);
      },
      () => {
        setUser(null);
        setTravelDNA(null);
        setAuthError(
          'We could not restore your sign-in session. Refresh the page and try again.'
        );
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const value = useMemo(
    () => {
      const currentUser = () => auth.currentUser;
      return {
        user,
        travelDNA,
        travelDNAError,
        loading,
        authError,
        portalReveal,
        startPortalReveal: () => setPortalReveal(true),
        finishPortalReveal: () => setPortalReveal(false),
        signInWithGoogle: () => signInWithPopup(auth, googleProvider),
        signInWithEmail: (email, password) =>
          signInWithEmailAndPassword(auth, email, password),
        createAccount: async (displayName, email, password) => {
          const credential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
          );
          const warnings = [];

          try {
            await updateProfile(credential.user, { displayName });
          } catch {
            warnings.push(
              'Your account was created, but we could not save your display name.'
            );
          }

          try {
            await sendEmailVerification(credential.user);
          } catch {
            warnings.push(
              'We could not send the verification email. You can retry from your profile menu.'
            );
          }

          try {
            await reload(credential.user);
          } catch {
            warnings.push(
              'Your account was created, but its latest profile status could not be loaded.'
            );
          }

          setUser(getUserProfile(currentUser() || credential.user));
          return warnings;
        },
        saveTravelDNAForCurrentUser: (fallbackData) => {
          const firebaseUser = auth.currentUser;
          if (!firebaseUser?.uid) {
            throw new Error('Sign in before saving your Travel DNA.');
          }
          const saved = associateTravelDNADraft(firebaseUser.uid, fallbackData);
          if (saved) {
            setTravelDNA(saved);
            setTravelDNAError('');
          }
          return saved;
        },
        updateTravelDNA: (value) => {
          const firebaseUser = auth.currentUser;
          if (!firebaseUser?.uid) {
            throw new Error('Sign in before updating your Travel DNA.');
          }
          const saved = updateUserTravelDNA(firebaseUser.uid, value);
          setTravelDNA(saved);
          setTravelDNAError('');
          return saved;
        },
        sendPasswordReset: (email) => sendPasswordResetEmail(auth, email),
        sendVerificationEmail: () => {
          const firebaseUser = currentUser();
          if (!firebaseUser) {
            throw new Error('You must be signed in to verify your email.');
          }
          return sendEmailVerification(firebaseUser);
        },
        refreshUser: async () => {
          const firebaseUser = currentUser();
          if (!firebaseUser) return null;
          await reload(firebaseUser);
          const profile = getUserProfile(firebaseUser);
          setUser(profile);
          return profile;
        },
        signOutUser: () => signOut(auth),
      };
    },
    [user, travelDNA, travelDNAError, loading, authError, portalReveal]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
