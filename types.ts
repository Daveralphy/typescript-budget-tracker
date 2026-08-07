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

// Custom error class for budget tracker validation errors
export class BudgetTrackerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BudgetTrackerError";
  }
}

// Student-created class that represents a Budget and encapsulates
// all logic for managing transactions and calculating summaries
export class Budget {
  private transactions: Transaction[];

  constructor() {
    this.transactions = [];
  }

  // Add a transaction to the budget
  addTransaction(transaction: Transaction): void {
    this.transactions.push(transaction);
  }

  // Set the full list of transactions loaded from storage
  setTransactions(transactions: Transaction[]): void {
    this.transactions = transactions;
  }

  // Get all transactions
  getTransactions(): Transaction[] {
    return this.transactions;
  }

  // Get only income transactions
  getIncomeTransactions(): Transaction[] {
    return this.transactions.filter(
      (t) => t.type === TransactionType.INCOME
    );
  }

  // Get only expense transactions
  getExpenseTransactions(): Transaction[] {
    return this.transactions.filter(
      (t) => t.type === TransactionType.EXPENSE
    );
  }

  // Calculate the total income using reduce
  getTotalIncome(): number {
    return this.getIncomeTransactions().reduce(
      (sum, t) => sum + t.amount, 0
    );
  }

  // Calculate the total expenses using reduce
  getTotalExpenses(): number {
    return this.getExpenseTransactions().reduce(
      (sum, t) => sum + t.amount, 0
    );
  }

  // Calculate the current balance
  getBalance(): number {
    return this.getTotalIncome() - this.getTotalExpenses();
  }

  // Return a full budget summary object
  getSummary(): BudgetSummary {
    return {
      totalIncome: this.getTotalIncome(),
      totalExpenses: this.getTotalExpenses(),
      balance: this.getBalance(),
      transactionCount: this.transactions.length,
    };
  }

  // Remove a transaction by its index in the list
  removeByIndex(index: number): Transaction {
    if (index < 0 || index >= this.transactions.length) {
      throw new BudgetTrackerError("Invalid transaction number.");
    }
    return this.transactions.splice(index, 1)[0];
  }
}