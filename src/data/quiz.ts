import type { Lang } from '../i18n';

/** Text in each interface language. */
export type Local = Record<Lang, string>;
export interface QuizAnswer { text: Local; points: Record<string, number> }
export interface QuizQuestion { text: Local; answers: QuizAnswer[] }
export interface QuizResult { id: string; why: Local }
export interface QuizDef {
  id: 'character' | 'stand';
  title: Local;
  lead: Local;
  questions: QuizQuestion[];
  /** In tie-break order. */
  results: QuizResult[];
}

const L = (pt: string, en: string, ja: string): Local => ({ pt, en, ja });
const A = (text: Local, points: Record<string, number>): QuizAnswer => ({ text, points });

export const characterQuiz: QuizDef = {
  id: 'character',
  title: L('Qual personagem você seria?', 'Which character would you be?', 'あなたはどのキャラクター？'),
  lead: L(
    'Seis perguntas sobre como você correria de costa a costa.',
    'Six questions about how you would ride coast to coast.',
    '大陸横断レースをどう走るか、6つの質問。',
  ),
  questions: [
    {
      text: L('Uma corrida de 6.000 km começa amanhã. Por que você se inscreveu?', 'A 6,000 km race starts tomorrow. Why did you sign up?', '明日、6,000kmのレースが始まる。参加した理由は？'),
      answers: [
        A(L('Para recuperar algo que perdi', 'To get back something I lost', '失ったものを取り戻すため'), { 'johnny-joestar': 2 }),
        A(L('Para salvar alguém, custe o que custar', 'To save someone, whatever it takes', 'どんな代償を払っても、誰かを救うため'), { 'gyro-zeppeli': 2, 'lucy-steel': 1 }),
        A(L('Pelo prêmio e pelo topo — nada menos', 'For the prize and the top spot, nothing less', '賞金と頂点のため。それ以外はいらない'), { 'diego-brando': 2, 'funny-valentine': 1 }),
        A(L('Pela aventura: a sorte vai me ajudar', 'For the adventure: luck will see me through', '冒険のため。運が味方してくれる'), { pocoloco: 2 }),
      ],
    },
    {
      text: L('Qual é o seu maior trunfo?', 'What is your greatest strength?', 'あなたの一番の武器は？'),
      answers: [
        A(L('Persistência teimosa', 'Stubborn persistence', '頑固なまでの粘り強さ'), { 'johnny-joestar': 2 }),
        A(L('Técnica e precisão', 'Technique and precision', '技術と正確さ'), { 'gyro-zeppeli': 2 }),
        A(L('Instinto e velocidade', 'Instinct and speed', '本能とスピード'), { 'diego-brando': 2 }),
        A(L('Coragem mesmo com medo', 'Courage even when afraid', '怖くても踏み出す勇気'), { 'lucy-steel': 2 }),
      ],
    },
    {
      text: L('Alguém trapaceia contra você no meio do deserto. E aí?', 'Someone cheats you in the middle of the desert. Now what?', '砂漠の真ん中で誰かにだまされた。どうする？'),
      answers: [
        A(L('Revido na hora', 'I hit back right away', 'すぐにやり返す'), { 'johnny-joestar': 2, 'diego-brando': 1 }),
        A(L('Uma piada, depois uma lição', 'A joke first, then a lesson', 'まずジョーク、それから教訓'), { 'gyro-zeppeli': 2, pocoloco: 1 }),
        A(L('Penso no bem maior: alguns sacrifícios são necessários', 'I think of the greater good: some sacrifices are needed', '大義のためなら、多少の犠牲は仕方ない'), { 'funny-valentine': 2 }),
        A(L('Fico em silêncio e uso isso a meu favor depois', 'I stay quiet and use it to my advantage later', '黙っておいて、あとで自分の有利に使う'), { 'lucy-steel': 2, 'diego-brando': 1 }),
      ],
    },
    {
      text: L('Como você lida com regras?', 'How do you deal with rules?', 'ルールとの付き合い方は？'),
      answers: [
        A(L('Sigo as minhas próprias', 'I follow my own', '自分のルールに従う'), { 'gyro-zeppeli': 2, 'johnny-joestar': 1 }),
        A(L('Regras existem para servir a quem governa', 'Rules exist to serve whoever is in charge', 'ルールは治める者のためにある'), { 'funny-valentine': 2 }),
        A(L('Quebro, se ninguém estiver olhando', 'I break them if nobody is watching', '誰も見ていなければ破る'), { 'diego-brando': 2 }),
        A(L('Nem penso nisso, vou no fluxo', 'I don’t think about it, I go with the flow', '気にしない。流れに任せる'), { pocoloco: 2 }),
      ],
    },
    {
      text: L('Qual frase combina mais com você?', 'Which line fits you best?', 'あなたに一番合う言葉は？'),
      answers: [
        A(L('“Ainda estou no zero, mas vou chegar lá.”', '“I’m still at zero, but I’ll get there.”', '「まだゼロだ。でも必ずたどり着く」'), { 'johnny-joestar': 2 }),
        A(L('“Meu país em primeiro lugar.”', '“My country comes first.”', '「何よりも祖国のために」'), { 'funny-valentine': 2 }),
        A(L('“Hoje é o meu dia de sorte.”', '“Today is my lucky day.”', '「今日はツイてる日だ」'), { pocoloco: 2 }),
        A(L('“Eu consigo, mesmo sozinha no escuro.”', '“I can do it, even alone in the dark.”', '「暗闇の中でひとりでも、やってみせる」'), { 'lucy-steel': 2 }),
      ],
    },
    {
      text: L('Fim de etapa. Onde você está?', 'End of a stage. Where are you?', 'ステージ終了。あなたはどこにいる？'),
      answers: [
        A(L('Cuidando do cavalo e do parceiro', 'Looking after my horse and my partner', '馬と相棒の世話をしている'), { 'gyro-zeppeli': 2, 'johnny-joestar': 1 }),
        A(L('Planejando a próxima etapa sozinho', 'Planning the next stage on my own', 'ひとりで次のステージの作戦を練る'), { 'diego-brando': 2 }),
        A(L('Num jantar formal, negociando', 'At a formal dinner, negotiating', '正式な晩餐会で交渉中'), { 'funny-valentine': 2, 'lucy-steel': 1 }),
        A(L('Dormindo cedo: amanhã vai ser um bom dia', 'Asleep early: tomorrow will be a good day', '早く寝る。明日はいい日になる'), { pocoloco: 2 }),
      ],
    },
  ],
  results: [
    { id: 'johnny-joestar', why: L(
      'Você começa do zero e não desiste. Cada obstáculo vira um degrau, e a teimosia é o seu motor.',
      'You start from zero and you don’t quit. Every obstacle becomes a step, and stubbornness is your engine.',
      'ゼロから始めて、決してあきらめない。障害はすべて踏み台になり、頑固さがあなたの原動力。') },
    { id: 'gyro-zeppeli', why: L(
      'Técnica, humor e um código próprio. Você ensina pelo exemplo e protege quem corre ao seu lado.',
      'Technique, humour and a code of your own. You teach by example and protect whoever rides beside you.',
      '技術とユーモア、そして自分だけの信条。背中で教え、隣を走る仲間を守る。') },
    { id: 'diego-brando', why: L(
      'Rápido, ambicioso e calculista. Você lê o terreno melhor que ninguém e só aceita o primeiro lugar.',
      'Fast, ambitious and calculating. You read the ground better than anyone and only accept first place.',
      '速く、野心的で、計算高い。誰よりも地形を読み、1位以外は認めない。') },
    { id: 'lucy-steel', why: L(
      'Discreta e muito mais corajosa do que parece. Você age nos bastidores e muda o rumo da história.',
      'Quiet and far braver than you look. You act behind the scenes and change the course of the story.',
      '控えめだけど、見た目よりずっと勇敢。舞台裏で動き、物語の流れを変える。') },
    { id: 'funny-valentine', why: L(
      'Estrategista e convicto. Você enxerga o quadro inteiro e está disposto a tudo pelo que acredita.',
      'A strategist with conviction. You see the whole board and will do anything for what you believe in.',
      '確固たる信念を持つ策略家。全体を見渡し、信じるもののためなら何でもする。') },
    { id: 'pocoloco', why: L(
      'Leve, otimista e com uma sorte absurda. Você confia no caminho e, de algum jeito, ele dá certo.',
      'Easygoing, upbeat and absurdly lucky. You trust the road and, somehow, it works out.',
      '気楽で前向き、そしてとんでもなく運がいい。道を信じれば、なぜかうまくいく。') },
  ],
};

