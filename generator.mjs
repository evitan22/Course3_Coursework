// Функція для генерації випадкового цілого числа в діапазоні [min, max]
const getRandomInt = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Допоміжна функція для випадкового вибору типу ('A' або 'B')
const getRandomType = () => {
  return Math.random() < 0.5 ? 'A' : 'B';
};

export function generateRandomStripes(n, MaxCoord, MaxWeight, MaxWidth) {
  const stripes = [];

  for (let i = 1; i <= n; i++) {
    stripes.push({
      id: i,
      start: {
        x: getRandomInt(-MaxCoord, MaxCoord),
        y: getRandomInt(-MaxCoord, MaxCoord)
      },
      end: {
        x: getRandomInt(-MaxCoord, MaxCoord),
        y: getRandomInt(-MaxCoord, MaxCoord)
      },
      w: getRandomInt(1, MaxWeight),
      b: getRandomInt(1, MaxWidth),
      type: getRandomType()
    });
  }

  console.log(`Згенеровано смужок: ${n}`);
  console.log(JSON.stringify(stripes, null, 2));
  return stripes;
}
