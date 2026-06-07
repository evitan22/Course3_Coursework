import { doMatrix } from "./maxtix.mjs";

//  ЖАДІБНИЙ АЛГОРИТМ
function checkGreedyConstraints(currentSelection, nextStripe, matrixE) {
  const candidate = [...currentSelection, nextStripe];

  // правило A-A
  for (let i=0; i<candidate.length; i++) {
    for (let j=i+1; j<candidate.length; j++) {

      const s1=candidate[i];
      const s2=candidate[j];

      if (s1.type === 'A' && s2.type === 'A' && matrixE[s1.id - 1][s2.id - 1] === 1) {
        return false;
      }
    }
  }

  // правило максимум 1 перетин ДЛЯ КОЖНОЇ
  for (const s of candidate){

    let count=0;

    for (const other of candidate){
      if(s.id===other.id) continue;

      if(matrixE[s.id-1][other.id-1]){
        count++;
      }
    }

    if(count > 1){
      return false;
    }
  }
  return true;
}

export function greedyAlgorithm(customList = []) {
  const currentE = doMatrix(customList);
  console.log("--- СТАРТ ЖАДІБНОГО АЛГОРИТМУ ---");
  console.time("Жадібний алгоритм");

  const sortedStripes = [...customList].sort((a, b) => b.w - a.w);

  console.log("Порядок розгляду смужок (за спаданням ваги):");
  sortedStripes.forEach(s => console.log(`Смужка №${s.id}: вага = ${s.w}, тип = ${s.type}`));
  console.log("-----------------------------------------");

  let selection = [];
  let totalWeight = 0;

  for (let stripe of sortedStripes) {
    console.log(`Розглядаємо смужку №${stripe.id} (w = ${stripe.w}, тип = ${stripe.type}):`);

    if (checkGreedyConstraints(selection, stripe, currentE)) {
      selection.push(stripe);
      totalWeight += stripe.w;

      // Перетворюємо масив обʼєктів в масив ID
      const currentIDs = selection.map(s => s.id);
      console.log(`   -> БЕРЕМО. Поточний набір: {${currentIDs.join(', ')}}, Поточна вага: ${totalWeight}`);
    } else {
      console.log(`   -> ВІДХИЛЯЄМО (порушує обмеження перетинів)`);
    }
  }

  // Завершення програми — міняємо смужки на ID
  const finalSelection = selection.map(s => s.id);
  console.log(`\n--- РЕЗУЛЬТАТ РОБОТИ ЖАДІБНОГО АЛГОРИТМУ ---`);
  console.log(`Обраний набір смужок: {${finalSelection.join(', ')}}`);
  console.log(`Максимальна сумарна вага (W): ${totalWeight}`);
  console.timeEnd("Жадібний алгоритм");
  return { selection: finalSelection, totalWeight, matrix: currentE };
}
