export interface Character {
  id: number;
  name: string;
  color: string;
  height: string;
  personality: string;
  hairstyle: string;
  /** Weight for non-uniform review distribution (higher = more mentions) */
  weight: number;
}

export const characters: Character[] = [
  { id: 1, name: "アカネ", color: "赤", height: "高身長", personality: "情熱的", hairstyle: "ポニーテール", weight: 15 },
  { id: 2, name: "ミズキ", color: "青", height: "普通", personality: "冷静", hairstyle: "ショートカット", weight: 12 },
  { id: 3, name: "ヒカリ", color: "金", height: "低身長", personality: "明るい", hairstyle: "ロングヘア", weight: 18 },
  { id: 4, name: "カゲロウ", color: "黒", height: "高身長", personality: "無口", hairstyle: "オールバック", weight: 8 },
  { id: 5, name: "サクラ", color: "ピンク", height: "普通", personality: "優しい", hairstyle: "ツインテール", weight: 14 },
  { id: 6, name: "ライカ", color: "紫", height: "高身長", personality: "知的", hairstyle: "三つ編み", weight: 10 },
  { id: 7, name: "ソラ", color: "白", height: "低身長", personality: "天然", hairstyle: "ボブカット", weight: 7 },
  { id: 8, name: "レン", color: "緑", height: "普通", personality: "真面目", hairstyle: "マッシュヘア", weight: 6 },
  { id: 9, name: "ツバサ", color: "銀", height: "高身長", personality: "自由奔放", hairstyle: "ウルフカット", weight: 5 },
  { id: 10, name: "ユウキ", color: "オレンジ", height: "低身長", personality: "元気", hairstyle: "スパイキーヘア", weight: 5 },
];
