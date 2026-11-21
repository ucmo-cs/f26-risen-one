import { Component } from '@angular/core';
import { TicketService } from '../../services/ticket.service';
import { Ticket } from '../../models/ticket.model';

@Component({
  selector: 'app-ticket-list',
  templateUrl: './ticket-list.component.html',
  styleUrl: './ticket-list.component.css'
})
export class TicketListComponent {
  tickets: Ticket[] = [];

  errorMessage = '';

  constructor(private ticketService: TicketService) {}

  ngOnInit(): void {
    this.ticketService.getTickets().subscribe({
      next: (response) => {
        console.log('Tickets receive', response);
        this.tickets = response.tickets;
      },
      error: (error) => {
        this.errorMessage = 'Unable to load tickets. Try again.';
      }
    });
  }


}
