const EPS = 1e-9;

const distSq = (p1, p2) => (p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2;

function distToSegment(p, v, w) {
  const l2 = distSq(v, w);
  if (l2 === 0) return Math.sqrt(distSq(p, v));
  let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.sqrt(distSq(p, {
    x: v.x + t * (w.x - v.x),
    y: v.y + t * (w.y - v.y)
  }));
}

function orientation(a, b, c) {
  return (
    (b.x - a.x) * (c.y - a.y) -
    (b.y - a.y) * (c.x - a.x)
  );
}

function onSegment(a, p, b) {
  return (
    p.x >= Math.min(a.x, b.x) - EPS &&
    p.x <= Math.max(a.x, b.x) + EPS &&
    p.y >= Math.min(a.y, b.y) - EPS &&
    p.y <= Math.max(a.y, b.y) + EPS
  );
}
function segmentsIntersect(a, b, c, d) {
  const o1 = orientation(a, b, c);
  const o2 = orientation(a, b, d);
  const o3 = orientation(c, d, a);
  const o4 = orientation(c, d, b);

  if (
    o1 * o2 < 0 &&
    o3 * o4 < 0
  ) {
    return true;
  }

  if (
    Math.abs(o1) < EPS && onSegment(a, c, b)
  ) return true;

  if (
    Math.abs(o2) < EPS && onSegment(a, d, b)
  ) return true;

  if (
    Math.abs(o3) < EPS && onSegment(c, a, d)
  ) return true;

  if (
    Math.abs(o4) < EPS && onSegment(c, b, d)
  ) return true;

  return false;
}

function checkStripsCollision(s1, s2) {
  if (segmentsIntersect(s1.start, s1.end, s2.start, s2.end)) return 1;

  const minDist = Math.min(
    distToSegment(s1.start, s2.start, s2.end),
    distToSegment(s1.end,   s2.start, s2.end),
    distToSegment(s2.start, s1.start, s1.end),
    distToSegment(s2.end,   s1.start, s1.end)
  );

  return minDist <= (s1.b + s2.b) / 2 ? 1 : 0;
}

// ПОБУДОВА МАТРИЦІ ПЕРЕТИНІВ E

export function doMatrix(list) {
  const E = [];
  for (let i = 0; i < list.length; i++) {
    const row = [];
    for (let j = 0; j < list.length; j++) {
      row.push(i === j ? 0 : checkStripsCollision(list[i], list[j]));
    }
    E.push(row);
  }

  console.log("Побудована матриці перетинів E:");
  console.log(E.map(r => r.join(" ")).join("\n"));
  console.log("---------------------------------------");
  return E;
}


