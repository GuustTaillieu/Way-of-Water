import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Button, type ButtonProps } from "@/features/shared/components/button";
import {
  Card,
  type CardFiligreeTone,
  type CardShape,
  type CardVariant,
} from "@/features/shared/components/card";
import { Tabs } from "@/features/shared/components/tabs";
import { SectionHeader } from "@/features/shared/components/section-header";
import { cn } from "@/features/shared/lib/utils";
import { MoonGuarantee } from "@/features/subscriptions/components/moon-guarantee";
import {
  PlanCard,
  type PlanEmblemEffect,
} from "@/features/subscriptions/components/plan-card";
import { type PlanFeatureVariant } from "@/features/subscriptions/components/plan-feature-list";

export type BillingInterval = "monthly" | "yearly";
export type PlanId = "member" | "spirit" | "soul";

export type MembershipPlanSpec = {
  readonly id: PlanId;
  readonly name: string;
  readonly badge?: string;
  readonly emblemBase: string;
  readonly emblemEffect: PlanEmblemEffect;
  readonly monthlyPrice: number;
  readonly yearlyMonthlyPrice: number;
  readonly monthlySublabel: string;
  readonly yearlySublabel: string;
  readonly ctaLabel: string;
  readonly cardVariant: CardVariant;
  readonly cardShape?: CardShape;
  readonly featureVariant: PlanFeatureVariant;
  readonly filigree?: CardFiligreeTone;
  readonly ctaVariant: ButtonProps["variant"];
  readonly ctaArrow?: boolean;
  readonly features: readonly string[];
};

export const MEMBERSHIP_PLANS: readonly MembershipPlanSpec[] = [
  {
    id: "member",
    name: "Member",
    emblemBase: "/images/subscriptions/tier-member",
    emblemEffect: "dew",
    monthlyPrice: 0,
    yearlyMonthlyPrice: 0,
    monthlySublabel: "Free forever",
    yearlySublabel: "Free forever",
    ctaLabel: "Explore for free",
    cardVariant: "default",
    featureVariant: "default",
    ctaVariant: "secondary",
    features: [
      "Free foundational practices",
      "Save progress & favorite sessions",
      "No card required",
    ],
  },
  {
    id: "spirit",
    name: "Spirit Member",
    badge: "RECOMMENDED",
    emblemBase: "/images/subscriptions/tier-spirit",
    emblemEffect: "lotus",
    monthlyPrice: 14,
    yearlyMonthlyPrice: 11,
    monthlySublabel: "7-day free trial",
    yearlySublabel: "7-day free trial · billed yearly",
    ctaLabel: "Start 7-day trial",
    cardVariant: "featured",
    cardShape: "notched",
    featureVariant: "brass",
    ctaVariant: "default",
    ctaArrow: true,
    features: [
      "Full video & breathwork library",
      "Community circle & chapter reflections",
      "7-day free trial included",
      "30-day lunar money-back promise",
    ],
  },
  {
    id: "soul",
    name: "Soul Member",
    emblemBase: "/images/subscriptions/tier-soul",
    emblemEffect: "lantern",
    monthlyPrice: 24,
    yearlyMonthlyPrice: 19,
    monthlySublabel: "7-day free trial",
    yearlySublabel: "7-day free trial · billed yearly",
    ctaLabel: "Start 7-day trial",
    cardVariant: "luxe",
    featureVariant: "amethyst",
    filigree: "amethyst",
    ctaVariant: "flare",
    features: [
      "Everything in Spirit Member",
      "Direct chat with Alexander & Gustavo",
      "Complete retreat archive",
      "Live seasonal gatherings",
    ],
  },
] as const;

export function formatPlanPrice(
  plan: MembershipPlanSpec,
  interval: BillingInterval,
) {
  const value =
    interval === "yearly" ? plan.yearlyMonthlyPrice : plan.monthlyPrice;
  return `€${value}`;
}

