import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LoaderCircle,
  LogOut,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function ProfileDropdown() {
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const triggerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const { user, signOutUser } = useAuth();

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const displayName = user?.displayName || user?.email || 'Traveler';
  const photoUrl =
    typeof user?.photoURL === 'string' && user.photoURL.startsWith('https://')
      ? user.photoURL
      : '';

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError('');
    try {
      await signOutUser();
      setOpen(false);
      navigate('/', { replace: true });
    } catch {
      setSignOutError('We could not sign you out. Please try again.');
      setSigningOut(false);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="profile-menu"
        aria-label={`Profile menu for ${displayName}`}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#294536]/15 bg-white/70 py-1.5 pl-1.5 pr-3 text-left transition hover:border-[#294536]/35 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294536]"
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#A4B397]/35 text-sm font-bold text-[#294536]">
            {displayName.trim().charAt(0).toUpperCase()}
          </span>
        )}
        <span className="hidden max-w-36 truncate text-sm font-semibold text-[#294536] sm:inline">
          {displayName}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-[#687364] transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id="profile-menu"
          className="absolute right-0 top-[calc(100%+0.65rem)] z-[70] w-[min(19rem,calc(100vw-2rem))] rounded-2xl border border-[#294536]/12 bg-[#FCFBF7] p-3 shadow-[0_16px_45px_-18px_rgba(32,40,32,0.3)]"
        >
          <div className="flex items-center gap-3 border-b border-[#294536]/10 px-2 pb-3">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#A4B397]/35 text-[#294536]">
                <UserRound className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#294536]">{displayName}</p>
              {user?.email && (
                <p className="truncate text-xs text-[#737B6E]">{user.email}</p>
              )}
            </div>
          </div>

          {!user?.emailVerified && user?.email && (
            <p className="border-b border-[#294536]/10 px-2 py-3 text-xs text-[#8A6743]">
              Email verification needed
            </p>
          )}

          {signOutError && (
            <p
              role="alert"
              className="px-2 py-2 text-xs leading-5 text-rose-700"
            >
              {signOutError}
            </p>
          )}

          <Link
            to="/profile/preferences"
            onClick={() => setOpen(false)}
            className="mt-2 inline-flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#294536] transition hover:bg-[#EEF0E8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#294536]"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Edit Travel DNA
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="mt-2 inline-flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#6A4D3D] transition hover:bg-[#F3E9E1] disabled:opacity-60"
          >
            {signingOut ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
