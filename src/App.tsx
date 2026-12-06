import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import i18n from './i18n'
import { demoProfile } from './data/demoProfile'
import { characterDetails } from './data/phrases'
import { getLocalizedEvaluationCopy } from './data/evaluationCopy'
import { classifyProfile } from './services/classification'
import { fetchLastFmProfile, LastFmApiError } from './services/lastfm'
import { parseSpotifyExportFile } from './services/spotifyExport'
import { consumeSpotifyAccessToken, fetchMusicProfile, SpotifyApiError, SpotifyAuthError, startSpotifyLogin } from './services/spotify'
import type { Evaluation } from './types'

const languages = [
  ['pt-BR', 'PT'], ['en', 'EN'], ['es', 'ES'], ['fr', 'FR'], ['de', 'DE'], ['ja', '日本語'],
] as const

function getSpotifyErrorMessage(error: unknown, translate: (key: string) => string) {
  if (error instanceof Error && error.message === 'insufficient_spotify_data') {
    return translate('insufficientData')
  }
  if (error instanceof SpotifyAuthError) {
    if (error.code === 'invalid_grant') return translate('spotifyAuthInvalidGrant')
    if (error.code === 'spotify_not_configured') return translate('spotifyNotConfigured')
    if (error.code === 'access_denied') return translate('spotifyDenied')
    if (error.code === 'auth_state_missing') return translate('spotifyAuthStateMissing')
    if (error.code === 'auth_session_missing') return translate('spotifyAuthSessionMissing')
    return translate('spotifyAuthFailed')
  }
  if (error instanceof Error && error.message === 'missing_auth_state') {
    return translate('spotifyAuthStateMissing')
  }
  if (error instanceof Error && error.message === 'spotify_redirect_origin_mismatch') {
    return translate('spotifyRedirectOriginMismatch')
  }
  if (error instanceof Error && error.message === 'invalid_spotify_redirect_uri') {
    return translate('spotifyRedirectUriInvalid')
  }
  if (error instanceof Error && error.message === 'missing_pkce_verifier') {
    return translate('spotifyAuthVerifierMissing')
  }
  if (error instanceof SpotifyApiError) {
    if ([401, 403].includes(error.status)) return translate('spotifyDataError')
    if (error.status === 429) return translate('spotifyRateLimited')
  }
  return translate('error')
}

function getLastFmErrorMessage(error: unknown, translate: (key: string) => string) {
  if (error instanceof Error && error.message === 'lastfm_not_configured') {
    return translate('lastFmNotConfigured')
  }
  if (error instanceof Error && error.message === 'lastfm_username_required') {
    return translate('lastFmUsernameRequired')
  }
  if (error instanceof LastFmApiError) {
    if ([6, 7].includes(error.code ?? 0)) return translate('lastFmProfileError')
    if ([10, 26].includes(error.code ?? 0)) return translate('lastFmApiKeyError')
    if (error.code === 29) return translate('lastFmRateLimited')
  }
  return translate('error')
}

function getSpotifyExportErrorMessage(error: unknown, translate: (key: string) => string) {
  if (error instanceof Error) {
    const messages: Record<string, string> = {
      spotify_export_unsupported_file: 'spotifyExportUnsupported',
      spotify_export_too_large: 'spotifyExportTooLarge',
      spotify_export_invalid_archive: 'spotifyExportInvalidArchive',
      spotify_export_invalid_json: 'spotifyExportInvalidJson',
      spotify_export_no_history: 'spotifyExportNoHistory',
      spotify_export_read_failed: 'spotifyExportReadFailed',
    }
    const key = messages[error.message]
    if (key) return translate(key)
  }
  return translate('spotifyExportReadFailed')
}

