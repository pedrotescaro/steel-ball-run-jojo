import { useDeferredValue, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/ui';
import credits from '../data/image-credits.json';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useT } from '../i18n';
import { normalize } from '../services/search';
import { Sources } from './CharacterDetail';

const references = [
  { label: 'Steel Ball Run — mangá de Hirohiko Araki, edição oficial VIZ', url: 'https://www.viz.com/shonenjump/chapters/jojos-bizarre-adventure-part-7' },
  { label: 'JoJo’s Bizarre Encyclopedia — elenco da Parte 7', url: 'https://jojowiki.com/Category:Part_7_Characters' },
  { label: 'JoJo’s Bizarre Encyclopedia — personagens menores', url: 'https://jojowiki.com/Minor_Characters/Part_7' },
  { label: 'JoJo’s Bizarre Encyclopedia — personagens sem nome', url: 'https://jojowiki.com/Unnamed_Characters/Part_7' },
  { label: 'US Atlas — base geográfica para as divisas do mapa', url: 'https://github.com/topojson/us-atlas' },
  { label: 'JoJo Portal — arte oficial da adaptação', url: 'https://jojo-portal.com/en/anime/sbr/' },
  { label: 'Netflix Tudum — logo em inglês', url: 'https://www.netflix.com/tudum/steel-ball-run-jo-jos-bizarre-adventure' },
];

export default function Credits() {
  const t = useT();
  useDocumentTitle(t('Créditos e referências'), t('Fontes do catálogo, imagens, mapa e trilha do Steel Ball Run Archives.'));
  const [query, setQuery] = useState('');
  const term = useDeferredValue(normalize(query));
  const list = credits.filter(({ file }) => normalize(file).includes(term));
  return <>
    <PageHeader title={t('Créditos e referências')} lead={t('Steel Ball Run Archives é uma enciclopédia de fãs sobre o mangá da Parte 7 de JoJo’s Bizarre Adventure.')} />
    <div className="archive-wrap credits-page">
      <section className="record-section"><h2>{t('Fontes do catálogo')}</h2><p>{t('As fichas remetem aos capítulos do mangá e ao índice de referência da JoJo’s Bizarre Encyclopedia. Campos sem informação confirmada podem aparecer em branco.')}</p><Sources items={references.map((r) => ({ ...r, label: t(r.label) }))} /></section>
      <section className="record-section"><h2>{t('Arte e trilha')}</h2>
        <p>{t('Arte de capa: material de divulgação de Steel Ball Run: JoJo’s Bizarre Adventure. Retratos e ilustrações: Hirohiko Araki / LUCKY LAND COMMUNICATIONS / Shueisha, com arquivos catalogados pela JoJo’s Bizarre Encyclopedia.')}</p>
        <p>{t('Logo em inglês de Steel Ball Run recortado do material de divulgação do Netflix Tudum.')}</p>
        <p>{t('Painéis e cenas da linha do tempo têm a fonte indicada na legenda da imagem.')} <Link className="archive-text-link" to="/timeline">{t('Linha do Tempo')}</Link></p>
        <p>{t('A imagem da Steel Ball na demonstração do Spin foi fornecida para o projeto.')}</p>
        <p>{t('Trilha: tema de Steel Ball Run e a abertura “SPIN”, de Kroi, em arquivos fornecidos para o projeto.')}</p>
        <p>{t('Tipografia: Bricolage Grotesque, Plus Jakarta Sans e IBM Plex Mono. Ícones: Lucide.')}</p>
      </section>
      <section className="record-section"><h2>{t('Origem das imagens')}</h2>
        <label className="archive-search mb-5"><Search size={19} /><span className="sr-only">{t('Buscar créditos de imagem')}</span><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Buscar por personagem ou Stand…')} /></label>
        {list.length ? <ul className="image-credits-list">{list.map(({ file, source }) => <li key={file}>
          <a href={source} target="_blank" rel="noreferrer">{file.replace(/^images\/(?:characters\/|stands\/)?/, '').replace('.webp', '').replaceAll('-', ' ')} <ExternalLink size={13} /></a>
        </li>)}</ul> : <p>{t('Nenhuma imagem corresponde à busca.')}</p>}
      </section>
    </div>
  </>;
}
