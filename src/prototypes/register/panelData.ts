/**
 * What the Flåter and Kontraktskjøretøy details panels show beyond the table's columns
 * (sketches 02b–02e, 17b), by the row's id. Prototype data, as `registerData.ts`: not Sobek's
 * shape. What the panels can work out from the rows (the linked fleet, the vehicles in a
 * fleet, where a contractual vehicle is used) is worked out there, not repeated here. The
 * history names the user who made the change, as Sobek's `changedBy` does.
 */

/** A fleet's details (sketches 02b–02e). */
export interface FleetDetail {
  /** Oppdragsgiver: who ordered the transport (the agreement's buyer). */
  client?: string;
  /** Leverandør: who runs it (the agreement's operator). */
  supplier?: string;
  /** The organisation the fleet belongs to, as Sobek's `transportOrganisationRef`. */
  owner: string;
  description: string;
  /** A contract fleet: the contractual vehicles it asks for, and how many of each. */
  contractVehicles?: { count: number; id: string }[];
  /** A fleet with an agreement: delivered vehicles that do not meet the requirements. */
  deviations?: number;
  /** Newest first. */
  history?: string[];
}

export const FLEET_DETAILS: Record<string, FleetDetail> = {
  'CVT:Fleet:1': {
    client: 'AKT',
    supplier: 'Vy Buss AS',
    owner: 'AKT',
    description: 'Krav til bybusser i Kristiansand',
    contractVehicles: [{ count: 30, id: 'CVT:VehicleType:1' }],
    deviations: 3,
  },
  'NMR:Fleet:1': {
    client: 'AKT',
    supplier: 'Vy Buss AS',
    owner: 'Vy Buss AS',
    description: 'Bybusser i Kristiansand',
    deviations: 3,
  },
  'CVT:Fleet:2': {
    client: 'AKT',
    supplier: 'Vy Buss AS',
    owner: 'AKT',
    description: 'Krav til regionbusser i Kristiansand-området',
    contractVehicles: [
      { count: 10, id: 'CVT:VehicleType:3' },
      { count: 2, id: 'CVT:VehicleType:5' },
    ],
  },
  'NMR:Fleet:2': {
    client: 'Vestfold fylkeskommune',
    supplier: 'Vy Buss AS',
    owner: 'Vy Buss AS',
    description: 'Bybusser i Tønsberg',
  },
  'NMR:Fleet:3': {
    owner: 'Vy Buss AS',
    description: 'Reservebusser i Agder',
    history: ['03.11.2026 – ola.nordmann opprettet flåten'],
  },
};

/** A contractual vehicle's details (sketch 17b). */
export interface ContractDetail {
  /** ISO date. */
  created: string;
  maxLength?: string;
  description: string;
  /** Every requirement, as the Krav box lists them; the table's Hovedkrav are the main ones. */
  requirements: string;
  /** Newest first. */
  history: string[];
}

export const CONTRACT_DETAILS: Record<string, ContractDetail> = {
  'CVT:VehicleType:1': {
    created: '2026-10-02',
    maxLength: '12,0 m',
    description: 'Standard bybuss for byruter',
    requirements:
      'Lavgulv · minst 40 sitteplasser · minst 1 rullestolplass · Euro VI eller bedre · maks 12,0 m',
    history: [
      '14.11.2026 – kari.nordmann endret minst sitteplasser fra 38 til 40',
      '20.10.2026 – kari.nordmann gjorde lavgulv til et krav',
    ],
  },
  'CVT:VehicleType:3': {
    created: '2026-09-18',
    maxLength: '13,0 m',
    description: 'Regionbuss for lengre ruter',
    requirements: 'Minst 45 sitteplasser · minst 20 ståplasser · Euro VI eller bedre',
    history: ['05.11.2026 – kari.nordmann endret minst ståplasser fra 15 til 20'],
  },
  'CVT:VehicleType:5': {
    created: '2026-09-18',
    maxLength: '13,0 m',
    description: 'Elektrisk regionbuss for lengre ruter',
    requirements:
      'Minst 45 sitteplasser · minst 20 ståplasser · nullutslipp · rekkevidde minst 300 km',
    history: ['28.10.2026 – kari.nordmann gjorde nullutslipp til et krav'],
  },
  'CVT:VehicleType:4': {
    created: '2026-11-02',
    description: 'Liten buss for bestillingstransport',
    requirements: 'Minst 8 sitteplasser · rullestolheis',
    history: ['02.11.2026 – ola.nordmann opprettet kontraktskjøretøyet'],
  },
};
