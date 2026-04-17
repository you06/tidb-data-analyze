import { characters, type Character } from "./characters.js";

// --- Synonym pools (filled into {praise}, {love}, ... placeholders) ---------
// Each occurrence in a template is replaced by an independent random pick.

const PRAISE = ["美しい", "綺麗", "素敵", "魅力的", "映える", "印象的", "おしゃれ", "洗練されてる", "センスある", "目を引く"];
const LOVE = ["好き", "推せる", "推してる", "気に入ってる", "お気に入り", "ハマってる", "大好き", "たまらない"];
const CUTE = ["かわいい", "愛らしい", "キュート", "癒される", "ほっこりする", "和む"];
const COOL = ["かっこいい", "クール", "渋い", "痺れる", "惚れる", "イケてる"];
const INTEREST = ["面白い", "興味深い", "見ていて楽しい", "ワクワクする", "飽きない", "引き込まれる"];
const AMAZE = ["すごい", "見事", "圧巻", "ずば抜けてる", "桁違い", "群を抜いてる", "別格"];
const EMOTION = ["感動した", "胸が熱くなった", "鳥肌が立った", "じんときた", "泣きそうになった"];

const PREFIX = [
  "最近、", "個人的に、", "正直、", "やっぱり、", "ぶっちゃけ、",
  "なんだかんだで、", "ふと思ったけど、", "改めて見ると、", "今更だけど、",
  "ここだけの話、", "冷静に見て、", "率直に言って、",
];

// --- Templates --------------------------------------------------------------
// Placeholders: {name} {color} {height} {personality} {hairstyle}
//               {name2} {color2} {height2} {personality2} {hairstyle2}
//               {praise} {love} {cute} {cool} {interest} {amaze} {emotion}

const singleCharTemplates = [
  "{name}の{color}を基調としたデザインが本当に{praise}。",
  "{name}は{personality}な性格が{praise}で、つい応援したくなる。",
  "{name}の{hairstyle}がとても似合っていて{praise}。",
  "{name}は{height}で、戦闘シーンでの存在感が{amaze}。",
  "{name}の{personality}な一面がストーリーで活きていて{emotion}。",
  "{name}って{color}のイメージが強いけど、それがキャラに合ってる。",
  "{name}の{hairstyle}は個性的で一目で分かる。",
  "{name}が{height}なのがギャップがあって{love}。",
  "最近{name}を使い始めたけど、{personality}なところが気に入った。",
  "{name}の{color}い衣装がイベントで{praise}。",
  "{name}は{personality}だから仲間との掛け合いが{interest}。",
  "{name}の{hairstyle}を真似したいくらい{cute}。",
  "{name}って{height}だけど、バトルでは頼りになる。",
  "{name}の新スキンの{color}バージョンが最高だった。",
  "{name}の{personality}さに惹かれてメインで使ってる。",
  "推しは断然{name}。あの{hairstyle}が{love}。",
  "{name}のバックストーリーが{personality}な性格の理由を描いていて良かった。",
  "{name}は見た目の{color}が鮮やかで{praise}。",
  "{name}の{height}なのに力強い攻撃モーションが{cool}。",
  "{name}は{personality}で、チーム内でのバランサー役が光る。",
  "{name}のボイス、{personality}さがよく出ていて{love}。",
  "{name}の{color}を基調にしたカラーリング、センスが光ってる。",
  "{name}の勝利ポーズ、{personality}さが滲み出てて{cute}。",
  "{name}の必殺技のエフェクト、{color}の演出が{praise}。",
  "{name}の表情の変化が{personality}らしくて見ていて楽しい。",
  "{name}と出会えてこのゲームを始めて良かったと思える。",
  "{name}のスキル回しが気持ちいい、操作していて{interest}。",
  "{name}のセリフ一つ一つに{personality}な性格が出ていて良い。",
  "公式イラストの{name}、{hairstyle}の描写が細かくて{praise}。",
  "{name}のキャラソンが最高、{personality}な雰囲気がよく表れてる。",
  "{name}の{color}い瞳の描写が繊細で見入ってしまう。",
  "{name}の{hairstyle}、風になびく描写がアニメーションで{praise}。",
  "ストーリーで{name}の{personality}な一面が深掘りされて理解が深まった。",
  "{name}のモーションの細部まで{personality}らしさが出ていて凝ってる。",
  "{name}のスキンが増えてきたけど、やっぱり初期衣装の{color}が一番{love}。",
  "PV を見て{name}の{hairstyle}に一目惚れして始めた。",
  "{name}の{height}なのに機敏な立ち回り、見ていて気持ちいい。",
  "{name}と長時間プレイしてるけど、{personality}な立ち振る舞いが飽きない。",
  "ファンアート界隈でも{name}の{color}基調の絵が多くて嬉しい。",
  "{name}のキャラクターソング、{personality}な歌詞が胸に響く。",
  "{name}のログインボイス、毎日聞いても{cute}。",
  "{name}の{hairstyle}アレンジのコスプレ、再現度が高くて驚いた。",
  "{name}の{color}い装飾品が細かく描き込まれていて{praise}。",
  "{name}の{personality}さはゲーム内外でブレがなくて好感。",
  "{name}、ランキング更新のたびに{color}系の衣装が出てくる印象。",
  "{name}のダッシュアニメーション、{height}らしい脚運びが細かい。",
  "{name}の待機モーション、{personality}な仕草が自然で{cute}。",
  "{name}の被ダメボイス、{personality}な性格が崩れる瞬間が尊い。",
  "{name}のリザルト画面、{color}のパーティクルが綺麗で見惚れる。",
  "{name}のアバターアイコン、{hairstyle}のシルエットだけで誰か分かる。",
  "{name}のフェス限スキンの{color}い刺繍、細工が細かくて{amaze}。",
  "{name}の{height}キャラならではのカメラワークが好み。",
  "{name}のセレクト画面BGM、{personality}な雰囲気で好き。",
  "{name}のスキルカットイン、{color}の演出が毎回{praise}。",
  "{name}の口癖が{personality}さを端的に表していてキャラが立ってる。",
];