export default function App() {
  const { t } = useTranslation()
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [lastFmUsername, setLastFmUsername] = useState('')
  const [showSpotifyExportGuide, setShowSpotifyExportGuide] = useState(false)
  const processedSpotifyCallback = useRef(false)

  useEffect(() => {
    const url = new URL(window.location.href)
    const authError = url.searchParams.get('spotify_error')
    if (authError) {
      setError(getSpotifyErrorMessage(new SpotifyAuthError(authError, 400), t))
      window.history.replaceState({}, '', window.location.pathname)
      return
    }
    if (url.searchParams.get('spotify') !== 'connected' || processedSpotifyCallback.current) return
    processedSpotifyCallback.current = true
    setLoading(true)
    consumeSpotifyAccessToken()
      .then(token => {
        if (!token) throw new SpotifyAuthError('auth_session_missing', 401)
        return fetchMusicProfile(token)
      })
      .then(profile => setEvaluation(classifyProfile(profile)))
      .catch(error => setError(getSpotifyErrorMessage(error, t)))
      .finally(() => {
        setLoading(false)
        window.history.replaceState({}, '', window.location.pathname)
      })
  }, [t])

  function changeLanguage(language: string) {
    i18n.changeLanguage(language)
    localStorage.setItem('dunder_language', language)
    document.documentElement.lang = language
  }

  async function connect() {
    setError('')
    try {
      await startSpotifyLogin()
    } catch (error) {
      setError(getSpotifyErrorMessage(error, t))
    }
  }

  async function analyzeLastFm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const profile = await fetchLastFmProfile(lastFmUsername)
      setEvaluation(classifyProfile(profile))
    } catch (error) {
      setError(getLastFmErrorMessage(error, t))
    } finally {
      setLoading(false)
    }
  }

  async function analyzeSpotifyExport(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setError('')
    setLoading(true)
    try {
      const profile = await parseSpotifyExportFile(file)
      setEvaluation(classifyProfile(profile))
    } catch (error) {
      setError(getSpotifyExportErrorMessage(error, t))
    } finally {
      setLoading(false)
      input.value = ''
    }
  }

  function tryDemo() {
    setError('')
    setLoading(true)
    window.setTimeout(() => {
      setEvaluation(classifyProfile(demoProfile))
      setLoading(false)
    }, 900)
  }

  const localizedEvaluation = evaluation ? getLocalizedEvaluationCopy(evaluation, i18n.language) : null

  async function share() {
    if (!evaluation) return
    const shareData = {
      title: 'Dunder Wrapped',
      text: t('shareText', { character: evaluation.character }),
      url: window.location.href,
    }
    try {
      if (navigator.share) await navigator.share(shareData)
      else await copyLink()
    } catch {
      // User cancelled the native share sheet.
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  function reset() {
    setEvaluation(null)
    setError('')
  }

  return (
    <main className="app-shell">
      <header className="site-header">
        <div className="brand-mark"><span>DUNDER</span><strong>MIFFLIN</strong></div>
        <div className="language-picker" aria-label="Language">
          {languages.map(([code, label]) => (
            <button
              key={code}
              className={i18n.resolvedLanguage === code ? 'active' : ''}
              onClick={() => changeLanguage(code)}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <AnimatePresence mode="wait">
        {!evaluation ? (
          <motion.section
            key="landing"
            className="landing-card"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <div className="hero-photo">
              <img src="/office-main.png" alt="Jim, Pam, Dwight e Michael no escritório da Dunder Mifflin" />
            </div>
            <div className="landing-content">
              <div className="hr-label">{t('hr')}</div>
              <h1>{t('title')}</h1>
              <p className="subtitle">{t('description')}</p>
              {error && <p className="error-message">{error}</p>}
              <button className="spotify-button" onClick={connect}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.6 14.5a.75.75 0 0 1-1.03.25c-2.82-1.72-6.37-2.11-10.55-1.16a.75.75 0 1 1-.33-1.46c4.57-1.04 8.48-.59 11.66 1.34.36.22.47.68.25 1.03Zm1.47-3.3a.94.94 0 0 1-1.29.31c-3.23-1.99-8.15-2.56-11.97-1.4a.94.94 0 1 1-.55-1.8c4.37-1.33 9.82-.7 13.5 1.57.44.27.58.87.31 1.32Zm.13-3.43C14.43 7.5 8.42 7.31 4.75 8.44a1.12 1.12 0 1 1-.65-2.15c4.21-1.29 10.82-1.07 15.1 1.62a1.12 1.12 0 0 1-1.14 1.86Z" />
                </svg>
                <span className="spotify-button-desktop-label">{t('connect')}</span>
                <span className="spotify-button-mobile-label">{t('connectMobile')}</span>
              </button>
              <p className="mobile-login-help">{t('mobileLoginHelp')}</p>
              <div className="provider-divider"><span>{t('or')}</span></div>
              <form className="lastfm-form" onSubmit={analyzeLastFm}>
                <label htmlFor="lastfm-username">{t('lastFmUsername')}</label>
                <div className="lastfm-input-row">
                  <input
                    id="lastfm-username"
                    name="lastfm-username"
                    autoComplete="username"
                    maxLength={64}
                    required
                    value={lastFmUsername}
                    onChange={event => setLastFmUsername(event.target.value)}
                    placeholder={t('lastFmPlaceholder')}
                  />
                  <button type="submit">{t('lastFmAnalyze')}</button>
                </div>
              </form>
              <p className="lastfm-help">{t('lastFmPublicProfileHelp')}</p>
              <div className="provider-divider"><span>{t('or')}</span></div>
              <div className="spotify-export-form">
                <div className="spotify-export-heading">
                  <label htmlFor="spotify-export">{t('spotifyExportTitle')}</label>
                  <button
                    type="button"
                    className="spotify-export-guide-button"
                    aria-label={t('spotifyExportGuideButton')}
                    aria-controls="spotify-export-guide"
                    aria-expanded={showSpotifyExportGuide}
                    onClick={() => setShowSpotifyExportGuide(open => !open)}
                  >
                    !
                  </button>
                  <div
                    id="spotify-export-guide"
                    className="spotify-export-guide"
                    role="note"
                    hidden={!showSpotifyExportGuide}
                  >
                    <strong>{t('spotifyExportGuideTitle')}</strong>
                    <ol>
                      <li>{t('spotifyExportGuideStep1')}</li>
                      <li>{t('spotifyExportGuideStep2')}</li>
                      <li>{t('spotifyExportGuideStep3')}</li>
                    </ol>
                    <a href="https://www.spotify.com/account/privacy/" target="_blank" rel="noreferrer">
                      {t('spotifyExportGuideLink')}
                    </a>
                    <p className="spotify-export-privacy">{t('spotifyExportPrivacy')}</p>
                  </div>
                </div>
                <input
                  id="spotify-export"
                  name="spotify-export"
                  type="file"
                  accept=".zip,.json,application/zip,application/json"
                  disabled={loading}
                  onChange={analyzeSpotifyExport}
                />
                <p>{t('spotifyExportHelp')}</p>
              </div>
              <button className="demo-button" onClick={tryDemo}>{t('demo')}</button>
              <p className="privacy-copy">{t('confidentialText')} {t('michaelText')}</p>
            </div>
          </motion.section>
        ) : (
          <motion.section
            key="result"
            className="result-card"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <div className="report-header">
              <div className="brand-lockup"><span>DUNDER</span> MIFFLIN</div>
              <div className="report-title">{t('evaluation')}</div>
              <div className="confidential-stamp">{t('confidential')}</div>
            </div>
            <div className="result-grid">
              <aside className="character-panel" style={{ '--accent': characterDetails[evaluation.character].accent } as React.CSSProperties}>
                <div className="character-photo">
                  <img src={characterDetails[evaluation.character].portrait} alt={t('actorPortraitAlt', { character: evaluation.character })} />
                  <span className="employee-badge">EMPLOYEE<br />#{String(evaluation.character.length * 7).padStart(4, '0')}</span>
                </div>
                <a
                  className="photo-credit"
                  href={characterDetails[evaluation.character].photoPage}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t('photoCreditLabel')}: {characterDetails[evaluation.character].photoCredit} · Wikimedia Commons
                </a>
                <p className="identified">{t('identified')}</p>
                <h2>{evaluation.character}</h2>
                <p className="character-title">{evaluation.title}</p>
              </aside>

              <section className="evaluation-panel">
                <div className="evaluation-heading">
                  <span>{t('hrEvaluation')}</span>
                  <span>{new Date().getFullYear()}</span>
                </div>
                <div className="evaluation-copy">
                  <p><strong>{localizedEvaluation?.intro}</strong></p>
                  <p>{localizedEvaluation?.justification}</p>
                  <p>{localizedEvaluation?.dataComment}</p>
                  <blockquote>{localizedEvaluation?.humor}</blockquote>
                  <p className="conclusion">{localizedEvaluation?.conclusion}</p>
                </div>
                <div className="metrics">
                  <div><span>{t('topArtist')}</span><strong>{evaluation.profile.topArtists[0]?.name}</strong></div>
                  <div><span>{t('topTrack')}</span><strong>{evaluation.profile.topTracks[0]?.name}</strong></div>
                  <div><span>{t('artistCount')}</span><strong>{evaluation.profile.artistCount}</strong></div>
                  <div><span>{t('diversity')}</span><strong>{evaluation.profile.diversity}%</strong></div>
                </div>
                {evaluation.profile.recentCount === null && (
                  <p className="data-notice">{t('recentUnavailable')}</p>
                )}
                <div className="result-actions">
                  <button className="share-button" onClick={share}>{t('share')}</button>
                  <button className="copy-button" onClick={copyLink}>{copied ? t('copied') : t('copy')}</button>
                  <button className="retry-button" onClick={reset}>{t('retry')}</button>
                </div>
              </section>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {loading && (
          <motion.div className="loading-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="loading-paper">
              <div className="loading-spinner" />
              <strong>{t('loading')}</strong>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
