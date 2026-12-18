import { useAtomSet, useAtomValue } from "@effect/atom-react";
import { AsyncResult } from "effect/reactivity";
import { Option } from "effect";
import { authDialogAtom, openAuthDialog } from "@/features/auth/atoms/auth-dialog";
import { viewerAtom } from "@/features/auth/atoms/viewer";
import {
  DEFAULT_PRACTICE_VIDEO,
  openVideo,
  playerStateAtom,
} from "@/features/player/atoms/player";
import { NightSkyOrbitalOverlay } from "@/features/shared/components/night-sky";
import { usePageTransitionNavigate } from "@/features/shared/lib/page-transition";
import {
  MembershipSection,
  type BillingInterval,
  type PlanId,
} from "@/features/subscriptions/components/membership-section";

export function WelcomeMembershipSection() {
  const setPlayer = useAtomSet(playerStateAtom);
  const setAuthDialog = useAtomSet(authDialogAtom);
  const viewerResult = useAtomValue(viewerAtom);
  const viewer = Option.getOrUndefined(AsyncResult.value(viewerResult));
  const transitionTo = usePageTransitionNavigate();

  const handleSelectPlan = (planId: PlanId, _billing: BillingInterval) => {
    if (planId === "member") {
      setPlayer((prev) =>
        openVideo(prev, DEFAULT_PRACTICE_VIDEO, { autoplay: true }),
      );
      void transitionTo({
        to: "/videos/$videoId",
        params: { videoId: DEFAULT_PRACTICE_VIDEO.id },
      });
      return;
    }

    if (!viewer || viewer._tag === "AnonymousUser") {
      setAuthDialog(
        openAuthDialog(
          "signup",
          "Create your account to begin your 7-day free trial.",
        ),
      );
    }
  };

  return (
    <div
      id="membership"
      className="relative isolate flex flex-col gap-6 py-4 sm:py-6 scroll-mt-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute opacity-50 -top-100 bottom-48 sm:bottom-52 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden mask-[radial-gradient(ellipse_50%_45%_at_50%_46%,#000_34%,rgba(0,0,0,0.52)_64%,transparent_91%)]"
      >
        <NightSkyOrbitalOverlay />
      </div>

      <MembershipSection
        className="relative z-10"
        onSelectPlan={handleSelectPlan}
      />
    </div>
  );
}
