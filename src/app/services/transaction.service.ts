import { Injectable, signal } from '@angular/core';
import { Transaction } from '../models/transaction.model';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private transactions = signal<Transaction[]>([]);

  private sortTransactions(transactions: Transaction[]) {
    return [...transactions].sort((left, right) => {
      const dateDifference = left.date.getTime() - right.date.getTime();
      if (dateDifference !== 0) {
        return dateDifference;
      }

      const createdAtDifference = left.createdAt.getTime() - right.createdAt.getTime();
      if (createdAtDifference !== 0) {
        return createdAtDifference;
      }

      return left.id.localeCompare(right.id);
    });
  }

  getTransactions() {
    return this.transactions;
  }

  getTransactionsSorted() {
    return this.sortTransactions(this.transactions());
  }

  addTransaction(transaction: Omit<Transaction, 'id' | 'createdAt'>) {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    this.transactions.update(trans => [...trans, newTransaction]);
    return newTransaction;
  }

  updateTransaction(id: string, updates: Partial<Transaction>) {
    this.transactions.update(trans =>
      trans.map(t => t.id === id ? { ...t, ...updates } : t)
    );
  }

  deleteTransaction(id: string) {
    this.transactions.update(trans => trans.filter(t => t.id !== id));
  }

  getTotalIncome() {
    return this.transactions()
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  getTotalExpense() {
    return this.transactions()
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  getBalance() {
    return this.getTotalIncome() - this.getTotalExpense();
  }

  getTransactionsByDateRange(startDate: Date, endDate: Date) {
    return this.sortTransactions(this.transactions().filter(t => {
      const tDate = new Date(t.date);
      return tDate >= startDate && tDate <= endDate;
    }));
  }

  getTransactionsByPeriod(period: 'daily' | 'weekly' | 'monthly' | 'yearly') {
    const today = new Date();
    const endOfToday = new Date(today);
    endOfToday.setHours(23, 59, 59, 999);
    let startDate: Date;

    switch (period) {
      case 'daily':
        startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        break;
      case 'weekly':
        const dayOfWeek = today.getDay();
        startDate = new Date(today);
        startDate.setDate(today.getDate() - dayOfWeek);
        break;
      case 'monthly':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      case 'yearly':
        startDate = new Date(today.getFullYear(), 0, 1);
        break;
    }

    return this.getTransactionsByDateRange(startDate, endOfToday);
  }
}
