import { useEffect } from 'react'
import { isDemoData } from '../api/queries'
import { useI18n } from '../i18n/I18nContext'

/** Sets the browser tab title, e.g. "Demo · Members · Entropy". */
export function usePageTitle(title: string) {
  const { t } = useI18n()
  useEffect(() => {
    document.title = [isDemoData ? t('demo.title') : null, title, 'Entropy'].filter(Boolean).join(' · ')
  }, [title, t])
}
