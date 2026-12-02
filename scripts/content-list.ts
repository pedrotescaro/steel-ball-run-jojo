import { contentStrings } from './content-strings.ts';
import { textId } from '../src/i18n/hash.ts';
const list = contentStrings();
const ids = new Set(list.map(textId));
if (ids.size !== list.length) throw new Error('hash collision');
for (const s of list) console.log(textId(s) + '\t' + s);
