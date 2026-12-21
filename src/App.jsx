import React, { Suspense, lazy, useState, useCallback, useEffect } from 'react'
import LandingPage from './pages/LandingPage.jsx'
import Portal from './pages/Portal.jsx'
import TeamPage from './pages/TeamPage.jsx'
import OurStory from './pages/OurStory.jsx'
import Navbar from './components/Navbar.jsx'
import LoginModal from './components/LoginModal.jsx'
import { Etoile } from './components/Commun.jsx'
import { changerDePage } from './lib/transition.js'
import useAudioPlayer from './components/AudioPlayer.jsx'
import {
  parseOAuthCallback,
  fetchDiscordUser,
  fetchDiscordGuildMember,
  saveSession,
  loadSession,
  clearSession,
  LUNAVERSE_GUILD_ID,
  ROLE_ADMIN_ID,
  ROLE_MEMBER_ID,
  ADMIN_USER_IDS,
} from './lib/discord.js'

// Firebase ne se charge que pour l'administration
const AdminTeam = lazy(() => import('./pages/AdminTeam.jsx'))
const Charte = lazy(() => import('./pages/Charte.jsx'))

/* ============================================================
   App — Root component
   Manages Discord OAuth2 auth, routing, and global audio
   ============================================================ */

const PAGE_PATHS = {
  landing: '/',
  portal: '/portail',
  team: '/equipe',
  'our-story': '/histoire',
  'admin-team': '/admin',
  charte: '/charte',
}

const pageFromPath = () => {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  return Object.keys(PAGE_PATHS).find(page => PAGE_PATHS[page] === path) || 'landing'
}

// Pages réservées : on redirige si l'utilisateur n'y a pas accès
const allowedPage = (page, user) => {
  if (page === 'portal' && !user) return 'landing'
  if (page === 'admin-team' && user?.role !== 'admin') return user ? 'portal' : 'landing'
  return page
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(pageFromPath) // clé de PAGE_PATHS
  const [user, setUser] = useState(null) // null | { name, role, avatar, avatarUrl, id }
  const [showLogin, setShowLogin] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)

  // Change de page et met l'URL à jour (lien partageable + bouton retour)
  const navigate = useCallback((page, { replace = false } = {}) => {
    const path = PAGE_PATHS[page]
    if (window.location.pathname !== path) {
      window.history[replace ? 'replaceState' : 'pushState'](null, '', path)
    }
    const afficher = () => {
      setCurrentPage(page)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    if (replace) afficher() // redirection automatique : pas d'animation
    else changerDePage(afficher)
  }, [])

  useEffect(() => {
    const onPopState = () => setCurrentPage(allowedPage(pageFromPath(), user))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [user])

  // Audio player — active on landing + team pages
  const audio = useAudioPlayer(currentPage)

  // Determine user role
  const getRole = (memberInfo, discordUser) => {
    // Override d'urgence si tu as mis ton ID en dur dans discord.js
    if (discordUser && ADMIN_USER_IDS.includes(discordUser.id)) return 'admin'

    if (!memberInfo || !memberInfo.roles) return 'member' // fallback to member if fetch fails
    if (memberInfo.roles.includes(ROLE_ADMIN_ID)) return 'admin'
    if (memberInfo.roles.includes(ROLE_MEMBER_ID)) return 'member'
    return 'member' 
  }

  // On mount: check for saved session or OAuth callback
  useEffect(() => {
    const init = async () => {
      // 1. Check for OAuth2 callback in URL hash
      const callback = parseOAuthCallback()
      if (callback) {
        window.location.hash = '' // Clear hash from URL
        try {
          const discordUser = await fetchDiscordUser(callback.access_token)
          // Tente de récupérer les infos du membre sur le serveur
          const memberInfo = await fetchDiscordGuildMember(callback.access_token, LUNAVERSE_GUILD_ID)
          
          console.log('--- DEBUG DISCORD ---')
          console.log('User ID:', discordUser?.id)
          console.log('Member Info:', memberInfo)
          console.log('Roles found:', memberInfo?.roles)
          console.log('---------------------')

          const role = getRole(memberInfo, discordUser)
          
          const session = saveSession({ ...discordUser, lunaRole: role }, callback.access_token)
          setUser({
            id: session.id,
            name: session.global_name || session.username,
            role: session.lunaRole || 'member',
            avatar: session.avatar,
            avatarUrl: session.avatarUrl,
          })
          navigate('portal', { replace: true })
        } catch (err) {
          console.error('[Discord OAuth] Error fetching user:', err)
        }
        setAuthLoading(false)
        return
      }

      // 2. Check for saved session in localStorage
      const session = loadSession()
      if (session) {
        const sessionUser = {
          id: session.id,
          name: session.global_name || session.username,
          role: session.lunaRole || 'member',
          avatar: session.avatar,
          avatarUrl: session.avatarUrl,
        }
        setUser(sessionUser)
        // L'accueil renvoie au portail ; un lien direct garde sa page
        const requested = pageFromPath()
        navigate(allowedPage(requested === 'landing' ? 'portal' : requested, sessionUser), { replace: true })
      } else {
        navigate(allowedPage(pageFromPath(), null), { replace: true })
      }
      setAuthLoading(false)
    }

    init()
  }, [])

  const handleLogout = useCallback(() => {
    clearSession()
    setUser(null)
    navigate('landing')
  }, [])

  // Show loading while checking auth
  if (authLoading) {
    return <div className="chargement" role="status" aria-label="Chargement"><Etoile /></div>
  }

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <Navbar
        user={user}
        currentPage={currentPage}
        audio={audio}
        onNavigate={navigate}
        onLoginClick={() => setShowLogin(true)}
        onLogout={handleLogout}
      />

      {currentPage === 'landing' && (
        <LandingPage user={user} onNavigate={navigate} onJoinClick={() => setShowLogin(true)} />
      )}
      {currentPage === 'portal' && user && <Portal user={user} onNavigate={navigate} />}
      {currentPage === 'team' && <TeamPage onNavigate={navigate} />}
      {currentPage === 'our-story' && <OurStory onNavigate={navigate} />}
      {currentPage === 'charte' && (
        <Suspense fallback={<div className="chargement" role="status" aria-label="Chargement"><Etoile /></div>}>
          <Charte onNavigate={navigate} />
        </Suspense>
      )}
      {currentPage === 'admin-team' && user?.role === 'admin' && (
        <Suspense fallback={<div className="chargement" role="status" aria-label="Chargement"><Etoile /></div>}>
          <AdminTeam onNavigate={navigate} />
        </Suspense>
      )}

      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </div>
  )
}