const multiCharTemplates = [
  "{name}と{name2}の組み合わせが最強だと思う。",
  "{name}の{personality}と{name2}の掛け合いが{interest}。",
  "{name}と{name2}、どっちも{love}けど性格が全然違うのがいい。",
  "{name}の{color}と{name2}の{color2}の対比がビジュアル的に{praise}。",
  "{name}は{hairstyle}で{name2}は{hairstyle2}、二人とも個性的。",
  "{name}と{name2}のコンビは見た目も性格も対照的で{interest}。",
  "{name}推しだったけど最近{name2}も気になってきた。",
  "{name}の{personality}さと{name2}の{personality2}さ、どっちも魅力的。",
  "{name}と{name2}のイベントストーリーでの絡みが{interest}、続編が欲しい。",
  "{name}と{name2}の身長差（{height}と{height2}）が並ぶと絵になる。",
  "{name}の{hairstyle}と{name2}の{hairstyle2}、並べるとコントラストが{praise}。",
  "デュオスキンで{name}と{name2}が同じ世界観で並ぶの、解釈一致。",
  "{name}と{name2}、色合い（{color}と{color2}）の対比が{praise}。",
  "{name}の{personality}さに{name2}の{personality2}さが加わると化学反応が起こる。",
  "編成で{name}と{name2}を並べるとパワーバランスがちょうどいい。",
  "{name}と{name2}のボイスドラマ、テンポが良くて何度も聞いてる。",
  "{name}の硬派さと{name2}の{personality2}さ、対極で{interest}ペア。",
  "{name}と{name2}のシナジー、運営はもっと公式で推してほしい。",
  "{name}と{name2}、ファンアートでよく見る組み合わせで納得。",
  "{name}と{name2}のタッグ技が{amaze}、エフェクトも豪華。",
  "{name}と{name2}の合同PV、編集が凝っていて{praise}。",
  "{name}と{name2}の絆イベント、{emotion}。",
  "{name}と{name2}、{color}と{color2}の色対比がサムネ映えする。",
];

const attributeOnlyTemplates = [
  "{color}系のキャラが{love}なんだよね。",
  "{personality}なキャラって応援したくなる。",
  "{hairstyle}のキャラデザが最近増えてて嬉しい。",
  "{height}キャラの魅力はもっと評価されるべき。",
  "やっぱり{color}がテーマカラーのキャラは人気出やすい気がする。",
  "{personality}な性格のキャラが一番感情移入できる。",
  "{color}系の衣装を見るとテンションが上がる。",
  "{hairstyle}のキャラ、描きやすいのか公式絵でもよく映える。",
  "{height}のキャラって動きのメリハリが出やすくて{love}。",
  "{personality}キャラばっかり編成してしまう癖がある。",
  "{color}を基調にしたデザインはやっぱり王道で安心感がある。",
  "{hairstyle}、シンプルだけど個性を出しやすい髪型で良い。",
  "{height}キャラを使うと視点の違いが新鮮。",
  "{personality}なキャラには特別な愛着が湧く。",
  "{color}い瞳のキャラって印象に残りやすい。",
  "{hairstyle}好きとしては最近のキャラデザは当たりが多い。",
  "アニメ系ゲームで{hairstyle}は鉄板だけど、やっぱり映える。",
  "{color}系のスキンはコレクション欲が刺激される。",
  "{height}キャラって戦闘モーションに工夫があって{interest}。",
];

