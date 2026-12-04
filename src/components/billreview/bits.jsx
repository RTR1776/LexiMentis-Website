import React from 'react';

export { fmt, SourceBadge, Notice } from '../demo/kit';

export const fmtHours = (h) => (Number.isInteger(h * 10) ? h.toFixed(1) : String(h));

const CONF = {
  certain: 'Exact',
  high: 'High confidence',
  medium: 'Medium confidence',
  low: 'Low confidence',
};

export const Confidence = ({ value }) =>
  CONF[value] ? (
    <span className={`text-xs ${value === 'medium' || value === 'low' ? 'font-semibold text-caution' : 'text-muted'}`}>{CONF[value]}</span>
  ) : null;

export const Cite = ({ refText }) =>
  refText ? <span className="font-mono text-xs text-pen">{refText === 'Security' ? 'Security' : `§${refText}`}</span> : null;
