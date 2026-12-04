/**
 * @avant-garde/conversion-design-mcp: conversion-oriented storefront design
 * decisions over MCP (spec 35). The server core is transport-free; wrap it with
 * `serveStdio` (local) or `createHttpHandler` (any fetch runtime).
 */
export * from "./server.js";
export * from "./transports.js";
export * from "./audit.js";
export * from "./data.js";
export { capturePage } from "./capture.js";

// Pre-0.2.0 names (the package was @avant-garde/design-conversion-mcp). Kept so existing mounts keep building.
export { createConversionDesignServer as createDesignConversionServer } from "./server.js";
export type { ConversionDesignServer as DesignConversionServer, ConversionDesignDeps as DesignConversionDeps } from "./server.js";
