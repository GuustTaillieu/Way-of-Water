import { describe, expect, it } from "bun:test"
import { createTabsController } from "../src/features/shared/components/tabs"
import {
  MEMBERSHIP_PLANS,
  formatPlanPrice,
  getPlanPriceMeta,
  type PlanId,
} from "../src/features/subscriptions/components/membership-section"

function requirePlan(id: PlanId) {
  const plan = MEMBERSHIP_PLANS.find((entry) => entry.id === id)
  if (!plan) throw new Error(`Missing plan ${id}`)
  return plan
}

describe("subscription tabs controller & pricing", () => {
  it("exposes createTabsController selection API cleanly", () => {
    const controller = createTabsController<"monthly" | "yearly">()
    expect(controller.getValue()).toBeUndefined()
    expect(typeof controller.select).toBe("function")
    expect(typeof controller.setValue).toBe("function")
  })

  it("exposes Member (free), recommended Spirit Member, and Soul Member tiers", () => {
    expect(MEMBERSHIP_PLANS.map((plan) => plan.id)).toEqual(["member", "spirit", "soul"])

    const member = requirePlan("member")
    const spirit = requirePlan("spirit")
    const soul = requirePlan("soul")

    expect(member.monthlyPrice).toBe(0)
    expect(member.yearlyMonthlyPrice).toBe(0)
    expect(getPlanPriceMeta(member, "monthly")).toEqual({
      amount: "€0",
      unit: undefined,
      sublabel: "Free forever",
    })

    expect(spirit.badge).toBe("RECOMMENDED")
    expect(formatPlanPrice(spirit, "monthly")).toBe("€14")
    expect(formatPlanPrice(spirit, "yearly")).toBe("€11")
    expect(getPlanPriceMeta(spirit, "yearly")).toEqual({
      amount: "€11",
      unit: "/ mo",
      sublabel: "7-day free trial · billed yearly",
    })

    expect(soul.yearlyMonthlyPrice).toBeLessThan(soul.monthlyPrice)
    expect(formatPlanPrice(soul, "monthly")).toBe("€24")
    expect(formatPlanPrice(soul, "yearly")).toBe("€19")
  })
})
