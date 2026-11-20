export interface Ticket {
    id: string;
    number: number;
    title: string;
    url: string;
    status: string;
}

export interface TicketResponse {
    project: string; 
    tickets: Ticket[];
}

export interface CreateTicketRequest{
    title: string;
    description: string;
}

export interface CreatedIssue{
    number: number;
    title: string;
    url: string;
}

export interface CreateTicketResponse{
    issue: CreatedIssue;
    projectItemId: string;
}

