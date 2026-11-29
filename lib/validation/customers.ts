type AccountType = "Standard" | "Premium" | "Family" | "Business";

type CustomerInput = {
  name: unknown;
  email: unknown;
  username: unknown;
  password: unknown;
  accountType: unknown;
  points: unknown;
};

type ValidCustomer = {
  name: string;
  email: string;
  username: string;
  password: string;
  accountType: AccountType;
  points: number;
};

type ValidationResult =
  | { valid: true; data: ValidCustomer }
  | { valid: false; errors: string[] };

function isAccountType(value: unknown): value is AccountType {
  return (
    value === "Standard" ||
    value === "Premium" ||
    value === "Family" ||
    value === "Business"
  );
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isAllowedUsername(value: string): boolean {
  return /^[a-zA-Z0-9_.]+$/.test(value);
}

export function validateCustomerInput(input: CustomerInput): ValidationResult {
  const errors: string[] = [];

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const username =
    typeof input.username === "string" ? input.username.trim() : "";
  const password = typeof input.password === "string" ? input.password : "";

  const accountType = isAccountType(input.accountType)
    ? input.accountType
    : null;

  const pointsText =
    typeof input.points === "string" ? input.points.trim() : "";
  const points = pointsText === "" ? NaN : Number(pointsText);

  if (!Number.isSafeInteger(points) || points < 0) {
    errors.push("Starting points must be a non-negative whole number.");
  }
  if (name.length === 0 || name.length > 100) {
    errors.push("Customer Name must be 1 to 100 characters.");
  }
  if (email.length > 100 || !isEmail(email)) {
    errors.push("Enter a valid email address no longer than 100 characters.");
  }
  if (
    username.length < 3 ||
    username.length > 30 ||
    !isAllowedUsername(username)
  ) {
    errors.push(
      "Username must be 3–30 characters using letters, numbers, _ or .",
    );
  }
  if (password.length < 8 || password.length > 100) {
    errors.push("Customer Password must be 8 to 100 characters.");
  }
  if (accountType === null) {
    errors.push("Select a valid account type.");
  }

  if (errors.length > 0 || accountType === null) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: { name, email, username, password, accountType, points },
  };
}
