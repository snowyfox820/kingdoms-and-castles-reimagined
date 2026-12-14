import test from 'node:test';
import assert from 'node:assert/strict';
import {runTests} from './regression.js';
for (const result of runTests()) test(result.name,()=>assert.equal(result.pass,true,result.error));
