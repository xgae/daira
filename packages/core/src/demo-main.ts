/**
 * Executable entry point for `npm run demo`. On a MISMATCH, `main()` throws
 * `DairaError('E_DEMO_MISMATCH')`, so Node exits with a non-zero status.
 */
import { main } from './demo.js';

main();
