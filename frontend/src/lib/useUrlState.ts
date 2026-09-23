import { useSearchParams } from 'react-router'

/**
 * Returns a setter that merges changes into the URL query string. Empty values and
 * "all" remove the key, so default views keep a clean URL. Uses replace, so typing in a
 * search box doesn't flood the browser history.
 */
export function useUrlState() {
  const [, setParams] = useSearchParams()
  return (changes: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(changes)) {
          if (v === null || v === '' || v === 'all') next.delete(k)
          else next.set(k, v)
        }
        return next
      },
      { replace: true },
    )
}