export const standQuiz: QuizDef = {
  id: 'stand',
  title: L('Qual Stand você teria?', 'Which Stand would you have?', 'あなたのスタンドは？'),
  lead: L(
    'Seis perguntas sobre como você lutaria, e o poder que nasceria disso.',
    'Six questions about how you would fight, and the power that would come of it.',
    'どう戦うか、そこから生まれる力。6つの質問。',
  ),
  questions: [
    {
      text: L('Numa luta, você prefere…', 'In a fight, you prefer to…', '戦いでは、どうしたい？'),
      answers: [
        A(L('Atacar de longe, com precisão', 'Strike from afar, with precision', '遠くから正確に撃つ'), { tusk: 2 }),
        A(L('Virar algo mais selvagem', 'Become something wilder', 'もっと野性的な何かに変わる'), { 'scary-monsters': 2 }),
        A(L('Ter sempre uma saída escondida', 'Always keep a hidden way out', 'いつも隠し通路を用意しておく'), { d4c: 2, mandom: 1 }),
        A(L('Não lutar: apoiar quem está comigo', 'Not fight: back up whoever is with me', '戦わずに、仲間を支える'), { 'hey-ya': 2 }),
      ],
    },
    {
      text: L('Qual é a sua relação com o tempo?', 'What is your relationship with time?', '時間との関係は？'),
      answers: [
        A(L('Seis segundos fazem toda a diferença', 'Six seconds make all the difference', '6秒ですべてが変わる'), { mandom: 2 }),
        A(L('Evoluo devagar, mas sem parar', 'I grow slowly, but I never stop', 'ゆっくりでも、止まらずに成長する'), { tusk: 2 }),
        A(L('Vivo o agora, no instinto', 'I live in the moment, on instinct', '今この瞬間を本能で生きる'), { 'scary-monsters': 2 }),
        A(L('Gosto de planos e alternativas', 'I like plans and alternatives', '計画と代わりの手が好き'), { d4c: 2, 'oh-lonesome-me': 1 }),
      ],
    },
    {
      text: L('Como você resolve problemas?', 'How do you solve problems?', '問題の解決方法は？'),
      answers: [
        A(L('Amarro as pontas, uma de cada vez', 'I tie up loose ends, one at a time', 'ほつれをひとつずつ結んでいく'), { 'oh-lonesome-me': 2 }),
        A(L('Encorajo as pessoas', 'I encourage people', '人を励ます'), { 'hey-ya': 2 }),
        A(L('Volto e tento de novo', 'I go back and try again', '戻ってもう一度やる'), { mandom: 2, tusk: 1 }),
        A(L('Troco as peças do tabuleiro', 'I swap the pieces on the board', '盤上の駒を入れ替える'), { d4c: 2 }),
      ],
    },
    {
      text: L('Um poder deve ser…', 'A power should be…', '能力とは、こうあるべき…'),
      answers: [
        A(L('Discreto e versátil', 'Subtle and versatile', '目立たず、応用が利く'), { 'oh-lonesome-me': 2, mandom: 1 }),
        A(L('Assustador', 'Terrifying', '恐ろしい'), { 'scary-monsters': 2, d4c: 1 }),
        A(L('Gentil', 'Kind', 'やさしい'), { 'hey-ya': 2 }),
        A(L('Infinito, se eu tiver coragem', 'Infinite, if I have the nerve', '勇気があれば、無限に'), { tusk: 2 }),
      ],
    },
    {
      text: L('Seu ponto fraco?', 'Your weak spot?', 'あなたの弱点は？'),
      answers: [
        A(L('Confiar demais na sorte', 'Trusting luck too much', '運に頼りすぎる'), { 'hey-ya': 2 }),
        A(L('Orgulho', 'Pride', 'プライド'), { d4c: 2, 'scary-monsters': 1 }),
        A(L('Hesitar quando o certo é difícil', 'Hesitating when the right thing is hard', '正しいことが難しいとためらう'), { tusk: 2 }),
        A(L('Querer controlar tudo', 'Wanting to control everything', 'すべてを支配したがる'), { mandom: 2, 'oh-lonesome-me': 1 }),
      ],
    },
    {
      text: L('Escolha um objeto.', 'Pick an object.', 'ひとつ選んで。'),
      answers: [
        A(L('Um laço de corda', 'A rope lasso', 'ロープの投げ縄'), { 'oh-lonesome-me': 2 }),
        A(L('Um relógio de bolso', 'A pocket watch', '懐中時計'), { mandom: 2 }),
        A(L('Uma bandeira', 'A flag', '旗'), { d4c: 2 }),
        A(L('Um dente afiado', 'A sharp tooth', '鋭い牙'), { 'scary-monsters': 2, tusk: 1 }),
      ],
    },
  ],
  results: [
    { id: 'tusk', why: L(
      'Um poder que cresce junto com você. Começa pequeno e, a cada passo que você dá, vai mais longe.',
      'A power that grows with you. It starts small and reaches further with every step you take.',
      'あなたと共に成長する能力。小さく始まり、一歩進むごとに遠くへ届く。') },
    { id: 'd4c', why: L(
      'Sempre um plano B, e um C, e um D. Você encontra saídas onde os outros só veem paredes.',
      'Always a plan B, and C, and D. You find exits where others only see walls.',
      'いつもプランB、C、Dがある。人が壁しか見ない場所に出口を見つける。') },
    { id: 'mandom', why: L(
      'Seis segundos bastam. Você aprende com cada erro e sabe exatamente quando voltar atrás.',
      'Six seconds is enough. You learn from every mistake and know exactly when to rewind.',
      '6秒あれば十分。失敗から学び、戻るべき瞬間を正確に知っている。') },
    { id: 'scary-monsters', why: L(
      'Instinto puro. Quando o perigo aperta, você se transforma e fica mais rápido que todo mundo.',
      'Pure instinct. When danger closes in, you transform and outrun everyone.',
      '純粋な本能。危険が迫ると姿を変え、誰よりも速くなる。') },
    { id: 'hey-ya', why: L(
      'Seu poder é fazer os outros acreditarem. Pequeno, barulhento e surpreendentemente eficaz.',
      'Your power is making others believe. Small, loud and surprisingly effective.',
      'あなたの力は、人に信じさせること。小さくて騒がしいけど、意外と効く。') },
    { id: 'oh-lonesome-me', why: L(
      'Versátil e discreto, como uma corda que se desfaz e se refaz. Você passa por onde ninguém espera.',
      'Versatile and subtle, like a rope that comes apart and ties itself back. You slip through where no one expects.',
      'ほどけては結び直すロープのように、器用で目立たない。誰も予想しない所をすり抜ける。') },
  ],
};

export const quizzes = [characterQuiz, standQuiz];

/** Highest score wins; ties go to the earlier result. */
export function scoreQuiz(quiz: QuizDef, picks: number[]) {
  const totals = new Map(quiz.results.map((r) => [r.id, 0]));
  picks.forEach((pick, q) => {
    for (const [id, n] of Object.entries(quiz.questions[q].answers[pick]?.points ?? {})) totals.set(id, (totals.get(id) ?? 0) + n);
  });
  return quiz.results.reduce((best, r) => ((totals.get(r.id) ?? 0) > (totals.get(best.id) ?? 0) ? r : best), quiz.results[0]);
}
