import { characters, type Character } from "./characters.js";

// --- Templates ---------------------------------------------------------------
// Each template has placeholders: {name}, {color}, {height}, {personality}, {hairstyle}
// Some reference two characters: {name2}

const singleCharTemplates = [
  "{name}の{color}を基調としたデザインが本当に美しい。",
  "{name}は{personality}な性格が魅力的で、つい応援したくなる。",
  "{name}の{hairstyle}がとても似合っていて素敵。",
  "{name}は{height}で、戦闘シーンでの存在感がすごい。",
  "{name}の{personality}な一面がストーリーで活きていて感動した。",
  "{name}って{color}のイメージが強いけど、それがキャラに合ってる。",
  "{name}の{hairstyle}は個性的で一目で分かる。",
  "{name}が{height}なのがギャップがあって好き。",
  "最近{name}を使い始めたけど、{personality}なところが気に入った。",
  "{name}の{color}い衣装がイベントで映えてた。",
  "{name}は{personality}だから仲間との掛け合いが面白い。",
  "{name}の{hairstyle}を真似したいくらいかわいい。",
  "{name}って{height}だけど、バトルでは頼りになる。",
  "{name}の新スキンの{color}バージョンが最高だった。",
  "{name}の{personality}さに惹かれてメインで使ってる。",
  "推しは断然{name}。あの{hairstyle}が大好き。",
  "{name}のバックストーリーが{personality}な性格の理由を描いていて良かった。",
  "{name}は見た目の{color}が鮮やかで目を引く。",
  "{name}の{height}なのに力強い攻撃モーションがかっこいい。",
  "{name}は{personality}で、チーム内でのバランサー役が光る。",
];

const multiCharTemplates = [
  "{name}と{name2}の組み合わせが最強だと思う。",
  "{name}の{personality}と{name2}の掛け合いが面白い。",
  "{name}と{name2}、どっちも好きだけど性格が全然違うのがいい。",
  "{name}の{color}と{name2}の{color2}の対比がビジュアル的に映える。",
  "{name}は{hairstyle}で{name2}は{hairstyle2}、二人とも個性的。",
  "{name}と{name2}のコンビは見た目も性格も対照的で面白い。",
  "{name}推しだったけど最近{name2}も気になってきた。",
  "{name}の{personality}さと{name2}の{personality2}さ、どっちも魅力的。",
];

const attributeOnlyTemplates = [
  "{color}系のキャラが好きなんだよね。",
  "{personality}なキャラって応援したくなる。",
  "{hairstyle}のキャラデザが最近増えてて嬉しい。",
  "{height}キャラの魅力はもっと評価されるべき。",
  "やっぱり{color}がテーマカラーのキャラは人気出やすい気がする。",
  "{personality}な性格のキャラが一番感情移入できる。",
];

const genericTemplates = [
  "新しいイベントのストーリーが最高だった。キャラの掘り下げが素晴らしい。",
  "最近のアップデートでバランス調整が入ったけど、推しキャラはまだ強い。",
  "このゲームのキャラデザインはどれも個性的で飽きない。",
  "フレンドと一緒にプレイすると更に楽しい。キャラの相性を考えるのが面白い。",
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
  return s;
}

// --- Generate reviews --------------------------------------------------------

export function generateReviews(count: number): string[] {
  const reviews: string[] = [];
  for (let i = 0; i < count; i++) {
    const roll = Math.random();
    let review: string;
    if (roll < 0.45) {
      // 45%: single character review
      const c = weightedPick(characters);
      review = fill(randomPick(singleCharTemplates), c);
    } else if (roll < 0.70) {
      // 25%: multi character review
      const [a, b] = pickTwo();
      review = fill(randomPick(multiCharTemplates), a, b);
    } else if (roll < 0.85) {
      // 15%: attribute-only review (picks a random character's attributes)
      const c = weightedPick(characters);
      review = fill(randomPick(attributeOnlyTemplates), c);
    } else {
      // 15%: generic review
      review = randomPick(genericTemplates);
    }
    reviews.push(review);
  }
  return reviews;
}
