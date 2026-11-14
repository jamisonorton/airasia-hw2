export const allowedCardTypes = ["Electronic", "Physical"] as const;

type CardType = (typeof allowedCardTypes)[number];

type GiftCardInput = {
  cardName: unknown;
  cardType: unknown;
  cardValue: unknown;
  points: unknown;
};

type ValidGiftCard = {
  cardName: string;
  cardType: CardType;
  cardValue: number;
  points: number;
};

type ValidationResult =
  | { valid: true; data: ValidGiftCard }
  | { valid: false; errors: string[] };

function toNumber(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  return Number.NaN;
}

function isCardType(value: string): value is CardType {
  return allowedCardTypes.some((allowed) => allowed === value);
}

export function validateGiftCardInput(input: GiftCardInput): ValidationResult {
  const errors: string[] = [];

  const cardName =
    typeof input.cardName === "string" ? input.cardName.trim() : "";
  const cardType =
    typeof input.cardType === "string" ? input.cardType.trim() : "";
  const cardValue = toNumber(input.cardValue);
  const points = toNumber(input.points);
  const validType = isCardType(cardType);

  if (cardName.length === 0 || cardName.length > 100) {
    errors.push("Card Name must be 1 to 100 characters.");
  }
  if (!validType) errors.push("Choose an allowed Card Type.");
  if (!Number.isFinite(cardValue) || cardValue <= 0) {
    errors.push("Card Value must be a positive number.");
  }
  if (!Number.isSafeInteger(points) || points <= 0) {
    errors.push("Points Required must be a positive whole number.");
  }

  if (errors.length > 0 || !validType) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: { cardName, cardType, cardValue, points },
  };
}
