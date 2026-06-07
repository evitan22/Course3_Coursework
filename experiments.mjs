import { generateRandomStripes } from "./generator.mjs";
import { greedyAlgorithm } from "./greedy.mjs";
import { tabuSearch } from "./tabuClassic.mjs";

function askNumber(message, defaultValue) {
  const value = Number(prompt(message, defaultValue));
  if (Number.isNaN(value) || value <= 0) {
    alert("Помилка: введено некоректне число.");
    throw new Error(`Некоректне значення`);
  }
  return value;
}

function runManager() {
  const countExp = Number(prompt("Введіть режим роботи: 0 — Дослідження залежності часу від розмірності (n: 10, 30, 50, 100, 200), 1 — Одиничний запуск алгоритмів, більше 1 — Серія експериментів на фіксованому n"));
 
  if (countExp === 0) {
    const maxCoord = askNumber("Максимальна координата площини:", "100");
    const maxWeight = askNumber("Максимальна вага смужки:", "10");
    const maxWidth = askNumber("Максимальна товщина смужки:", "5");

    console.log(`%c=== ЗАПУСК СЕРІЇ ЕКСПЕРИМЕНТІВ залежності часу від n`, "color: #2ecc71; font-weight: bold;");
    const n = [10, 30, 50, 100, 200];
    const labelsX= [];
    const greedyTimes = [];
    const tabuTimes = [];
    for (let i = 0; i < n.length; i++) {
      labelsX.push(`n=${n[i]}`);
      const l = generateRandomStripes(n[i], maxCoord, maxWeight, maxWidth);

      const t0Greedy = performance.now();
      const greedyRes = greedyAlgorithm(l);
      const t1Greedy = performance.now();
      greedyTimes.push(t1Greedy - t0Greedy);

      // Вимірюємо Tabu Search (використовуючи вже побудовану матрицю greedyRes.matrix)
      const t0Tabu = performance.now();
      tabuSearch(l, greedyRes.selection, greedyRes.matrix);
      const t1Tabu = performance.now();
      tabuTimes.push(t1Tabu - t0Tabu);
      console.log(`Розмірність n=${n[i]} оброблена. Жадібний: ${(t1Greedy - t0Greedy).toFixed(2)} мс, Табу: ${(t1Tabu - t0Tabu).toFixed(2)} мс`);
    }

    buildPerformanceChart(labelsX, greedyTimes, tabuTimes, "Залежність середнього часу роботи алгоритмів від розмірності задач n");
    return;
  } else if (countExp === 1) {
    const n = askNumber("Кількість смужок (n):", "50");
    const maxCoord = askNumber("Максимальна координата площини:", "100");
    const maxWeight = askNumber("Максимальна вага смужки:", "10");
    const maxWidth = askNumber("Максимальна товщина смужки:", "5");
    const iterations = askNumber("Параметр tabuSearch T- кількість ітерації:", 2*n);
    const tabuListSize = askNumber("Параметр tabuSearch L - розмір tabuList:", Math.max(4, 0.05*n));

    console.log("%c=== ЗАПУСК ОДИНИЧНОГО ЕКСПЕРИМЕНТУ ===", "color: #3498db; font-weight: bold;");
    const singleList = generateRandomStripes(n, maxCoord, maxWeight, maxWidth);

    const greedyRes = greedyAlgorithm(singleList);
    // Передаємо список, жадібний результат і згенеровану матрицю
    tabuSearch(singleList, greedyRes.selection,  greedyRes.matrix, iterations, tabuListSize);

    alert("Експеримент завершено!");
    return;
  }

  const n = askNumber("Кількість смужок (n):", "50");
  const maxCoord = askNumber("Максимальна координата площини:", "100");
  const maxWeight = askNumber("Максимальна вага смужки:", "10");
  const maxWidth = askNumber("Максимальна товщина смужки:", "5");
  const iterations = askNumber("Параметр tabuSearch T- кількість ітерації:", 2*n);
  const tabuListSize = askNumber("Параметр tabuSearch L - розмір tabuList:", Math.max(4, 0.05*n));

  console.log(`%c=== ЗАПУСК СЕРІЇ З ${countExp} ЕКСПЕРИМЕНТІВ ===`, "color: #2ecc71; font-weight: bold;");

  const labelsX = [];
  const greedyTimes = [];
  const tabuTimes = [];
  const greedyW = [];
  const tabuW = [];

  for (let i = 1; i <= countExp; i++) {
    labelsX.push(`Експ. ${i}`);
    const currentList = generateRandomStripes(n, maxCoord, maxWeight, maxWidth);

    // Вимірюємо Жадібний алгоритм
    const t0Greedy = performance.now();
    const greedyRes = greedyAlgorithm(currentList);
    const t1Greedy = performance.now();
    greedyTimes.push(t1Greedy - t0Greedy);
    greedyW.push(greedyRes.totalWeight);

    // Вимірюємо Tabu Search (використовуючи вже побудовану матрицю greedyRes.matrix)
    const t0Tabu = performance.now();
    const tabuRes = tabuSearch(currentList, greedyRes.selection,  greedyRes.matrix, iterations, tabuListSize);
    const t1Tabu = performance.now();
    tabuTimes.push(t1Tabu - t0Tabu);
    tabuW.push(tabuRes.totalWeight);
  }

  buildPerformanceChart(labelsX, greedyTimes, tabuTimes);
  buildWeightChart(labelsX, greedyW, tabuW);
}

function buildPerformanceChart(labels, greedyData, tabuData) {
  let canvas = document.getElementById("myChart");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "myChart";
    canvas.style.maxWidth = "800px";
    canvas.style.margin = "30px auto";
    canvas.style.display = "block";
    document.body.appendChild(canvas);
  }

  const ctx = canvas.getContext("2d");
  if (window.currentChartInstance) {
    window.currentChartInstance.destroy();
  }

  window.currentChartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Жадібний алгоритм (час, мс)",
          data: greedyData,
          borderColor: "#3498db",
          borderWidth: 2,
          tension: 0.1
        },
        {
          label: "Алгоритм Tabu Search (час, мс)",
          data: tabuData,
          borderColor: "#e74c3c",
          borderWidth: 2,
          tension: 0.1
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        y: { title: { display: true, text: "Час, мс" }, beginAtZero: true },
        x: { title: { display: true, text: "Згенеровані індивідуальні задачі" } }
      }
    }
  });
}
function buildWeightChart(labels, greedyData, tabuData) {
  let canvas = document.getElementById("myChart2");
  const ctx = canvas.getContext("2d");

  new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Жадібний алгоритм (W)",
          data: greedyData,
          borderColor: "#3498db",
          borderWidth: 2,
          tension: 0.1
        },
        {
          label: "Алгоритм Tabu Search (W)",
          data: tabuData,
          borderColor: "#e74c3c",
          borderWidth: 2,
          tension: 0.1
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        y: { title: { display: true, text: "Значення цільової функції W" }, beginAtZero: true },
        x: { title: { display: true, text: "Згенеровані індивідуальні задачі" } }
      }
    }
  });
}

setTimeout(runManager, 500);
