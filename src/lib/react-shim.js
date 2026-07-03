import * as React from 'react-original';

export * from 'react-original';

// Shim React 19 experimental/unreleased features expected by Mantine v9
// Accessed via string properties to prevent Webpack attempted import validation errors
export const Activity = React['Activity'] || (() => null);
export const useEffectEvent = React['useEffectEvent'] || React['experimental_useEffectEvent'] || ((fn) => fn);

export default React.default || React;
