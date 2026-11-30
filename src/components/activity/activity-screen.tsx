'use client';

import { useActivityScreen } from '@/hooks/use-activity-screen';
import { MonthlySummary } from './monthly-summary';
import { SearchBar } from './search-bar';
import { FilterPanel } from './filter-panel';
import { TransactionList } from './transaction-list';
import { EditTransactionModal } from './edit-transaction-modal';

export function ActivityScreen() {
  const {
    filters,
    setFilters,
    search,
    setSearch,
    showFilters,
    toggleFilters,
    editingTx,
    setEditingTx,
    closeEdit,
    isLoading,
    transactions,
    categories,
    paymentMethods,
    categoryMap,
    paymentMap,
    monthlyTotals,
    handleDelete,
  } = useActivityScreen();

  return (
    <div className='flex flex-col gap-4'>
      <MonthlySummary
        income={monthlyTotals.income}
        expense={monthlyTotals.expense}
      />

      <SearchBar
        search={search}
        onSearchChange={setSearch}
        showFilters={showFilters}
        onToggleFilters={toggleFilters}
      />

      {showFilters && (
        <FilterPanel
          filters={filters}
          onChange={setFilters}
          categories={categories}
          paymentMethods={paymentMethods}
        />
      )}

      <TransactionList
        transactions={transactions}
        isLoading={isLoading}
        categoryMap={categoryMap}
        paymentMap={paymentMap}
        onEdit={setEditingTx}
        onDelete={handleDelete}
      />

      {editingTx && (
        <EditTransactionModal
          transaction={editingTx}
          categories={categories}
          paymentMethods={paymentMethods}
          onClose={closeEdit}
        />
      )}
    </div>
  );
}
