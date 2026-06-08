import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransactionService } from '../../services/transaction.service';
import { TranslationService } from '../../translation.service';
import { Transaction } from '../../models/transaction.model';
import { TransactionFormComponent } from '../../components/transaction-form/transaction-form.component';

@Component({
  selector: 'app-cashbook',
  standalone: true,
  imports: [CommonModule, TransactionFormComponent],
  templateUrl: './cashbook.component.html',
  styleUrl: './cashbook.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CashbookComponent {
  private readonly transactionService = inject(TransactionService);
  private readonly translation = inject(TranslationService);

  readonly periods = ['all', 'daily', 'weekly', 'monthly', 'yearly'] as const;

  readonly selectedPeriod = signal<'all' | 'daily' | 'weekly' | 'monthly' | 'yearly'>('all');
  readonly showAddForm = signal(false);
  readonly selectedTransactionType = signal<'income' | 'expense'>('income');

  readonly filteredTransactions = computed(() => {
    const period = this.selectedPeriod();
    if (period === 'all') {
      return this.transactionService.getTransactionsSorted();
    }

    return this.transactionService.getTransactionsByPeriod(period);
  });

  readonly totalIncome = computed(() => {
    return this.filteredTransactions()
      .filter((transaction: Transaction) => transaction.type === 'income')
      .reduce((sum: number, transaction: Transaction) => sum + transaction.amount, 0);
  });

  readonly totalExpense = computed(() => {
    return this.filteredTransactions()
      .filter((transaction: Transaction) => transaction.type === 'expense')
      .reduce((sum: number, transaction: Transaction) => sum + transaction.amount, 0);
  });

  readonly balance = computed(() => this.totalIncome() - this.totalExpense());

  selectPeriod(period: 'all' | 'daily' | 'weekly' | 'monthly' | 'yearly') {
    this.selectedPeriod.set(period);
  }

  openAddForm(type: 'income' | 'expense') {
    this.selectedTransactionType.set(type);
    this.showAddForm.set(true);
  }

  closeForm() {
    this.showAddForm.set(false);
    this.selectedTransactionType.set('income');
  }

  onTransactionSaved(transaction: Omit<Transaction, 'id' | 'createdAt'>) {
    this.transactionService.addTransaction(transaction);
    this.closeForm();
  }

  deleteTransaction(id: string) {
    if (confirm(this.translation.translate('confirm_delete') || 'Are you sure?')) {
      this.transactionService.deleteTransaction(id);
    }
  }

  tx(key: string): string {
    return this.translation.translate(key);
  }

  rowBalance(index: number): number {
    return this.filteredTransactions().slice(0, index + 1).reduce((running, transaction) => {
      return transaction.type === 'income'
        ? running + transaction.amount
        : running - transaction.amount;
    }, 0);
  }
}
