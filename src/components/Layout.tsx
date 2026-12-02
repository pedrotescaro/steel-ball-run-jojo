import { AnimatePresence, motion, useIsPresent, useReducedMotion, type Variants } from 'framer-motion';
import { ArrowRight, Check, ExternalLink, Eye, EyeOff, Heart, Shuffle } from 'lucide-react';
import { forwardRef, Suspense, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { useAppState } from '../context/AppState';
import { LANGS, useI18n, useT } from '../i18n';
import { asset } from '../lib/asset';
import { AudioPlayer } from './AudioPlayer';
import { Logo } from './Logo';
import { PageSkeleton } from './PageSkeleton';

const NAV = [
  { to: '/characters', label: 'Personagens' },
  { to: '/stands', label: 'Stands' },
  { to: '/race-map', label: 'Mapa da Corrida' },
  { to: '/timeline', label: 'Linha do Tempo' },
  { to: '/spin', label: 'Spin' },
  { to: '/compare', label: 'Comparar' },
  { to: '/quiz', label: 'Quiz' },
];

export function useRandomCharacter() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return async () => {
    const { characters } = await import('../data/characters');
    const pool = characters.filter((c) => pathname.replace(/\/$/, '') !== '/characters/' + c.id);
    navigate(`/characters/${pool[Math.floor(Math.random() * pool.length)].id}`);
  };
}

function SpoilerToggle() {
  const { spoilers, setSpoilers } = useAppState();
  const t = useT();
  return (
    <button
      type="button"
      onClick={() => setSpoilers(!spoilers)}
      aria-pressed={spoilers}
      title={spoilers ? t('Spoilers visíveis — clique para ocultar') : t('Spoilers ocultos — clique para revelar')}
      className="header-spoilers"
    >
      {spoilers ? <Eye size={15} aria-hidden /> : <EyeOff size={15} aria-hidden />}
      <span>{spoilers ? t('Spoilers visíveis') : t('Spoilers ocultos')}</span>
    </button>
  );
}

