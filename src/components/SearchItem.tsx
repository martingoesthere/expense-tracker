import React, { useState } from "react";

// This interface is allowed now because the file is .tsx
interface SearchItemProps {
  onSearch: (term: string) => void;
}

export function SearchItem({ onSearch }: SearchItemProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    onSearch(value);
  };

  return (
    <div className="mb-4">
      <input
        type="text"
        name="search"
        placeholder="Search expenses by title..."
        value={searchTerm}
        onChange={handleChange}
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
    </div>
  );
}