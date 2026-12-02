import { ArrowRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { SpinDemonstration, type SpinMode, type SpinStep } from '../components/SpinDemonstration';
import { PageHeader, Spoiler } from '../components/ui';
import { characterById } from '../data/characters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useT } from '../i18n';
import { Sources } from './CharacterDetail';

const spinSources = [
  { label: 'JoJo’s Bizarre Encyclopedia — Spin', url: 'https://jojowiki.com/Spin' },
  { label: 'VIZ — Capítulos de Steel Ball Run', url: 'https://www.viz.com/shonenjump/chapters/jojos-bizarre-adventure-part-7' },
];

type Technique = {
  id: SpinMode;
  name: string;
  title: string;
  text: string;
  characters: string[];
  steps: [SpinStep, SpinStep, SpinStep];
  spoiler?: string;
};

const techniques: Technique[] = [
  {
    id: 'steel', name: 'Esferas de aço', title: 'A técnica dos Zeppeli',
    text: 'Gyro aplica rotação às esferas de aço da família Zeppeli. A energia transmitida no impacto pode mover músculos e alterar a pele, aplicações ligadas à tradição médica da família.',
    characters: ['gyro-zeppeli', 'gregorio-zeppeli'],
    steps: [
      { name: 'Girar', explanation: 'A técnica começa antes do arremesso, quando Gyro imprime rotação à esfera.' },
      { name: 'Lançar', explanation: 'A esfera atravessa o espaço enquanto continua a girar em torno do próprio eixo.' },
      { name: 'Transferir', explanation: 'No contato, a esfera transmite a rotação ao alvo.' },
    ],
  },
  {
    id: 'gold', name: 'Rotação Dourada', title: 'O Retângulo Áureo',
    text: 'Um retângulo de proporção áurea contém um quadrado e outro retângulo com a mesma proporção. Gyro ensina Johnny a reconhecer essa geometria na natureza e a usá-la como referência para produzir uma rotação mais duradoura.',
    characters: ['gyro-zeppeli', 'johnny-joestar'],
    steps: [
      { name: 'Proporção', explanation: 'O lado maior mede cerca de 1,618 vezes o lado menor.' },
      { name: 'Espiral', explanation: 'Arcos traçados nos quadrados menores formam a espiral de referência.' },
      { name: 'Aplicação', explanation: 'No mangá, reproduzir esse padrão permite intensificar e prolongar o giro.' },
    ],
  },
  {
    id: 'wrecking', name: 'Wrecking Ball', title: 'As esferas da Guarda Real',
    text: 'Wekapipo usa uma esfera com satélites menores. Mesmo quando um deles passa perto do alvo, a onda pode fazê-lo perder temporariamente a percepção do lado esquerdo do corpo e do espaço.',
    characters: ['wekapipo'],
    steps: [
      { name: 'Giro', explanation: 'Os satélites começam encaixados na esfera maior.' },
      { name: 'Satélites', explanation: 'Depois do lançamento, as esferas menores se separam e seguem trajetórias diferentes.' },
      { name: 'Onda', explanation: 'A proximidade do satélite já basta para que o alvo sinta o efeito.' },
    ],
  },
  {
    id: 'horse', name: 'Rotação a cavalo', title: 'A energia do galope',
    text: 'O cavaleiro aproveita o movimento natural do cavalo para aplicar a Rotação Dourada com uma força que o corpo humano sozinho não produz.',
    characters: ['johnny-joestar', 'gyro-zeppeli'],
    steps: [
      { name: 'Galope', explanation: 'O cavalo precisa estar no seu ritmo natural para gerar o movimento buscado pelo cavaleiro.' },
      { name: 'Estribos', explanation: 'O movimento passa dos estribos pelo corpo do cavaleiro até o braço.' },
      { name: 'Arremesso', explanation: 'A energia do galope se soma à rotação aplicada no lançamento.' },
    ],
    spoiler: 'Essa rotação permite a Gyro manifestar Ball Breaker e a Johnny alcançar Tusk ACT4 nos confrontos finais.',
  },
];

export default function Spin() {
  const t = useT();
  useDocumentTitle('Spin', t('Como funcionam as esferas de aço, a Rotação Dourada e o Wrecking Ball.'));
  const [params, setParams] = useSearchParams();
  const technique = techniques.find(({ id }) => id === params.get('tecnica')) ?? techniques[0];

  return (
    <>
      <PageHeader title="Spin" lead={t('Veja como o giro é criado, atravessa o espaço e passa de um objeto a outro nas técnicas da Parte 7.')} />
      <section className="archive-wrap">
        <div className="spin-tabs" role="group" aria-label={t('Técnicas do Spin')}>
          {techniques.map(({ id, name }) => (
            <button type="button" aria-pressed={technique.id === id} key={id} onClick={() => setParams({ tecnica: id }, { replace: true })}>{t(name)}</button>
          ))}
        </div>
        <div className="spin-panel">
          <SpinDemonstration key={technique.id} mode={technique.id} steps={technique.steps.map((s) => ({ ...s, name: t(s.name), explanation: t(s.explanation) })) as Technique['steps']} />
          <article aria-live="polite">
            <h2>{t(technique.title)}</h2>
            <p>{t(technique.text)}</p>
            <div className="stand-links">
              {technique.characters.map((id) => <Link key={id} to={'/characters/' + id}>{characterById.get(id)?.name} <ArrowRight size={14} aria-hidden /></Link>)}
            </div>
            {technique.spoiler && <div className="mt-5"><Spoiler label={t('Consequências nos capítulos finais')}><p>{t(technique.spoiler)}</p></Spoiler></div>}
          </article>
        </div>
        <Sources items={spinSources} />
      </section>
    </>
  );
}
