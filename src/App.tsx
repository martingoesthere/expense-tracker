import { useState, useEffect } from "react";
import { CategoryFilter } from "./components/CategoryFilter";
import { ExpenseForm } from "./components/ExpenseForm";
import { ExpenseList } from "./components/ExpenseList";
import { ExpenseSummary } from "./components/ExpenseSummary";
import { ExpenseSorting } from "./components/ExpenseSorting";
import { SearchItem } from "./components/SearchItem";
import type {
  CategoryFilterValue,
  Expense,
  NewExpense,
  SortOption,
} from "./types/expense";
import { loadExpenses, saveExpenses } from "./utils/storage";

const sampleExpenses: Expense[] = [
  {
    id: "1",
    title: "Groceries",
    amount: 12.5,
    category: "food",
    date: "2026-11-20",
  },
  {
    id: "2",
    title: "Bus ticket",
    amount: 2.75,
    category: "transport",
    date: "2026-11-19",
  },
  {
    id: "3",
    title: "Movie night",
    amount: 15,
    category: "fun",
    date: "2026-11-18",
  },
  {
    id: "4",
    title: "New shoes",
    amount: 80,
    category: "other",
    date: "2026-11-17",
  },
];

function App() {
  // 💾 LOAD once when the app opens
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    loadExpenses(sampleExpenses),
  );
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilterValue>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [editingId, setEditingId] = useState<string | null>(null);

  // 🔍 NEW: State to hold the current search text
  const [searchTerm, setSearchTerm] = useState("");

  // 💾 SAVE every time expenses change
  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  const isShowingAll = selectedCategory === "all";

  // 1. Filter by category first
  const categoryFiltered = isShowingAll
    ? expenses
    : expenses.filter((expense) => expense.category === selectedCategory);

  // 2. Filter by search term (case-insensitive match on the title)
  const visibleExpenses = categoryFiltered.filter((expense) =>
    expense.title.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // 3. Sort a COPY of the filtered results (never sort state directly)
  const sortedExpenses = [...visibleExpenses].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.date.localeCompare(a.date);
      case "oldest":
        return a.date.localeCompare(b.date);
      case "highest":
        return b.amount - a.amount;
      case "lowest":
        return a.amount - b.amount;
      default:
        return 0;
    }
  });

  const emptyMessage = isShowingAll
    ? "No expenses yet. Add your first one!"
    : `No ${selectedCategory} expenses yet.`;

  const summaryTitle = isShowingAll
    ? "Total spent"
    : `Total spent on ${selectedCategory}`;

  function handleAddExpense(newExpense: NewExpense) {
    const expense: Expense = {
      ...newExpense,
      id: crypto.randomUUID(),
    };
    setExpenses((previousExpenses) => [expense, ...previousExpenses]);
  }

  function handleSaveExpense(id: string, changes: NewExpense) {
    setExpenses((previousExpenses) =>
      previousExpenses.map((expense) =>
        expense.id === id ? { ...changes, id } : expense,
      ),
    );
    setEditingId(null);
  }

  function handleDeleteExpense(id: string) {
    setExpenses((previousExpenses) =>
      previousExpenses.filter((expense) => expense.id !== id),
    );
    setEditingId((currentId) => (currentId === id ? null : currentId));
  }

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-6 text-3xl font-bold text-slate-900">
          Expense Tracker
        </h1>

        {/* The total doesn't care about order, so it uses the unsorted list */}
        <ExpenseSummary expenses={visibleExpenses} title={summaryTitle} />

        <div className="mb-6">
          <ExpenseForm onSubmit={handleAddExpense} />
        </div>

        <div className="mb-4">
          <CategoryFilter
            selected={selectedCategory}
            onChange={setSelectedCategory}
          />
        </div>

        {/* 🔍 NEW: Search bar passes its typed value up to App via setSearchTerm */}
        <div className="mb-4">
          <SearchItem onSearch={setSearchTerm} />
        </div>

        <div className="mb-6">
          <ExpenseSorting value={sortBy} onChange={setSortBy} />
        </div>

        <ExpenseList
          expenses={sortedExpenses}
          editingId={editingId}
          onDeleteExpense={handleDeleteExpense}
          onEditExpense={setEditingId}
          onSaveExpense={handleSaveExpense}
          onCancelEdit={() => setEditingId(null)}
          emptyMessage={emptyMessage}
        />
      </div>
    </main>
  );
}

export default App;
