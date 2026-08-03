# Overview

As a software engineer who works primarily in JavaScript and Python, I wanted
to deepen my understanding of static typing by learning TypeScript from
scratch. This project gave me hands on experience with TypeScript specific
features including interfaces, enums, generics, and type annotations, applied
to a real command line application I built entirely myself.

This is a command line budget tracker built with TypeScript and Node.js. To
run it locally, clone the repository, navigate into the project folder, run
`npm install` to install dependencies, then run `npm start` to launch the
program. The app runs entirely in the terminal and walks you through a menu
to manage your transactions.

I built this to practice TypeScript in a practical context rather than just
following tutorials. Every feature in the app required me to think about types,
which is exactly the kind of deliberate practice that builds real understanding
of a language.

[![Software Demo Video](https://img.youtube.com/vi/tEutwT9JP6Q/maxresdefault.jpg)](https://youtu.be/tEutwT9JP6Q)

# TypeScript Language Features

This project demonstrates the following TypeScript specific features:

**Enums** — Two enums are defined in `types.ts`. `TransactionType` has values
of INCOME and EXPENSE. `Category` has values for Food, Transport,
Entertainment, Health, Utilities, Salary, Freelance, and Other. These enums
ensure that only valid values can be assigned to those fields.

**Interfaces** — Three interfaces are defined. `Transaction` defines the shape
of every transaction object including id, type, category, description, amount,
and date. `BudgetSummary` defines the shape of the summary object returned
when calculating totals. `Result<T>` is a generic interface used as a return
type for functions that can either succeed or fail, holding either data or an
error message.

**Type Annotations** — Every variable, function parameter, and return type in
the program is explicitly typed. This includes primitive types like `string`,
`number`, and `boolean`, as well as arrays like `Transaction[]` and
`Promise<string>`.

**Generics** — The `Result<T>` interface uses a generic type parameter so it
can wrap any type of data while still enforcing the success and error structure.

**Two TypeScript Files** — `types.ts` holds all the type definitions and
`index.ts` holds all the program logic, keeping concerns cleanly separated.

# Development Environment

I developed this software using Visual Studio Code as my editor, with Git for
version control and GitHub for hosting the repository. The program is run
using tsx, a TypeScript executor for Node.js that compiles and runs TypeScript
files directly without a separate build step.

The project is written in TypeScript running on Node.js. Key built-in Node.js
modules used include `readline` for interactive terminal input, `fs` for
reading and writing the transactions JSON file, and `path` for resolving the
file path correctly across operating systems.

# Useful Websites

* [TypeScript Official Documentation](https://www.typescriptlang.org/docs)
* [TypeScript Handbook — Interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html)
* [TypeScript Handbook — Enums](https://www.typescriptlang.org/docs/handbook/enums.html)
* [TypeScript Handbook — Generics](https://www.typescriptlang.org/docs/handbook/generics.html)
* [Node.js readline Documentation](https://nodejs.org/api/readline.html)

# Future Work

* Add the ability to filter transactions by category or date range
* Add a monthly budget limit feature that warns when expenses exceed the limit
* Export transactions to a CSV file for use in spreadsheet tools
* Add color coding to the terminal output so income shows in green and
  expenses show in red
* Build a simple web interface on top of the same TypeScript logic