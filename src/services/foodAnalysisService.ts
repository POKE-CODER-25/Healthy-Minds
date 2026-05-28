import nutritionDatabase from '@/data/nutritionDatabase.json';
import { NutritionTotals } from '@/types/fitness';

export type ParsedFoodItem = NutritionTotals & {
  id: string;
  inputText: string;
  matchedFood: string;
  serving: string;
  quantity: number;
  confidence: number;
  needsQuantityConfirmation: boolean;
  confirmed: boolean;
};

export type ParsedMealEstimate = NutritionTotals & {
  inputText: string;
  items: ParsedFoodItem[];
  confidence: number;
  source: 'local-parser';
  needsConfirmation: boolean;
};

type FoodDatabaseItem = NutritionTotals & {
  id: string;
  names: string[];
  serving: string;
  unitGrams: number;
};

const connectorPattern = /\s+(and|with|plus|along with|aur|y|con|avec)\s+/gi;
const quantityWords: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  half: 0.5,
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  chaar: 4,
  panch: 5,
};

const database = nutritionDatabase as FoodDatabaseItem[];

export async function estimateFoodNutrition(foodName: string): Promise<ParsedMealEstimate> {
  return parseMealText(foodName);
}

export function parseMealText(inputText: string): ParsedMealEstimate {
  const cleanInput = normalize(inputText);
  const parts = splitMealText(cleanInput);
  const items = parts.map(parseFoodPart);
  const totals = sumItems(items);
  const confidence = items.length ? roundOne(items.reduce((sum, item) => sum + item.confidence, 0) / items.length) : 0;

  return {
    inputText,
    items,
    confidence,
    source: 'local-parser',
    needsConfirmation: true,
    ...totals,
  };
}

function parseFoodPart(inputText: string): ParsedFoodItem {
  const quantity = extractQuantity(inputText);
  const withoutQuantity = stripQuantity(inputText);
  const match = findBestFoodMatch(withoutQuantity);
  const multiplier = quantity.value ?? 1;
  const confidence = Math.max(0.2, Math.min(0.98, match.score - (quantity.value ? 0 : 0.12)));

  return {
    id: match.food.id,
    inputText,
    matchedFood: match.food.names[0],
    serving: match.food.serving,
    quantity: multiplier,
    calories: roundOne(match.food.calories * multiplier),
    protein: roundOne(match.food.protein * multiplier),
    carbs: roundOne(match.food.carbs * multiplier),
    fiber: roundOne(match.food.fiber * multiplier),
    confidence: roundOne(confidence),
    needsQuantityConfirmation: !quantity.value || confidence < 0.72,
    confirmed: false,
  };
}

function splitMealText(inputText: string) {
  const normalized = inputText
    .replace(/,/g, ' and ')
    .replace(connectorPattern, ' and ')
    .trim();
  const roughParts = normalized.split(/\s+and\s+/i).map((part) => part.trim()).filter(Boolean);

  if (roughParts.length > 1) {
    return roughParts;
  }

  const knownMatches = database
    .flatMap((food) => food.names.map((name) => ({ food, name })))
    .filter(({ name }) => normalized.includes(name))
    .sort((a, b) => b.name.length - a.name.length);

  return knownMatches.length > 1 ? knownMatches.map((match) => match.name) : [normalized];
}

function findBestFoodMatch(inputText: string) {
  let best = { food: database[0], score: 0 };

  for (const food of database) {
    for (const name of food.names) {
      const score = getMatchScore(inputText, name);

      if (score > best.score) {
        best = { food, score };
      }
    }
  }

  return best.score > 0 ? best : { food: database[0], score: 0.25 };
}

function getMatchScore(inputText: string, candidate: string) {
  if (inputText === candidate) {
    return 0.98;
  }

  if (inputText.includes(candidate) || candidate.includes(inputText)) {
    return 0.88;
  }

  const inputTokens = inputText.split(/\s+/).filter(Boolean);
  const candidateTokens = candidate.split(/\s+/).filter(Boolean);
  const overlap = inputTokens.filter((token) => candidateTokens.includes(token)).length;
  const tokenScore = overlap / Math.max(inputTokens.length, candidateTokens.length, 1);
  const distanceScore = 1 - levenshtein(inputText, candidate) / Math.max(inputText.length, candidate.length, 1);

  return roundOne(Math.max(tokenScore * 0.85, distanceScore * 0.75));
}

function extractQuantity(inputText: string) {
  const numericMatch = inputText.match(/(\d+(?:\.\d+)?)/);

  if (numericMatch) {
    return { value: Number.parseFloat(numericMatch[1]) };
  }

  const word = inputText.split(/\s+/).find((token) => quantityWords[token]);
  return { value: word ? quantityWords[word] : undefined };
}

function stripQuantity(inputText: string) {
  return inputText
    .replace(/\d+(?:\.\d+)?\s*(cups?|bowls?|plates?|pieces?|pcs?|servings?|medium|small|large|g|grams?)?/gi, '')
    .replace(new RegExp(`\\b(${Object.keys(quantityWords).join('|')})\\b`, 'gi'), '')
    .replace(/\b(cups?|bowls?|plates?|pieces?|pcs?|servings?|medium|small|large|g|grams?)\b/gi, '')
    .trim();
}

function sumItems(items: ParsedFoodItem[]): NutritionTotals {
  return items.reduce<NutritionTotals>(
    (total, item) => ({
      calories: roundOne(total.calories + item.calories),
      protein: roundOne(total.protein + item.protein),
      carbs: roundOne(total.carbs + item.carbs),
      fiber: roundOne(total.fiber + item.fiber),
    }),
    { calories: 0, protein: 0, carbs: 0, fiber: 0 },
  );
}

function normalize(value: string) {
  return value.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s.]/gu, ' ').replace(/\s+/g, ' ').trim();
}

function levenshtein(a: string, b: string) {
  const matrix = Array.from({ length: a.length + 1 }, (_, index) => [index]);

  for (let column = 1; column <= b.length; column += 1) {
    matrix[0][column] = column;
  }

  for (let row = 1; row <= a.length; row += 1) {
    for (let column = 1; column <= b.length; column += 1) {
      const cost = a[row - 1] === b[column - 1] ? 0 : 1;
      matrix[row][column] = Math.min(
        matrix[row - 1][column] + 1,
        matrix[row][column - 1] + 1,
        matrix[row - 1][column - 1] + cost,
      );
    }
  }

  return matrix[a.length][b.length];
}

function roundOne(value: number) {
  return Math.round(value * 10) / 10;
}