export function getPlanPriceMeta(
  plan: MembershipPlanSpec,
  interval: BillingInterval,
) {
  if (plan.monthlyPrice === 0) {
    return {
      amount: formatPlanPrice(plan, interval),
      unit: undefined,
      sublabel: plan.monthlySublabel,
    };
  }
  return {
    amount: formatPlanPrice(plan, interval),
    unit: "/ mo",
    sublabel:
      interval === "yearly" ? plan.yearlySublabel : plan.monthlySublabel,
  };
}

export function MembershipSection({
  onSelectPlan,
  className,
}: {
  readonly onSelectPlan?: (planId: PlanId, billing: BillingInterval) => void;
  readonly className?: string;
}) {
  const [billing, setBilling] = useState<BillingInterval>("monthly");

  return (
    <section
      data-slot="membership-section"
      className={cn("flex w-full flex-col items-center gap-10", className)}
    >
      <div className="flex w-full flex-col items-center gap-6">
        <SectionHeader align="center">
          <SectionHeader.Eyebrow>Membership</SectionHeader.Eyebrow>
          <SectionHeader.Title id="membership-heading">
            Begin inside the sanctuary
          </SectionHeader.Title>
          <SectionHeader.Description>
            Stay free as long as you wish, or walk deeper with a 7-day free
            trial and one full moon guarantee.
          </SectionHeader.Description>
          <SectionHeader.Rule />
        </SectionHeader>

        <Tabs
          value={billing}
          onValueChange={(next) => {
            if (next) setBilling(next);
          }}
          className="items-center"
        >
          <Tabs.List aria-label="Billing interval">
            <Tabs.Tab value="monthly">Monthly</Tabs.Tab>
            <Tabs.Tab value="yearly">Yearly · Save 20%</Tabs.Tab>
            <Tabs.Indicator />
          </Tabs.List>
        </Tabs>
      </div>

      <Card.Group className="grid w-full grid-cols-1 gap-20 pt-16 md:grid-cols-3 md:items-stretch md:gap-6">
        {MEMBERSHIP_PLANS.map((plan) => {
          const priceMeta = getPlanPriceMeta(plan, billing);
          const isFeatured = plan.cardVariant === "featured";

          return (
            <PlanCard
              key={plan.id}
              variant={plan.cardVariant}
              shape={plan.cardShape}
              spotlight
              className={cn(isFeatured && "md:-my-3")}
            >
              {plan.filigree ? <Card.Filigree tone={plan.filigree} /> : null}

              <PlanCard.Emblem
                srcBase={plan.emblemBase}
                alt={`${plan.name} emblem`}
                effect={plan.emblemEffect}
              />

              <PlanCard.Header>
                {plan.badge ? (
                  <PlanCard.Badge>{plan.badge}</PlanCard.Badge>
                ) : null}
                <PlanCard.Title>{plan.name}</PlanCard.Title>
                <PlanCard.Price
                  amount={priceMeta.amount}
                  unit={priceMeta.unit}
                  sublabel={priceMeta.sublabel}
                />
              </PlanCard.Header>

              <PlanCard.Features variant={plan.featureVariant}>
                {plan.features.map((feature) => (
                  <PlanCard.Feature key={feature}>{feature}</PlanCard.Feature>
                ))}
              </PlanCard.Features>

              <PlanCard.Footer>
                <Button
                  variant={plan.ctaVariant}
                  className="w-full"
                  onClick={() => onSelectPlan?.(plan.id, billing)}
                >
                  {plan.ctaLabel}
                  {plan.ctaArrow ? (
                    <Button.Icon preset="slide-right">
                      <HugeiconsIcon
                        icon={ArrowRight02Icon}
                        strokeWidth={1.75}
                      />
                    </Button.Icon>
                  ) : null}
                </Button>
              </PlanCard.Footer>
            </PlanCard>
          );
        })}
      </Card.Group>

      <MoonGuarantee className="my-20">
        <MoonGuarantee.Seal />
        <MoonGuarantee.Copy />
      </MoonGuarantee>
    </section>
  );
}
