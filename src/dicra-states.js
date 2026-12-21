// State pages: a collection address followed by a state token, for example
// .../collections/ndvi/westbengal, lists the items of that state by year.
import { URI } from 'stac-js/src/utils.js';
import { stacRequest } from './store/utils';

const RESERVED = ['items', 'queryables', 'aggregate', 'aggregations'];
const LEAN = '-geometry,-bbox,-assets,-links';

export function parseStatePath(path) {
  const clean = String(path || '').replace(/^\//, '');
  // Only this catalog has state pages. Other catalogs keep files such as
  // collections/x/collection.json under the same shape of address.
  if (clean.startsWith('external/')) {
    return null;
  }
  const match = /^(.*\/)?(collections\/[^/]+)\/([a-z0-9_-]+)\/?$/.exec(clean);
  if (!match || RESERVED.includes(match[3])) {
    return null;
  }
  return { collectionPath: `${match[1] || ''}${match[2]}`, state: match[3] };
}

export function titleCase(name) {
  return String(name || '').toLowerCase().replace(/(^|[\s(&-])([a-z])/g, (_, lead, letter) => lead + letter.toUpperCase());
}

// One light request per page: only the ids and dates are fetched, never the assets.
async function fetchItems(store, collection, params) {
  const link = collection.getApiItemsLink();
  if (!link) {
    return { features: [] };
  }
  const href = URI(link.getAbsoluteUrl()).setQuery(params).toString();
  const response = await stacRequest(store, { href });
  return response.data || { features: [] };
}

// The states that have recent items in a collection, sorted by name.
export async function fetchStates(store, collection) {
  const data = await fetchItems(store, collection, {
    limit: 150,
    sortby: '-properties.datetime',
    fields: `id,properties.datetime,properties.dicra:state,properties.dicra:state_name,${LEAN}`
  });
  const states = new Map();
  for (const feature of data.features || []) {
    const id = feature.properties?.['dicra:state'];
    if (id && !states.has(id)) {
      states.set(id, titleCase(feature.properties['dicra:state_name'] || id));
    }
  }
  return [...states].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
}

// All items of one state, newest first.
export async function fetchStateItems(store, collection, state) {
  const data = await fetchItems(store, collection, {
    limit: 500,
    sortby: '-properties.datetime',
    query: JSON.stringify({ 'dicra:state': { eq: state } }),
    fields: `id,properties.datetime,properties.dicra:state_name,${LEAN}`
  });
  const features = data.features || [];
  return { features, total: typeof data.numberMatched === 'number' ? data.numberMatched : features.length };
}
