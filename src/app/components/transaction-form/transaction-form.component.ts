import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslationService } from '../../translation.service';
import { Transaction } from '../../models/transaction.model';

@Component({
  selector: 'app-transaction-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transaction-form.component.html',
  styleUrl: './transaction-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TransactionFormComponent {
  initialType = input<'income' | 'expense'>('income');
  onSave = output<Omit<Transaction, 'id' | 'createdAt'>>();
  onCancel = output<void>();

  description = signal('');
  amount = signal('');
  selectedDate = signal(new Date().toISOString().split('T')[0]);
  transactionType = signal<'income' | 'expense'>('income');

  constructor(public translation: TranslationService) {}

  private syncInitialType = effect(() => {
    this.transactionType.set(this.initialType());
  });

  submit() {
    if (!this.description() || !this.amount()) {
      alert('Please fill in all fields');
      return;
    }

    const transaction: Omit<Transaction, 'id' | 'createdAt'> = {
      date: new Date(`${this.selectedDate()}T00:00:00`),
      description: this.description(),
      amount: parseFloat(this.amount()),
      type: this.transactionType()
    };

    this.onSave.emit(transaction);
    this.resetForm();
  }

  cancel() {
    this.resetForm();
    this.onCancel.emit();
  }

  private resetForm() {
    this.description.set('');
    this.amount.set('');
    this.selectedDate.set(new Date().toISOString().split('T')[0]);
    this.transactionType.set('income');
  }

  tx(key: string): string {
    return this.translation.translate(key);
  }
}
