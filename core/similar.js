import { specsOf } from "./specs";

// Same category only, ranked by price, brand, condition and matching specs
export function similarTo(p, list, limit = 4) {
  const mine = specsOf(p);
  const score = x => {
    const theirs = specsOf(x);
    const price = Math.max(0, 1 - Math.abs(x.price - p.price) / (p.price || 1));
    const shared = Object.keys(mine).filter(k => mine[k] === theirs[k]).length;
    const specs = shared / (Object.keys(mine).length || 1);
    return 50 * price + 25 * specs + (x.brand === p.brand ? 15 : 0) + (x.condition === p.condition ? 10 : 0);
  };
  return list.filter(x => x.id !== p.id && x.category === p.category)
    .map(x => [score(x), x]).sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, x]) => x);
}