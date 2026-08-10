export type StockName = 'paper' | 'steel' | 'graphite' | 'vellum';

export type Stock = {
  bg: string; surface: string; text: string; accent: string; kicker: string;
  divider: string; env: string; envFlap: string; envFront: string; hatch: string;
  name: string; note: string;
};

export const STOCKS: Record<StockName, Stock> = {
  paper: {
    bg: '#f2f2f3', surface: '#e9e9ea', text: '#1d1f20', accent: '#5980a6', kicker: '#416180',
    divider: 'rgba(29,31,32,.16)', env: '#e4e6e8', envFlap: '#dcdfe2', envFront: '#e9ebed',
    hatch: '#416180', name: 'Paper', note: 'The default sheet. Steel on light stock.'
  },
  steel: {
    bg: '#1d2d3d', surface: '#26384a', text: '#f2f2f3', accent: '#b5d9fd', kicker: '#b5d9fd',
    divider: 'rgba(242,242,243,.22)', env: '#26384a', envFlap: '#2c455d', envFront: '#223447',
    hatch: '#94bce3', name: 'Steel', note: 'The accent carries the whole field, type reversed.'
  },
  graphite: {
    bg: '#2b2b2d', surface: '#424244', text: '#f5f5f8', accent: '#94bce3', kicker: '#94bce3',
    divider: 'rgba(245,245,248,.2)', env: '#3a3a3c', envFlap: '#424244', envFront: '#343436',
    hatch: '#749dc4', name: 'Graphite', note: 'Neutral dark. The accent reads as a pencil line.'
  },
  vellum: {
    bg: '#e9e9ea', surface: '#dedee0', text: '#1d1f20', accent: '#416180', kicker: '#2c455d',
    divider: 'rgba(29,31,32,.2)', env: '#d9dadc', envFlap: '#d1d2d5', envFront: '#dfe0e2',
    hatch: '#2c455d', name: 'Vellum', note: 'A denser stock. Deeper steel, tighter contrast.'
  }
};

export const STOCK_ORDER: StockName[] = ['paper', 'steel', 'graphite', 'vellum'];

export function isStock(v: unknown): v is StockName {
  return typeof v === 'string' && (STOCK_ORDER as string[]).indexOf(v) !== -1;
}
