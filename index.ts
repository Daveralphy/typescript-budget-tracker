import * as readline from "readline";
import * as fs from "fs";
import * as path from "path";
import {
  Transaction,
  TransactionType,
  Category,
  Result,
  BudgetTrackerError,
  Budget,
} from "./types";

// File path where transactions are saved
const DATA_FILE: string = path.join(__dirname, "transactions.json");

// Load all transactions from the JSON file into a Budget instance
function loadBudget(): Budget {
  try {
    const budget = new Budget();
    if (!fs.existsSync(DATA_FILE)) {
      return budget;
    }
    const raw: string = fs.readFileSync(DATA_FILE, "utf-8");
    const transactions: Transaction[] = JSON.parse(raw) as Transaction[];
    budget.setTransactions(transactions);
    return budget;
  } catch (error) {
    throw new BudgetTrackerError("Failed to load transactions from file.");
  }
}

// Save all transactions from a Budget instance to the JSON file
function saveBudget(budget: Budget): void {
  try {
    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(budget.getTransactions(), null, 2)
    );
  } catch (error) {
    throw new BudgetTrackerError("Failed to save transactions to file.");
  }
}

// Add a new transaction to the budget and save it
function addTransaction(
  type: TransactionType,
  category: Category,
  description: string,
  amount: number
): Result<Transaction> {
  try {
    if (amount <= 0) {
      throw new BudgetTrackerError("Amount must be greater than zero.");
    }
    if (description.trim() === "") {
      throw new BudgetTrackerError("Description cannot be empty.");
    }

    const budget: Budget = loadBudget();

    const newTransaction: Transaction = {
      id: Date.now(),
      type,
      category,
      description: description.trim(),
      amount,
      date: new Date().toLocaleDateString(),
    };

    budget.addTransaction(newTransaction);
    saveBudget(budget);

    return { success: true, data: newTransaction };
  } catch (error) {
    if (error instanceof BudgetTrackerError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "An unexpected error occurred." };
  }
}

// Recursively calculate the total amount from a list of transactions
// This function calls itself with an incremented index until all items are summed
function calculateTotal(
  transactions: Transaction[],
  index: number = 0
): number {
  if (index >= transactions.length) {
    return 0;
  }
  return transactions[index].amount + calculateTotal(transactions, index + 1);
}

// Display all transactions with a short index number for easy deletion
function listTransactions(): Budget {
  const budget: Budget = loadBudget();
  const transactions: Transaction[] = budget.getTransactions();

  if (transactions.length === 0) {
    console.log("\n  No transactions found.\n");
    return budget;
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

  return budget;
}

// Display the budget summary using the Budget class methods
// Uses the recursive calculateTotal function to verify totals
function displaySummary(): void {
  const budget: Budget = loadBudget();
  const summary = budget.getSummary();

  // Use recursive function to independently verify the totals
  const recursiveIncome: number = calculateTotal(
    budget.getIncomeTransactions()
  );
  const recursiveExpenses: number = calculateTotal(
    budget.getExpenseTransactions()
  );

  console.log("\n─────────────────────────────────────────");
  console.log("  BUDGET SUMMARY");
  console.log("─────────────────────────────────────────");
  console.log(`  Total Income:    $${recursiveIncome.toFixed(2)}`);
  console.log(`  Total Expenses:  $${recursiveExpenses.toFixed(2)}`);
  console.log(`  Balance:         $${(recursiveIncome - recursiveExpenses).toFixed(2)}`);
  console.log(`  Transactions:    ${summary.transactionCount}`);
  console.log("─────────────────────────────────────────\n");
}

// Delete a transaction by its list number shown in the transactions list
function deleteByIndex(index: number): Result<string> {
  try {
    const budget: Budget = loadBudget();
    const removed: Transaction = budget.removeByIndex(index - 1);
    saveBudget(budget);
    return { success: true, data: `Deleted: ${removed.description}` };
  } catch (error) {
    if (error instanceof BudgetTrackerError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "An unexpected error occurred." };
  }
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

// Recursively show the menu and handle user input until the user exits
// Each call handles one menu interaction then calls itself again
async function showMenu(
  rl: readline.Interface,
  ask: (question: string) => Promise<string>
): Promise<void> {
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
      console.log(
        `\n  Saved: ${result.data.description} — $${result.data.amount.toFixed(2)}`
      );
    } else {
      console.log(`\n  Error: ${result.error}`);
    }

    return showMenu(rl, ask);
  } else if (choice === "3") {
    listTransactions();
    return showMenu(rl, ask);
  } else if (choice === "4") {
    displaySummary();
    return showMenu(rl, ask);
  } else if (choice === "5") {
    const budget: Budget = listTransactions();
    if (budget.getTransactions().length > 0) {
      const numStr: string = await ask(
        "  Enter transaction number to delete (#): "
      );
      const num: number = parseInt(numStr);
      const result: Result<string> = deleteByIndex(num);
      console.log(`\n  ${result.success ? result.data : result.error}`);
    }
    return showMenu(rl, ask);
  } else if (choice === "6") {
    console.log("\n  Goodbye!\n");
    rl.close();
  } else {
    console.log("\n  Invalid option. Please try again.");
    return showMenu(rl, ask);
  }
}

// Main entry point — sets up readline and starts the recursive menu
async function main(): Promise<void> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const ask = (question: string): Promise<string> =>
    new Promise((resolve) => rl.question(question, resolve));

  console.log("\n========================================");
  console.log("   TYPESCRIPT BUDGET TRACKER");
  console.log("========================================");

  await showMenu(rl, ask);
}

// Start the program
main();