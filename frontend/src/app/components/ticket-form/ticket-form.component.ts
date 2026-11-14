import { Component } from '@angular/core';

@Component({
  selector: 'app-ticket-form',
  templateUrl: './ticket-form.component.html',
  styleUrl: './ticket-form.component.css'
})
export class TicketFormComponent {

  ticket = {
    title: '',
    description: ''
  };

  submitted = false;

  submitTicket(): void {
  if (
    this.ticket.title.trim() === '' ||
    this.ticket.description.trim() === ''
  ) {
    return;
  }

  console.log('Ticket submitted:', this.ticket);

  this.submitted = true;

    // Later, call AWS backend here.
  }
}
