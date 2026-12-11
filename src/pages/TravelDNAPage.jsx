import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import TravelDNAQuestionnaire from '../components/TravelDNAQuestionnaire';
import { useAuth } from '../auth/AuthContext';
import { getSafeReturnPath } from '../auth/navigation';
import {
  EMPTY_TRAVEL_DNA,
  normalizeTravelDNA,
  readTravelDNADraft,
  readTravelDNADraftStep,
  writeTravelDNADraft,
} from '../auth/travelDNA';

const QUESTION_COUNT = 5;

function getInitialAnswers(editing, locationState, storedPreferences) {
  if (editing) {
    return normalizeTravelDNA(
      locationState?.travelDNA || storedPreferences || EMPTY_TRAVEL_DNA
    );
  }
  try {
    return normalizeTravelDNA(locationState?.travelDNA || readTravelDNADraft() || EMPTY_TRAVEL_DNA);
  } catch {
    return normalizeTravelDNA(locationState?.travelDNA || EMPTY_TRAVEL_DNA);
  }
}

export default function TravelDNAPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const postLogin =
    location.pathname === '/profile/preferences' &&
    location.state?.firstLogin === true;
  const editing =
    location.pathname === '/profile/preferences' && !postLogin;
  const authenticatedQuestionnaire = editing || postLogin;
  const { user, travelDNA, travelDNAError, updateTravelDNA } = useAuth();
  const [answers, setAnswers] = useState(() =>
    getInitialAnswers(authenticatedQuestionnaire, location.state, travelDNA)
  );
  const [step, setStep] = useState(() => {
    if (authenticatedQuestionnaire) return 0;
    try {
      return readTravelDNADraftStep();
    } catch {
      return 0;
    }
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authenticatedQuestionnaire && user) navigate('/', { replace: true });
  }, [authenticatedQuestionnaire, user, navigate]);

  const persistDraft = (value, nextStep) => {
    try {
      writeTravelDNADraft(value, nextStep);
      setMessage('');
    } catch {
      setMessage('Your answers are available for this step, but could not be saved in this browser session.');
    }
  };

  const handleAnswer = (field, value, multiple) => {
    const currentValue = answers[field];
    const nextValue = multiple
      ? currentValue.includes(value)
        ? currentValue.filter((item) => item !== value)
        : [...currentValue, value]
      : currentValue === value
        ? ''
        : value;
    const nextAnswers = normalizeTravelDNA({
      ...answers,
      [field]: nextValue,
      onboarding_completed: false,
    });
    setAnswers(nextAnswers);
    if (!authenticatedQuestionnaire) persistDraft(nextAnswers, step);
  };

  const completeOnboarding = (value) => {
    const completed = normalizeTravelDNA({
      ...value,
      onboarding_completed: true,
    });
    setAnswers(completed);
    if (!authenticatedQuestionnaire) persistDraft(completed, QUESTION_COUNT - 1);
    navigate('/signup', {
      state: {
        from: location.state?.from,
        travelDNA: completed,
      },
    });
  };

  const handleBack = () => {
    if (step === 0) return;
    const previousStep = step - 1;
    setStep(previousStep);
    if (!authenticatedQuestionnaire) persistDraft(answers, previousStep);
  };

  const handleSkip = () => {
    if (step === QUESTION_COUNT - 1) {
      if (authenticatedQuestionnaire) {
        handleSave();
      } else {
        completeOnboarding(answers);
      }
      return;
    }
    const nextStep = step + 1;
    setStep(nextStep);
    if (!authenticatedQuestionnaire) persistDraft(answers, nextStep);
  };

  const handleSkipAll = () => {
    if (postLogin) {
      handleSave(EMPTY_TRAVEL_DNA);
      return;
    }
    completeOnboarding(EMPTY_TRAVEL_DNA);
  };

  const handleContinue = () => {
    if (step < QUESTION_COUNT - 1) {
      const nextStep = step + 1;
      setStep(nextStep);
      if (!authenticatedQuestionnaire) persistDraft(answers, nextStep);
      return;
    }
    if (authenticatedQuestionnaire) {
      handleSave();
    } else {
      completeOnboarding(answers);
    }
  };

  const handleSave = (value = answers) => {
    if (!user?.uid) {
      setMessage('Sign in again before saving your Travel DNA.');
      return;
    }
    try {
      const saved = updateTravelDNA(value);
      setAnswers(saved);
      if (postLogin) {
        navigate(getSafeReturnPath(location.state?.returnTo), { replace: true });
      } else {
        setMessage('Your Travel DNA has been updated on this device.');
      }
    } catch {
      setMessage(
        postLogin
          ? 'Your preferences could not be saved on this device. You can continue without saving.'
          : 'Your preferences could not be saved on this device. Please try again.'
      );
    }
  };

  const continueWithoutSaving = () => {
    navigate(getSafeReturnPath(location.state?.returnTo), { replace: true });
  };

  return (
    <TravelDNAQuestionnaire
      answers={answers}
      step={step}
      editing={editing}
      postLogin={postLogin}
      message={message || (authenticatedQuestionnaire ? travelDNAError : '')}
      onAnswer={handleAnswer}
      onBack={handleBack}
      onContinue={handleContinue}
      onSkip={handleSkip}
      onSkipAll={handleSkipAll}
      onContinueWithoutSaving={continueWithoutSaving}
    />
  );
}
