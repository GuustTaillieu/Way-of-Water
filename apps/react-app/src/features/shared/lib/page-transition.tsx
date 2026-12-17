import * as React from "react"
import { useAtomSet, useAtomValue } from "@effect/atom-react"
import { useNavigate, type UseNavigateResult } from "@tanstack/react-router"
import { Atom } from "effect/reactivity"
import { motion, useReducedMotion } from "motion/react"

const PAGE_EXIT_MS = 160

export const pageExitingAtom = Atom.make(false)

export function usePageTransitionNavigate(): UseNavigateResult<string> {
  const navigate = useNavigate()
  const setExiting = useAtomSet(pageExitingAtom)
  const reducedMotion = Boolean(useReducedMotion())
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
      setExiting(false)
    }
  }, [setExiting])

  return React.useCallback<UseNavigateResult<string>>(
    async (options) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }

      if (reducedMotion) {
        await navigate(options)
        return
      }

      setExiting(true)
      try {
        await new Promise<void>((resolve) => {
          timerRef.current = window.setTimeout(() => {
            timerRef.current = null
            resolve()
          }, PAGE_EXIT_MS)
        })
        await navigate(options)
      } finally {
        setExiting(false)
      }
    },
    [navigate, reducedMotion, setExiting]
  )
}

export function PageFade({
  delay = 0,
  className,
  children,
}: {
  readonly delay?: number
  readonly className?: string
  readonly children: React.ReactNode
}) {
  const isExiting = useAtomValue(pageExitingAtom)
  const reducedMotion = Boolean(useReducedMotion())

  return (
    <motion.div
      data-slot="page-fade"
      data-exiting={isExiting ? "true" : "false"}
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={
        isExiting && !reducedMotion
          ? { opacity: 0, y: -8 }
          : { opacity: 1, y: 0 }
      }
      transition={
        reducedMotion
          ? { duration: 0 }
          : isExiting
            ? { duration: PAGE_EXIT_MS / 1000, ease: [0.4, 0, 1, 1] }
            : { duration: 0.28, delay, ease: [0.22, 1, 0.36, 1] }
      }
      className={className}
    >
      {children}
    </motion.div>
  )
}