function LangSwitch({ onOpen }: { onOpen: () => void }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef(false);

  useEffect(() => {
    if (!open) return;
    if (focusOnOpen.current) root.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  function closeAndFocus() {
    setOpen(false);
    trigger.current?.focus();
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (open && event.key === 'Escape') {
      event.stopPropagation();
      closeAndFocus();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (!open) {
      onOpen();
      focusOnOpen.current = true;
      setOpen(true);
      return;
    }
    const items = Array.from(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? []);
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 :
      event.key === 'ArrowDown' ? (index + 1) % items.length : (Math.max(index, 0) + items.length - 1) % items.length;
    items[next]?.focus();
  }

  const current = LANGS.find((l) => l.id === lang)!;
  return (
    <div ref={root} className="lang-switch" onKeyDown={onKeyDown}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <button ref={trigger} type="button" className="lang-switch-button" aria-haspopup="menu" aria-expanded={open}
        aria-controls={open ? 'language-options' : undefined} aria-label={t('Idioma') + ': ' + current.label}
        onClick={(event) => {
          if (open) { setOpen(false); return; }
          onOpen();
          focusOnOpen.current = event.detail === 0;
          setOpen(true);
        }}>
        <img className="language-flag" src={asset(`images/flags/${current.flag}.svg`)} alt="" width={20} height={14} />
        <span className="lang-switch-code">{current.short}</span>
      </button>
      {open && (
        <ul id="language-options" role="menu" aria-label={t('Idioma')} className="lang-switch-menu">
          {LANGS.map((l) => (
            <li key={l.id} role="none">
              <button type="button" role="menuitemradio" aria-checked={l.id === lang} lang={l.locale}
                onClick={() => { setLang(l.id); closeAndFocus(); }}>
                <img className="language-flag" src={asset(`images/flags/${l.flag}.svg`)} alt="" width={20} height={14} />
                <span>{l.label}</span>
                {l.id === lang && <Check size={14} aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Header() {
  const { pathname } = useLocation();
  const { favorites } = useAppState();
  const random = useRandomCharacter();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const overHero = pathname === '/' && !scrolled;
  const reduce = useReducedMotion();
  const t = useT();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeMenu(); };
    document.addEventListener('keydown', onKey);
    const wide = window.matchMedia('(min-width: 84rem)');
    const onWide = () => { if (wide.matches) setMenu(false); };
    wide.addEventListener('change', onWide);
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
      root.style.overflow = previous;
    };
  }, [menu]);

  function closeMenu() {
    setMenu(false);
    menuButton.current?.focus({ preventScroll: true });
  }

  const linkCls = (active: boolean) =>
    `relative px-1 py-1 text-[13.5px] transition-colors ${active ? 'text-sky' : 'text-surface/85 hover:text-surface'}`;

  return (
    <>
    {menu && <div className="menu-backdrop" aria-hidden onClick={closeMenu} />}
    <header
      className="site-header"
      data-scrolled={scrolled || undefined}
      data-over-hero={overHero || undefined}
      data-menu-open={menu || undefined}
      onBlur={(event) => { if (menu && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(false); }}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-surface focus:text-ink focus:px-3 focus:py-2">
        {t('Pular para o conteúdo')}
      </a>
      <div className="site-header-bar archive-wrap">
        <Logo />
        <nav className="site-desktop-nav" aria-label={t('Principal')}>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => linkCls(isActive) + ' whitespace-nowrap'}>
              {({ isActive }) => (
                <>
                  {t(n.label)}
                  {isActive && <motion.span layoutId="nav-underline" className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-sky" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="site-header-actions">
          <LangSwitch onOpen={() => setMenu(false)} />
          <div className="header-spoilers-inline">
            <SpoilerToggle />
          </div>
          <button
            type="button"
            onClick={random}
            title={t('Personagem aleatório')}
            aria-label={t('Descobrir um personagem aleatório')}
            className="group header-action"
          >
            <Shuffle size={15} className="transition-transform duration-500 group-hover:rotate-180" />
          </button>
          <Link
            to="/favorites"
            aria-label={`${t('Favoritos')} (${favorites.length})`}
            className="header-action"
          >
            <Heart size={15} />
            <AnimatePresence>
              {favorites.length > 0 && (
                <motion.span
                  key={favorites.length}
                  initial={{ scale: 0.3 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-berry px-1 font-mono text-[10px] text-surface"
                >
                  {favorites.length}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <button
            type="button"
            ref={menuButton}
            onClick={() => setMenu((m) => !m)}
            className="burger"
            aria-expanded={menu}
            aria-controls={menu ? 'mobile-menu' : undefined}
            aria-label={menu ? t('Fechar menu') : t('Abrir menu')}
          >
            <span aria-hidden><i /><i /><i /></span>
          </button>
        </div>
      </div>

        {menu && (
          <motion.nav
            id="mobile-menu"
            initial={reduce ? false : { y: -6, opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } }}
            className="mobile-menu"
            aria-label={t('Menu móvel')}
          >
            <ul className="archive-wrap mobile-menu-list">
              {[...NAV, { to: '/favorites', label: 'Favoritos' }].map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} className="mobile-menu-link" onClick={closeMenu}>
                    {t(n.label)}
                    <ArrowRight size={16} aria-hidden />
                  </NavLink>
                </li>
              ))}
              <li className="mobile-menu-foot"><SpoilerToggle /></li>
            </ul>
          </motion.nav>
        )}
    </header>
    </>
  );
}

const FOOTER_GROUPS = [
  { title: 'Arquivo', links: [{ to: '/characters', label: 'Personagens' }, { to: '/stands', label: 'Stands' }, { to: '/compare', label: 'Comparar' }, { to: '/favorites', label: 'Favoritos' }] },
  { title: 'A corrida', links: [{ to: '/race-map', label: 'Mapa da Corrida' }, { to: '/timeline', label: 'Linha do Tempo' }, { to: '/spin', label: 'Spin' }, { to: '/quiz', label: 'Quiz' }] },
];

function Footer() {
  const random = useRandomCharacter();
  const t = useT();
  return (
    <footer className="site-footer">
      <div className="archive-wrap footer-main">
        <div className="footer-brand">
          <Logo footer />
          <p>{t('Um arquivo de fãs dedicado à corrida e aos personagens de Steel Ball Run, de Hirohiko Araki.')}</p>
          <button type="button" className="footer-pill" onClick={random}><Shuffle size={14} aria-hidden /> {t('Personagem aleatório')}</button>
        </div>

        {FOOTER_GROUPS.map((group) => (
          <nav key={group.title} className="footer-col" aria-label={t(group.title)}>
            <h2>{t(group.title)}</h2>
            <ul>{group.links.map(({ to, label }) => <li key={to}><NavLink to={to}>{t(label)}</NavLink></li>)}</ul>
          </nav>
        ))}

        <nav className="footer-col" aria-label={t('Fontes e créditos')}>
          <h2>{t('Créditos')}</h2>
          <ul>
            <li><NavLink to="/credits">{t('Imagens e referências')}</NavLink></li>
            <li><a href="https://jojowiki.com" target="_blank" rel="noreferrer">JoJo’s Encyclopedia <ExternalLink size={12} aria-hidden /></a></li>
          </ul>
        </nav>
      </div>
      <div className="archive-wrap footer-bottom">
        <p>Steel Ball Run © Hirohiko Araki / LUCKY LAND COMMUNICATIONS / SHUEISHA.</p>
        <p>{t('Projeto de fã, sem fins lucrativos.')}</p>
      </div>
    </footer>
  );
}

const routeOrder = ['/', ...NAV.map(({ to }) => to), '/favorites', '/credits'];

const routeSection = (pathname: string) => '/' + (pathname.split('/')[1] ?? '');
const routeMotion: Variants = {
  enter: (offset: number) => ({ opacity: 0.65, x: offset }),
  current: { opacity: 1, x: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
  exit: (offset: number) => ({ opacity: 0, x: -offset / 2, transition: { duration: 0.16, ease: 'easeOut' } }),
};

const RouteTransition = forwardRef<HTMLDivElement, { offset: number; children: ReactNode }>(function RouteTransition({ offset, children }, ref) {
  const present = useIsPresent();
  return (
    <motion.div ref={ref} custom={offset} variants={routeMotion} initial="enter" animate="current" exit="exit"
      className="archive-route" inert={!present} aria-hidden={!present}>
      {children}
    </motion.div>
  );
});

export function Layout() {
  const location = useLocation();
  const outlet = useOutlet();
  const main = useRef<HTMLElement>(null);
  const activePath = useRef(location.pathname);
  const reduce = useReducedMotion();
  const priorSection = routeOrder.indexOf(routeSection(activePath.current));
  const nextSection = routeOrder.indexOf(routeSection(location.pathname));
  const offset = reduce || priorSection < 0 || nextSection < 0 ? 0 : Math.sign(nextSection - priorSection) * 24;
  useEffect(() => {
    if (activePath.current === location.pathname) return;
    activePath.current = location.pathname;
    window.scrollTo({ top: 0, behavior: 'instant' });
    main.current?.focus({ preventScroll: true });
  }, [location.pathname]);

  return (
    <>
      <Header />
      <main ref={main} id="main" tabIndex={-1}>
        <AnimatePresence initial={false} mode="popLayout" custom={offset}>
          <RouteTransition key={location.pathname} offset={offset}>
            <Suspense fallback={<PageSkeleton />}>
              {outlet}
            </Suspense>
          </RouteTransition>
        </AnimatePresence>
      </main>
      <Footer />
      <AudioPlayer />
    </>
  );
}
