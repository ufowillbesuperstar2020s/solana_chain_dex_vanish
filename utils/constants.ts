/**
 * Application Constants
 */

// Default Routes
export const DEFAULT_ROUTES = {
  /** Default token address for redirects */
  DEFAULT_TOKEN: '6ydBLn9Y21a6rp4ktuvyri8TeFX1dr4XyruqD7gspump',
  /** Default token route path */
  DEFAULT_TOKEN_PATH: '/token/6ydBLn9Y21a6rp4ktuvyri8TeFX1dr4XyruqD7gspump'
} as const;

// Export individual constants for convenience
export const DEFAULT_TOKEN_ADDRESS = DEFAULT_ROUTES.DEFAULT_TOKEN;
export const DEFAULT_TOKEN_ROUTE = DEFAULT_ROUTES.DEFAULT_TOKEN_PATH;
