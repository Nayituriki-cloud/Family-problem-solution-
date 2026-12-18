import React, { useState } from 'react';
import { Lock, Plus, Trash2, Wallet } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type { BudgetItem, FamilyAppState, FamilyMember } from '../types/family.ts';
import { canRoleEditBudget } from '../utils/safety.ts';

interface BudgetViewProps {
  state: FamilyAppState;
  activeMember: FamilyMember;
  onAddBudgetItem: (item: BudgetItem) => void;
  onRemoveBudgetItem: (id: string) => void;
}

export const BudgetView: React.FC<BudgetViewProps> = ({
  state,
  activeMember,
  onAddBudgetItem,
  onRemoveBudgetItem,
}) => {
  const t = TRANSLATIONS[state.language];
  const [filterType, setFilterType] = useState<'all' | BudgetItem['type']>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [bType, setBType] = useState<BudgetItem['type']>('expense');
  const [bTitle, setBTitle] = useState('');
  const [bCategory, setBCategory] = useState('Household Living');
  const [bAmount, setBAmount] = useState('');
  const [bResponsible, setBResponsible] = useState(activeMember.name);

  if (!activeMember.canViewFinances) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-10 text-center max-w-xl mx-auto space-y-3">
        <Lock className="w-8 h-8 text-slate-400 mx-auto" />
        <h1 className="text-lg font-bold text-slate-900">{t.nav.family_budget}</h1>
        <p className="text-sm text-slate-600">
          Detailed household income, loan repayments, and adult financial records are restricted for{' '}
          <strong>{activeMember.name}</strong> ({t.roles[activeMember.role].label}).
        </p>
        <p className="text-xs text-slate-500">
          Switch to a Parent/Guardian or Family Administrator profile in the header to manage
          household finances.
        </p>
      </div>
    );
  }

  const incomeTotal = state.budgetItems
    .filter((i) => i.type === 'income')
    .reduce((sum, i) => sum + i.amountRwf, 0);
  const expenseTotal = state.budgetItems
    .filter((i) => i.type === 'expense')
    .reduce((sum, i) => sum + i.amountRwf, 0);
  const debtTotal = state.budgetItems
    .filter((i) => i.type === 'debt')
    .reduce((sum, i) => sum + i.amountRwf, 0);
  const savingsTotal = state.budgetItems
    .filter((i) => i.type === 'savings')
    .reduce((sum, i) => sum + i.amountRwf, 0);
  const netRemaining = incomeTotal - expenseTotal - debtTotal - savingsTotal;

  const filtered = state.budgetItems.filter((item) =>
    filterType === 'all' ? true : item.type === filterType
  );

  const canEdit = canRoleEditBudget(activeMember.role);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(bAmount);
    if (!bTitle.trim() || !Number.isFinite(numeric) || numeric <= 0) return;

    onAddBudgetItem({
      id: `bud-${Date.now()}`,
      type: bType,
      title: bTitle.trim(),
      category: bCategory.trim() || 'General',
      amountRwf: Math.round(numeric),
      cadence: 'monthly',
      responsibleName: bResponsible.trim() || activeMember.name,
      dueDate: new Date().toISOString().slice(0, 10),
      status: 'on_track',
    });
    setBTitle('');
    setBAmount('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t.nav.family_budget}</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Transparent monthly planning for income, school & household expenses, debts, and
            emergency savings.
          </p>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={() => setShowAdd((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{showAdd ? t.common.cancel : 'Add Budget Entry'}</span>
          </button>
        )}
      </div>

      {/* 4 Financial Summary Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Monthly Income</p>
          <p className="mt-1.5 text-xl font-bold text-slate-900 font-mono tabular-nums">
            {incomeTotal.toLocaleString()} RWF
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Living & Education Expenses</p>
          <p className="mt-1.5 text-xl font-bold text-slate-900 font-mono tabular-nums">
            {expenseTotal.toLocaleString()} RWF
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Savings & Loan Repayments</p>
          <p className="mt-1.5 text-xl font-bold text-slate-900 font-mono tabular-nums">
            {(savingsTotal + debtTotal).toLocaleString()} RWF
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Unallocated Monthly Balance</p>
          <p
            className={`mt-1.5 text-xl font-bold font-mono tabular-nums ${
              netRemaining >= 0 ? 'text-teal-700' : 'text-red-700'
            }`}
          >
            {netRemaining.toLocaleString()} RWF
          </p>
        </div>
      </div>

      {/* Add Budget Form */}
      {showAdd && canEdit && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">Record Budget Item</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              value={bType}
              onChange={(e) => setBType(e.target.value as BudgetItem['type'])}
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
              <option value="savings">Savings</option>
              <option value="debt">Debt / Loan</option>
            </select>
            <input
              type="text"
              required
              value={bTitle}
              onChange={(e) => setBTitle(e.target.value)}
              placeholder="Item description"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg lg:col-span-2"
            />
            <input
              type="number"
              required
              min={1}
              value={bAmount}
              onChange={(e) => setBAmount(e.target.value)}
              placeholder="Amount (RWF)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
            />
            <input
              type="text"
              value={bCategory}
              onChange={(e) => setBCategory(e.target.value)}
              placeholder="Category"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={bResponsible}
              onChange={(e) => setBResponsible(e.target.value)}
              placeholder="Responsible family member"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg w-full sm:w-64"
            />
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
            >
              Save Budget Entry
            </button>
          </div>
        </form>
      )}

      {/* Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-teal-700" />
            <h2 className="text-base font-semibold text-slate-900">Household Financial Ledger</h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['all', 'income', 'expense', 'savings', 'debt'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterType(tab)}
                className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                  filterType === tab
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Item</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Responsible</th>
                <th className="py-3 px-4 text-right">Amount (RWF)</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-6 font-medium text-slate-900">{item.title}</td>
                  <td className="py-3 px-4 capitalize text-slate-600">{item.type}</td>
                  <td className="py-3 px-4 text-slate-600">{item.category}</td>
                  <td className="py-3 px-4 text-slate-600">{item.responsibleName}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900">
                    {item.type === 'income' ? '+' : '-'}
                    {item.amountRwf.toLocaleString()}
                  </td>
                  <td className="py-3 px-6 text-right">
                    {canEdit ? (
                      <button
                        type="button"
                        onClick={() => onRemoveBudgetItem(item.id)}
                        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
