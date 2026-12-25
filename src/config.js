// BTG 0.21.3 and 31.3: chainparamsbase.cpp and (kernel/)chainparams.cpp.
const ports = {
  21: { main: [8338, 8332], test: [18338, 18332], signet: [38338, 38332], regtest: [18444, 18443] },
  31: { main: [8338, 8332], test: [18338, 18337], signet: [38338, 38337], regtest: [18448, 18447] }
};

export function targetChain (settings) {
  return settings.__internal.enabled['chain.chain'] ? settings.chain.chain : 'main';
}

// Apply dependencies before saving, so links, the editor and downloads agree.
export function normalize (version, settings) {
  const { enabled, platform } = settings.__internal;
  const chain = targetChain(settings);
  settings.chain.chain = chain;
  const [port, rpcport] = ports[version][chain];
  if (!enabled['network.port']) settings.network.port = port;
  if (!enabled['rpc.rpcport']) settings.rpc.rpcport = rpcport;
  if (platform === 'Windows') {
    for (const key of ['core.daemon', 'core.daemonwait', 'core.sysperms']) delete enabled[key];
  }
  if (chain !== 'regtest') {
    for (const key of ['core.btgheight', 'chain.vbparams', 'chain.segwitheight', 'debug.testactivationheight', 'debug.fastprune', 'mining.blockversion']) delete enabled[key];
    if (settings.debug.test === 'bip94') {
      delete enabled['debug.test'];
      settings.debug.test = '';
    }
  }
  if (chain === 'main') delete enabled['relay.acceptnonstdtxn'];
  if (chain !== 'signet') {
    delete enabled['chain.signetchallenge'];
    delete enabled['chain.signetseednode'];
  }
  if (enabled['network.peerblockfilters'] && settings.network.peerblockfilters === 1) {
    enabled['core.blockfilterindex'] = true;
    if (settings.core.blockfilterindex === '0') settings.core.blockfilterindex = '1';
  }
  return settings;
}

export function choice (label) {
  const match = label.match(/^(.+)\s+\[(.+)\]$/);
  return match ? { name: match[1], value: match[2] } : { name: label, value: label };
}

export function validValue (item, value) {
  if (typeof value !== typeof item.default || Array.isArray(value) !== Array.isArray(item.default)) return false;
  if (item.values) {
    const allowed = item.values.map(label => choice(label).value);
    return [value].flat().every(v => allowed.includes(v));
  }
  return typeof value === 'string' ? !/[\r\n]/.test(value) && !/^\$(BASE|LOCAL)\b/.test(value) : Number.isFinite(value);
}
