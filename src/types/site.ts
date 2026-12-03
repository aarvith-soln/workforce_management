export interface Site {
  id: string;
  name: string;
  location: string;
  timezone: string;
  status: 'active' | 'inactive';
}

export interface ShiftSchedule {
  id: string;
  siteId: string;
  name: string;
  startTime: string;
  endTime: string;
  assignedWorkers: number;
}

export interface TransportAssignment {
  id: string;
  siteId: string;
  vehicleNumber: string;
  driverName: string;
  routeName: string;
  pickupTime: string;
  workerCount: number;
}
