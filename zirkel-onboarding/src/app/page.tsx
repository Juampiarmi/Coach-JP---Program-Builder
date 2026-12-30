import { Footer } from '@/components/onboarding/Footer';
import { Header } from '@/components/onboarding/Header';
import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard';

export default function Home() {
  return (
    <>
      <Header />
      <OnboardingWizard />
      <Footer />
    </>
  );
}
