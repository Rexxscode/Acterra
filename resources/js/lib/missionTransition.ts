let pendingTicketArrival = false;

export function markMissionTicketArrival() {
    pendingTicketArrival = true;
}

export function consumeMissionTicketArrival(): boolean {
    const wasPending = pendingTicketArrival;
    pendingTicketArrival = false;
    return wasPending;
}
