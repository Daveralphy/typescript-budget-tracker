import * as readline from "readline";
import * as fs from "fs";
import * as path from "path";
import { Transaction, TransactionType, Category, BudgetSummary, Result } from "./types";

// File path where transactions are saved
const DATA_FILE: string = path.join(__dirname, "transactions.json");

// Load all transactions from the JSON file
function loadTransactions(): Transaction[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const raw: string = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw) as Transaction[];
}

// Save all transactions to the JSON file
function saveTransactions(transactions: Transaction[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(transactions, null, 2));
}

// Add a new transaction and save it to the file
function addTransaction(
  type: TransactionType,
  category: Category,
  description: string,
  amount: number
): Result<Transaction> {
  if (amount <= 0) {
    return { success: false, error: "Amount must be greater than zero." };
  }
  if (description.trim() === "") {
    return { success: false, error: "Description cannot be empty." };
  }

  const transactions: Transaction[] = loadTransactions();

  const newTransaction: Transaction = {
    id: Date.now(),
    type,
    category,
    description: description.trim(),
    amount,
    date: new Date().toLocaleDateString(),
  };

  transactions.push(newTransaction);
  saveTransactions(transactions);

  return { success: true, data: newTransaction };
}

// Calculate and return a summary of income, expenses and balance
function getBudgetSummary(): BudgetSummary {
  const transactions: Transaction[] = loadTransactions();

  const totalIncome: number = transactions
    .filter((t) => t.type === TransactionType.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses: number = transactions
    .filter((t) => t.type === TransactionType.EXPENSE)
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
    transactionCount: transactions.length,
  };
}

// Display all transactions with a short index number for easy deletion
function listTransactions(): Transaction[] {
  const transactions: Transaction[] = loadTransactions();

  if (transactions.length === 0) {
    console.log("\n  No transactions found.\n");
    return transactions;
  }

  console.log("\n─────────────────────────────────────────");
  console.log("  TRANSACTIONS");
  console.log("─────────────────────────────────────────");

  transactions.forEach((t: Transaction, index: number) => {
    const sign: string = t.type === TransactionType.INCOME ? "+" : "-";
    console.log(`  #${index + 1} [${t.date}] ${t.type} | ${t.category}`);
    console.log(`  ${t.description} — ${sign}$${t.amount.toFixed(2)}`);
    console.log("  ─────────────────────────────────────");
  });

  return transactions;
}

// Display the budget summary to the console
function displaySummary(): void {
  const summary: BudgetSummary = getBudgetSummary();

  console.log("\n─────────────────────────────────────────");
  console.log("  BUDGET SUMMARY");
  console.log("─────────────────────────────────────────");
  console.log(`  Total Income:    $${summary.totalIncome.toFixed(2)}`);
  console.log(`  Total Expenses:  $${summary.totalExpenses.toFixed(2)}`);
  console.log(`  Balance:         $${summary.balance.toFixed(2)}`);
  console.log(`  Transactions:    ${summary.transactionCount}`);
  console.log("─────────────────────────────────────────\n");
}

// Delete a transaction by its list number shown in the transactions list
function deleteByIndex(index: number): Result<string> {
  const transactions: Transaction[] = loadTransactions();

  if (index < 1 || index > transactions.length) {
    return { success: false, error: "Invalid transaction number." };
  }

  const removed: Transaction = transactions.splice(index - 1, 1)[0];
  saveTransactions(transactions);
  return { success: true, data: `Deleted: ${removed.description}` };
}

// Prompt the user to pick a category from the list
function promptCategory(rl: readline.Interface): Promise<Category> {
  return new Promise((resolve) => {
    const categories: Category[] = Object.values(Category);
    console.log("\n  Categories:");
    categories.forEach((c, i) => console.log(`  ${i + 1}. ${c}`));

    rl.question("\n  Choose a category number: ", (answer: string) => {
      const index: number = parseInt(answer) - 1;
      if (index >= 0 && index < categories.length) {
        resolve(categories[index]);
      } else {
        resolve(Category.OTHER);
      }
    });
  });
}

// Main menu loop that runs until the user exits
async function main(): Promise<void> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  // Helper to wrap rl.question in a Promise
  const ask = (question: string): Promise<string> =>
    new Promise((resolve) => rl.question(question, resolve));

  console.log("\n========================================");
  console.log("   TYPESCRIPT BUDGET TRACKER");
  console.log("========================================");

  let running: boolean = true;

  while (running) {
    console.log("\n  1. Add Income");
    console.log("  2. Add Expense");
    console.log("  3. View All Transactions");
    console.log("  4. View Budget Summary");
    console.log("  5. Delete a Transaction");
    console.log("  6. Exit");

    const choice: string = await ask("\n  Choose an option: ");

    if (choice === "1" || choice === "2") {
      const type: TransactionType =
        choice === "1" ? TransactionType.INCOME : TransactionType.EXPENSE;

      const category: Category = await promptCategory(rl);
      const description: string = await ask("  Description: ");
      const amountStr: string = await ask("  Amount: $");
      const amount: number = parseFloat(amountStr);

      const result: Result<Transaction> = addTransaction(
        type,
        category,
        description,
        amount
      );

      if (result.success && result.data) {
        console.log(`\n  Saved: ${result.data.description} — $${result.data.amount.toFixed(2)}`);
      } else {
        console.log(`\n  Error: ${result.error}`);
      }
    } else if (choice === "3") {
      listTransactions();
    } else if (choice === "4") {
      displaySummary();
    } else if (choice === "5") {
      const transactions: Transaction[] = listTransactions();
      if (transactions.length > 0) {
        const numStr: string = await ask("  Enter transaction number to delete (#): ");
        const num: number = parseInt(numStr);
        const result: Result<string> = deleteByIndex(num);
        console.log(`\n  ${result.success ? result.data : result.error}`);
      }
    } else if (choice === "6") {
      console.log("\n  Goodbye!\n");
      running = false;
    } else {
      console.log("\n  Invalid option. Please try again.");
    }
  }

  rl.close();
}

// Start the program
main();