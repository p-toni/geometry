import { expect,it } from 'vitest';
import { records,passages } from './records';
import { readings } from './readings';
import { encounters } from './catalogue';

it('connects each reading to a passage and another record',()=>{
  expect(Object.keys(records)).toHaveLength(22);
  for(const [id,data] of Object.entries(records)){
    expect(passages[id]).toBeTruthy();
    expect(records[data[8]]).toBeDefined();
  }
});
it('resolves the map’s research and encounter links',()=>{
  expect(readings).toHaveLength(6);
  for(const reading of readings) for(const [,,,href] of reading.stops){
    const path=href.split('?')[0];
    if(path.startsWith('/research/')) expect(records[path.slice(10)]).toBeDefined();
    if(path.startsWith('/encounters/')) expect(encounters.some(row=>row[0]===path)).toBe(true);
    expect(href).not.toMatch(/^\/(#research|now\?)/);
  }
});
