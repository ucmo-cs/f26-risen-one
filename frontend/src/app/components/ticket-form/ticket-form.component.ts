import { Component } from '@angular/core';
import { TicketService } from '../../services/ticket.service';
import { Ticket } from '../../models/ticket.model';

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
  errorMessage = '';

  constructor(private ticketService: TicketService) {}
  
  submitTicket(): void {
  if (
    this.ticket.title.trim() === '' ||
    this.ticket.description.trim() === ''
  ) {
    return;
  }

  console.log('Ticket submitted:', this.ticket);



  this.submitted = false;
  this.errorMessage = '';

  this.ticketService.createTicket(this.ticket).subscribe({
      next: (response) => {
        console.log('Ticket created successfully!', response);
        this.submitted = true;
      },
      error: (error) => {
        this.errorMessage = 'Unable to submit a ticket.';
      }
    });
  }
}
