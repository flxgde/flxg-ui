import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { MenuItem, MessageService, SelectItem } from 'primeng/api';
import { Ripple } from 'primeng/ripple';

@Component({
  selector: 'app-root',
  imports: [ButtonModule, CardModule, InputTextModule, TextareaModule, TableModule, ToastModule, Ripple],
  templateUrl: './app.html',
})
export class App {
  crumbs: MenuItem[] = [{ label: 'Home' }];
  options: SelectItem[] = [];

  constructor(private readonly messages: MessageService) {}
}
