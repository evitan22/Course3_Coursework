import { doMatrix } from "./maxtix.mjs";

console.log("-------------------------------- TABU SEARCH --------------------------------");

const alpha = 0.05;
const beta = 2;

// ------------------------------------------------

function calculateWeight(list, set) {
  return set.reduce((sum, id) => sum + list[id - 1]?.w, 0);
}

// ------------------------------------------------

function checkConstraints(list, set, matrixE) {

  // A-A
  for (let i = 0; i < set.length; i++) {
    for (let j = i + 1; j < set.length; j++) {

      const s1 = list[set[i] - 1];
      const s2 = list[set[j] - 1];

      if (s1.type === "A" && s2.type === "A" && matrixE[s1.id - 1][s2.id - 1]) {
        return false;
      }
    }
  }

  // максимум 1 перетин

  for (let i = 0; i < set.length; i++) {
    let count = 0;

    for (let j = 0; j < set.length; j++) {
      if (i === j)
        continue;

      if (matrixE[set[i] - 1][set[j] - 1]) {
        count++;
      }
    }

    if (count > 1)
      return false;
  }
  return true;
}

// ------------------------------------------------

export function tabuSearch(customList = [], initialResult = [], customE = null, iterationCount=0, tabuListSize=0) {
  const E = customE || doMatrix(customList);
  const T = (iterationCount && iterationCount > 0) ? iterationCount : beta * customList.length;
  const L = (tabuListSize && tabuListSize > 0) ? tabuListSize : Math.max(4, Math.floor(alpha * customList.length));

  console.time("Tabu Search");
  let current = [...initialResult];
  let best = [...current];
  let bestWeight = calculateWeight(customList, best);
  let tabuList = [];

  console.log(`Старт: {${current.join(", ")}}, вага=${bestWeight}\n`);

  for (let t = 1; t <= T; t++) {

    let candidates = [];

    // ---------- ADD ----------
    for (let add = 1; add <= customList.length; add++) {
      if (current.includes(add)) continue;

      const next = [...current, add];

      // console.log("-------------", next, `ADD-${add}`);

      if (checkConstraints(customList, next, E)) {
        candidates.push({
          set: next,
          move: `ADD-${add}`
        });
      }
    }

    // ---------- REMOVE ----------

    for (let rem of current) {
      const next = current.filter(x => x !== rem);

      // console.log("-------------", next, `REMOVE-${rem}`);

      if (next.length && checkConstraints(customList, next, E)) {
        candidates.push({
          set: next,
          move: `REMOVE-${rem}`
        });
      }
    }

    // ---------- SWAP ----------

    for (let rem of current) {
      const base = current.filter(x => x !== rem);

      for (let add = 1; add <= customList.length; add++) {
        if (current.includes(add)) continue;

        const next = [...base, add];

        // console.log("-------------", next, `SWAP-${rem}-${add}`);

        if (checkConstraints(customList, next, E)) {
          candidates.push({
            set: next,
            move:
              `SWAP-${rem}-${add}`
          });
        }
      }
    }

    let bestCandidate = null;
    let bestMove = null;
    let candidateWeight = -1;

    for (let cand of candidates) {
      // console.log("-----------------------------", cand.set);

      const weight = calculateWeight(customList, cand.set);

      let isTabu = tabuList.includes(cand.move);

      // аспірація
      if (isTabu && weight > bestWeight) {
        isTabu = false;
      }

      if (isTabu) continue;

      if (weight > candidateWeight) {
        candidateWeight = weight;
        bestCandidate = cand.set;
        bestMove = cand.move;
      }
    }

    if (!bestCandidate) {
      console.log(`Ітерація ${t}: кандидатів немає`);
      break;
    }

    current = [...bestCandidate];

    // Додаємо тільки виконаний хід після обрання кращого
    tabuList.push(bestMove);

    while (tabuList.length > L) {
      tabuList.shift();
    }

    if (candidateWeight > bestWeight) {
      best = [...current];
      bestWeight = candidateWeight;
      console.log(`Ітерація ${t}: ПОКРАЩЕННЯ → {${current.join(", ")}} | W=${bestWeight} | ${bestMove}`);
    } else {
      console.log(`Ітерація ${t}: {${current.join(", ")}} | W=${candidateWeight} | ${bestMove} | tabu=[${tabuList.join(", ")}]`
      );
    }
  }

  console.log("\n------------------------");
  console.log(`Найкращий набір: {${best.sort((a, b) => a - b).join(", ")}}`);
  console.log(`Вага: ${bestWeight}`);
  console.timeEnd("Tabu Search");
  return { totalWeight: bestWeight };
}
