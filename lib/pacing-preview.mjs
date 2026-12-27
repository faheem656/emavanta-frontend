// Illustrative spacing only; deliberately independent of scheduling/engine code.
// No network requests, contacts, provider connection or campaign state.
export const PREVIEW_INTERVALS=Object.freeze([10,30,60,120,300,900]);
export const previewOffsets=seconds=>{
 const n=Number(seconds);
 if(!PREVIEW_INTERVALS.includes(n))throw new RangeError('Choose a supported preview interval.');
 return [0,n,n*2];
};
export const formatOffset=seconds=>seconds===0?'Start':seconds<60?`+${seconds}s`:`+${seconds/60} min`;
