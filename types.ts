// Enum to define the two types of transactions
export enum TransactionType {
  INCOME = "INCOME",
  EXPENSE = "EXPENSE",
}

// Enum to define spending categories
export enum Category {
  FOOD = "Food",
  TRANSPORT = "Transport",
  ENTERTAINMENT = "Entertainment",
  HEALTH = "Health",
  UTILITIES = "Utilities",
  SALARY = "Salary",
  FREELANCE = "Freelance",
  OTHER = "Other",
}

// Interface that defines the shape of a single transaction
export interface Transaction {
  id: number;
  type: TransactionType;
  category: Category;
  description: string;
  amount: number;
  date: string;
}

// Interface that defines the shape of the budget summary
export interface BudgetSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  transactionCount: number;
}

// Generic interface for a response that returns data or an error message
export interface Result<T> {
  success: boolean;
  data?: T;
  error?: string;
}