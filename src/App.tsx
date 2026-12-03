import { useState, useEffect } from "react";
import { CategoryFilter } from "./components/CategoryFilter";
import { ExpenseForm } from "./components/ExpenseForm";
import { ExpenseList } from "./components/ExpenseList";
import { ExpenseSummary } from "./components/ExpenseSummary";
import { ExpenseSorting } from "./components/ExpenseSorting";
import { SearchInput } from "./components/SearchInput";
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
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    loadExpenses(sampleExpenses),
  );
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilterValue>("all");
  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [editingId, setEditingId] = useState<string | null>(null);

  // ✅ NEW: Store the actually deleted expense here to allow restoration
  const [deletedExpense, setDeletedExpense] = useState<Expense | null>(null);

  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  const isShowingAll = selectedCategory === "all";
  const cleanSearch = searchText.trim().toLowerCase();
  const isSearching = cleanSearch !== "";

  const categoryExpenses = isShowingAll
    ? expenses
    : expenses.filter((expense) => expense.category === selectedCategory);

  const visibleExpenses = isSearching
    ? categoryExpenses.filter((expense) =>
        expense.title.toLowerCase().includes(cleanSearch),
      )
    : categoryExpenses;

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
    }
  });

  let emptyMessage = "No expenses yet. Add your first one!";
  if (isSearching) {
    emptyMessage = `No expenses match "${searchText.trim()}".`;
  } else if (!isShowingAll) {
    emptyMessage = `No ${selectedCategory} expenses yet.`;
  }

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

  // ✅ FIXED: Properly capture the deleted item and clear any previous undo state
  function handleDeleteExpense(id: string) {
    const expenseToRemove = expenses.find((exp) => exp.id === id);

    setExpenses((previousExpenses) =>
      previousExpenses.filter((expense) => expense.id !== id),
    );
    setEditingId((currentId) => (currentId === id ? null : currentId));

    if (expenseToRemove) {
      setDeletedExpense(expenseToRemove); // Save it for potential undo
    }
  }

  // ✅ NEW: Function to actually restore the deleted expense
  function handleUndoDelete() {
    if (deletedExpense) {
      setExpenses((prev) => [deletedExpense, ...prev]);
      setDeletedExpense(null); // Clear it after undoing
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-6 text-3xl font-bold text-slate-900">
          Expense Tracker
        </h1>

        <ExpenseSummary expenses={visibleExpenses} title={summaryTitle} />

        {/* ✅ NEW: Show an Undo button if an expense was just deleted */}
        {deletedExpense && (
          <div className="mb-4 flex items-center justify-between rounded bg-blue-100 p-3 text-blue-800">
            <span>Deleted "{deletedExpense.title}".</span>
            <button
              onClick={handleUndoDelete}
              className="rounded bg-blue-600 px-3 py-1 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Undo
            </button>
          </div>
        )}

        <div className="mb-6">
          <ExpenseForm onSubmit={handleAddExpense} />
        </div>

        <div className="mb-4">
          <SearchInput value={searchText} onChange={setSearchText} />
        </div>

        <div className="mb-4">
          <CategoryFilter
            selected={selectedCategory}
            onChange={setSelectedCategory}
          />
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
