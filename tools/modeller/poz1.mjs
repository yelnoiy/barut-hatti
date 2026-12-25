// yalnız el pozlarını models.js içine yazar
import fs from 'fs';import {POZ} from './poz.mjs';const f=process.argv[2]+'/js/models.js',t=fs.readFileSync(f,'utf8'),i=t.indexOf('export default ')+15,J=JSON.parse(t.slice(i));J.poz=POZ;fs.writeFileSync(f,t.slice(0,i)+JSON.stringify(J)+'\n');
