/// <reference types="vite/client" />

// Ensure JSX intrinsic elements are available for TSX files
import * as React from 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      // allow any intrinsic element to avoid complaints for custom components
      [elemName: string]: any;
    }
  }
}

export {};
