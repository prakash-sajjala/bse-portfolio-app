export type BseEntry = {
  symbol: string;
  name: string;
  bseCode: string;
};

export function routeToYahooSymbol(routeSegment: string): string {
  const decoded = decodeURIComponent(routeSegment);
  if (decoded.endsWith(".BO")) return decoded.toUpperCase();
  return `${decoded.toUpperCase()}.BO`;
}

export function yahooToRouteSymbol(yahooSymbol: string): string {
  return encodeURIComponent(yahooSymbol.toUpperCase());
}