const genericTemplates = [
  "新しいイベントのストーリーが最高だった。キャラの掘り下げが素晴らしい。",
  "最近のアップデートでバランス調整が入ったけど、推しキャラはまだ強い。",
  "このゲームのキャラデザインはどれも個性的で飽きない。",
  "フレンドと一緒にプレイすると更に楽しい。キャラの相性を考えるのが面白い。",
  "今月のピックアップ、気になるキャラが多くて迷う。",
  "運営の対応が丁寧で好感が持てる、長く続けていけそう。",
  "コラボイベントのクオリティが毎回高くて期待してしまう。",
  "シーズン報酬のスキンが豪華で全部集めたくなる。",
  "新マップのギミック、プレイ感覚が新鮮で楽しい。",
  "ランクマッチで強いキャラの傾向が変わってきて環境が新鮮。",
  "BGM がどの場面も雰囲気に合っていて作業用にも使ってる。",
  "キャラの誕生日ボイスが毎年更新されるのが地味に嬉しい。",
  "ギルド戦の戦略を考えるのが楽しくて沼にハマってる。",
  "周年アップデートの情報量がすごくて追いきれない。",
  "初心者にも優しいチュートリアルで友達を誘いやすい。",
  "季節イベントの限定スキン、今年も購入確定。",
  "キャラクエストのボリュームが年々増えてて読み応えある。",
  "ログボのアイテムが優しくて毎日続けやすい。",
  "ガチャの天井が分かりやすくて計画的に回せる。",
  "ストーリー演出が映画並みで、読み物としても楽しめる。",
];

// --- Weighted random pick ----------------------------------------------------

function weightedPick(chars: Character[]): Character {
  const total = chars.reduce((s, c) => s + c.weight, 0);
  let r = Math.random() * total;
  for (const c of chars) {
    r -= c.weight;
    if (r <= 0) return c;
  }
  return chars[chars.length - 1];
}

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickTwo(): [Character, Character] {
  const a = weightedPick(characters);
  let b = weightedPick(characters);
  while (b.id === a.id) b = weightedPick(characters);
  return [a, b];
}

// --- Fill template -----------------------------------------------------------

function fill(tpl: string, c: Character, c2?: Character): string {
  let s = tpl
    .replace(/\{name\}/g, c.name)
    .replace(/\{color\}/g, c.color)
    .replace(/\{height\}/g, c.height)
    .replace(/\{personality\}/g, c.personality)
    .replace(/\{hairstyle\}/g, c.hairstyle);
  if (c2) {
    s = s
      .replace(/\{name2\}/g, c2.name)
      .replace(/\{color2\}/g, c2.color)
      .replace(/\{height2\}/g, c2.height)
      .replace(/\{personality2\}/g, c2.personality)
      .replace(/\{hairstyle2\}/g, c2.hairstyle);
  }
  // Each synonym slot is picked independently per occurrence.
  s = s
    .replace(/\{praise\}/g, () => randomPick(PRAISE))
    .replace(/\{love\}/g, () => randomPick(LOVE))
    .replace(/\{cute\}/g, () => randomPick(CUTE))
    .replace(/\{cool\}/g, () => randomPick(COOL))
    .replace(/\{interest\}/g, () => randomPick(INTEREST))
    .replace(/\{amaze\}/g, () => randomPick(AMAZE))
    .replace(/\{emotion\}/g, () => randomPick(EMOTION));
  return s;
}

function decorate(s: string): string {
  // ~30% chance to prepend a filler phrase, for extra variety on fixed templates.
  if (Math.random() < 0.3) return randomPick(PREFIX) + s;
  return s;
}

// --- Generate reviews --------------------------------------------------------

export function generateReviews(count: number): string[] {
  const reviews: string[] = [];
  const seen = new Set<string>();
  const maxAttempts = count * 50;
  let attempts = 0;

  while (reviews.length < count) {
    if (attempts++ > maxAttempts) {
      throw new Error(
        `generateReviews: could not produce ${count} unique reviews after ${maxAttempts} attempts — expand the template pool`,
      );
    }

    const roll = Math.random();
    let review: string;
    if (roll < 0.55) {
      const c = weightedPick(characters);
      review = fill(randomPick(singleCharTemplates), c);
    } else if (roll < 0.80) {
      const [a, b] = pickTwo();
      review = fill(randomPick(multiCharTemplates), a, b);
    } else if (roll < 0.93) {
      const c = weightedPick(characters);
      review = fill(randomPick(attributeOnlyTemplates), c);
    } else {
      review = randomPick(genericTemplates);
    }
    review = decorate(review);

    if (seen.has(review)) continue;
    seen.add(review);
    reviews.push(review);
  }
  return reviews;
}
