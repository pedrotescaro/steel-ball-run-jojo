import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Link2, RotateCcw, Share2, Sparkles, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SmartImage } from '../components/SmartImage';
import { characters } from '../data/characters';
import { characterQuiz, quizzes, scoreQuiz, type QuizDef } from '../data/quiz';
import { lateStands, stands } from '../data/stands';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useI18n } from '../i18n';

const ease = [0.22, 1, 0.36, 1] as const;

function resultInfo(quiz: QuizDef, id: string) {
  if (quiz.id === 'character') {
    const c = characters.find((x) => x.id === id);
    return c && { name: c.name, image: c.image, to: `/characters/${c.id}`, sub: c.stands.filter((s) => !lateStands.has(s)).map((s) => stands.find((x) => x.id === s)?.name).filter(Boolean).join(' · ') };
  }
  const s = stands.find((x) => x.id === id);
  return s && { name: s.name, image: s.image, to: `/stands/${s.id}`, sub: s.users.map((u) => characters.find((x) => x.id === u)?.name).filter(Boolean).join(' · ') };
}

export default function Quiz() {
  const { lang, t } = useI18n();
  const params = useParams();
  const navigate = useNavigate();
  const quiz = quizzes.find((q) => q.id === params.quiz);
  const shared = quiz?.results.find((r) => r.id === params.result);
  const [picks, setPicks] = useState<number[]>([]);
  const reduce = useReducedMotion();
  useDocumentTitle(quiz ? quiz.title[lang] : t('Quiz'), t('Descubra qual personagem de Steel Ball Run você seria e qual Stand você teria.'));

  // Each result has its own address (/quiz/character/gyro-zeppeli), so a shared link previews that result.
  const open = (id: string | null, result?: string) => {
    setPicks([]);
    navigate('/quiz' + (id ? '/' + id : '') + (result ? '/' + result : ''), { replace: !!result });
    window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
  };

  const choose = (answer: number) => {
    if (!quiz) return;
    const next = [...picks, answer];
    if (next.length < quiz.questions.length) return setPicks(next);
    open(quiz.id, scoreQuiz(quiz, next).id);
  };

  const step = picks.length;
  const view = !quiz ? 'menu' : shared ? 'result' : 'question';
  const key = view === 'question' ? `${quiz!.id}-${step}` : view + (shared?.id ?? '');

  return (
    <div className="archive-wrap quiz-page">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={key}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.32, ease } }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, transition: { duration: 0.16 } }}>

          {view === 'menu' && (
            <>
              <header className="quiz-head">
                <p className="quiz-eyebrow"><Sparkles size={14} aria-hidden /> {t('Quiz')}</p>
                <h1>{t('Quem você seria na corrida?')}</h1>
                <p>{t('Dois testes rápidos, seis perguntas cada. Sem spoilers.')}</p>
              </header>
              <div className="quiz-picks">
                {quizzes.map((q) => {
                  return (
                    <button key={q.id} type="button" className="quiz-pick" onClick={() => open(q.id)}>
                      <span className="quiz-pick-art">
                        {q.results.slice(0, 3).map((r) => {
                          const info = resultInfo(q, r.id);
                          return info?.image && <SmartImage key={r.id} src={info.image} alt="" />;
                        })}
                      </span>
                      <span className="quiz-pick-kind">{q === characterQuiz ? <UserRound size={14} aria-hidden /> : <Sparkles size={14} aria-hidden />} {q === characterQuiz ? t('Personagem') : 'Stand'}</span>
                      <strong>{q.title[lang]}</strong>
                      <span className="quiz-pick-lead">{q.lead[lang]}</span>
                      <span className="quiz-pick-go">{t('Começar')} <ArrowRight size={15} aria-hidden /></span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {view === 'question' && quiz && (
            <section className="quiz-card" aria-labelledby="quiz-question">
              <div className="quiz-top">
                <button type="button" className="quiz-back" onClick={() => (step ? setPicks(picks.slice(0, -1)) : open(null))}>
                  <ArrowLeft size={15} aria-hidden /> {step ? t('Voltar') : t('Quizzes')}
                </button>
                <span className="quiz-count">{step + 1} / {quiz.questions.length}</span>
              </div>
              <div className="quiz-progress" aria-hidden>
                <motion.span initial={false} animate={{ scaleX: (step + 1) / quiz.questions.length }} transition={{ duration: 0.4, ease }} />
              </div>
              <p className="quiz-kicker">{quiz.title[lang]}</p>
              <h1 id="quiz-question">{quiz.questions[step].text[lang]}</h1>
              <ol className="quiz-answers">
                {quiz.questions[step].answers.map((a, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => choose(i)}>
                      <span className="quiz-letter" aria-hidden>{'ABCD'[i]}</span>
                      <span>{a.text[lang]}</span>
                      <ArrowRight size={16} className="quiz-answer-arrow" aria-hidden />
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {view === 'result' && quiz && shared && <Result quiz={quiz} id={shared.id} why={shared.why[lang]} onRetry={() => open(quiz.id)} onMenu={() => open(quiz.id === 'character' ? 'stand' : 'character')} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Result({ quiz, id, why, onRetry, onMenu }: { quiz: QuizDef; id: string; why: string; onRetry: () => void; onMenu: () => void }) {
  const { t, tc } = useI18n();
  const found = resultInfo(quiz, id);
  const info = found && { ...found, name: tc(found.name), sub: found.sub.split(' · ').map(tc).join(' · ') };
  const [copied, setCopied] = useState(false);
  if (!info) return null;
  const isCharacter = quiz.id === 'character';
  const headline = isCharacter ? t('Você seria') : t('Seu Stand seria');

  const share = async () => {
    const url = window.location.href;
    const text = `${headline} ${info.name} — Steel Ball Run Archives`;
    if (navigator.share) {
      try { await navigator.share({ title: text, text, url }); return; } catch { /* closed or unsupported: copy instead */ }
    }
    await navigator.clipboard?.writeText(url).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="quiz-result" aria-live="polite">
      <div className="quiz-result-art">
        <SmartImage src={info.image} alt={info.name} eager />
      </div>
      <div className="quiz-result-copy">
        <p className="quiz-kicker">{headline}</p>
        <h1>{info.name}</h1>
        {info.sub && <p className="quiz-result-sub">{isCharacter ? 'Stand · ' : t('Usuário') + ' · '}{info.sub}</p>}
        <p className="quiz-result-why">{why}</p>
        <div className="quiz-result-actions">
          <Link to={info.to} className="quiz-primary">{isCharacter ? t('Ver ficha do personagem') : t('Ver ficha do Stand')} <ArrowRight size={15} aria-hidden /></Link>
          <button type="button" className="quiz-secondary" onClick={share}>
            {copied ? <><Check size={15} aria-hidden /> {t('Link copiado')}</> : <>{'share' in navigator ? <Share2 size={15} aria-hidden /> : <Link2 size={15} aria-hidden />} {t('Compartilhar')}</>}
          </button>
        </div>
        <div className="quiz-result-more">
          <button type="button" onClick={onRetry}><RotateCcw size={14} aria-hidden /> {t('Refazer')}</button>
          <button type="button" onClick={onMenu}>{isCharacter ? t('Fazer o quiz de Stand') : t('Fazer o quiz de personagem')}</button>
        </div>
      </div>
    </section>
  );
}
