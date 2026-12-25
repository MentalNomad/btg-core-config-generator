/* global describe, it, expect, beforeEach, afterEach, vi */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import App, { generateDefaults } from './App';
import { toConf } from './components/Preview';
import data21 from './data21.json';
import data31 from './data31.json';

describe('BTG versioned configurations', () => {
  it('exports explicit values, preserves paths, and rejects options absent from the version', () => {
    const settings = generateDefaults(data21);
    settings.__internal.platform = 'Windows';
    settings.__internal.enabled = { 'core.minfinalizationdepth': true, 'core.datadir': true, 'network.v2transport': true };
    settings.core.minfinalizationdepth = 9;
    settings.core.datadir = 'C:\\BTG Data\\node';
    settings.network.v2transport = 1;
    const conf = toConf(settings, generateDefaults(data21), data21, '21');
    expect(conf).toContain('minfinalizationdepth=9');
    expect(conf).toContain('datadir=C:\\BTG Data\\node');
    expect(conf).toContain('%APPDATA%\\BitcoinGold\\bitcoingold.conf');
    expect(conf).not.toContain('v2transport=');
    expect(conf).toContain('bitcoingold.conf');
    expect(conf).toContain('Jameson Lopp');
  });

  it('includes finalization controls in both versions and limits version-specific options', () => {
    expect(data21.core.minfinalizationage.default).toBe(4800);
    expect(data31.core.minfinalizationdepth.default).toBe(9);
    expect(data21.core.btgheight).toBeDefined();
    expect(data31.core.btgheight).toBeUndefined();
    expect(data21.network.v2transport).toBeUndefined();
    expect(data31.network.v2transport).toBeDefined();
    expect(data31.chain.testnet4).toBeUndefined();
  });

  let div, root;

  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    window.localStorage.clear();
    div = document.createElement('div');
    document.body.appendChild(div);
    root = createRoot(div);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
  });

  afterEach(() => {
    act(() => root.unmount());
    div.remove();
    vi.restoreAllMocks();
  });

  const preview = () => div.querySelector('textarea').value;
  const click = selector => act(() => div.querySelector(selector).click());
  const change = (selector, value) => {
    const field = div.querySelector(selector);
    act(() => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set.call(field, value);
      field.dispatchEvent(new window.Event(field.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    });
  };

  it('loads legacy testnet links, drops unsupported fields and scopes RPC', () => {
    window.location.hash = 'config=' + window.btoa(JSON.stringify({
      debug: { testnet: 1 }, core: { minfinalizationdepth: 5 }, network: { v2transport: 1 }, rpc: { rpcport: '12345' }
    }));
    act(() => root.render(<App />));
    expect(div.querySelector('#version').value).toBe('21');
    expect(preview()).toContain('minfinalizationdepth=5');
    expect(preview()).not.toContain('v2transport=');
    expect(preview()).toMatch(/chain=test\n[\s\S]*\[test\]\n[\s\S]*rpcport=12345/);
  });

  it('preserves Latin-1 paths and network overrides in legacy btoa links', () => {
    const datadir = '/home/André/btg';
    window.location.hash = 'config=' + window.btoa(JSON.stringify({
      core: { datadir }, debug: { testnet: 1 }, rpc: { rpcport: '19123' }
    }));
    act(() => root.render(<App />));
    expect(div.querySelector('#version').value).toBe('21');
    expect(div.querySelector('[aria-label="datadir"]').value).toBe(datadir);
    expect(preview()).toContain('datadir=' + datadir);
    expect(preview()).toMatch(/chain=test\n[\s\S]*\[test\]\n[\s\S]*rpcport=19123/);
  });

  it('leaves legacy Latin-1 bytes intact even when they also form valid UTF-8', () => {
    const datadir = '/home/\u00c3\u00a9/btg';
    window.location.hash = 'config=' + window.btoa(JSON.stringify({ core: { datadir } }));
    act(() => root.render(<App />));
    expect(preview()).toContain('datadir=' + datadir);
  });

  it('round-trips Unicode paths through versioned share links without local storage', () => {
    const datadir = '/home/André/東京/🌐';
    act(() => root.render(<App />));
    change('#version', '31');
    change('[aria-label="datadir"]', datadir);
    const link = div.querySelector('.preview-card a').hash;
    expect(link).toMatch(/^#config=/);
    window.localStorage.clear();
    window.location.hash = link;
    act(() => root.render(<App key='reload' />));
    expect(div.querySelector('#version').value).toBe('31');
    expect(preview()).toContain('datadir=' + datadir);
  });

  it('keeps legacy regtest overrides off mainnet when the chain is changed', () => {
    window.location.hash = 'config=' + window.btoa(JSON.stringify({
      debug: { chain: 'regtest', vbparams: 'taproot:1:2' }, relay: { acceptnonstdtxn: 1 }
    }));
    act(() => root.render(<App />));
    expect(preview()).toContain('chain=regtest');
    expect(preview()).toContain('vbparams=taproot:1:2');
    expect(preview()).toContain('acceptnonstdtxn=1');
    change('[aria-label="btgheight"]', '1800');
    expect(preview()).toContain('btgheight=1800');
    click('li[data-val="main"]');
    expect(preview()).toContain('chain=main');
    expect(preview()).not.toMatch(/^(vbparams|btgheight|acceptnonstdtxn)=/m);
    act(() => root.render(<App key='reload' />));
    expect(preview()).not.toMatch(/^(vbparams|btgheight|acceptnonstdtxn)=/m);
  });

  it('clears selections on a version change and retains the selected version on reload', () => {
    act(() => root.render(<App />));
    change('[aria-label="minfinalizationdepth"]', '5');
    expect(preview()).toContain('minfinalizationdepth=5');
    change('#version', '31');
    expect(preview()).not.toContain('minfinalizationdepth=');
    expect(preview()).toContain('BTG Core 31');
    click('[aria-label="v2transport"]');
    act(() => root.render(<App key='reload' />));
    expect(preview()).toContain('v2transport=0');
    expect(div.querySelector('#version').value).toBe('31');
  });

  for (const version of ['21', '31']) {
    it('keeps the compact filter index enabled for BTG ' + version, () => {
      act(() => root.render(<App />));
      change('#version', version);
      click('[aria-label="peerblockfilters"]');
      expect(preview()).toContain('blockfilterindex=1');
      expect(preview()).toContain('peerblockfilters=1');
      const checkbox = div.querySelector('#btg_blockfilterindex').closest('li').querySelector('input[type=checkbox]');
      act(() => checkbox.click());
      expect(preview()).toContain('blockfilterindex=1');
      act(() => root.render(<App key='reload' />));
      expect(preview()).toContain('blockfilterindex=1');
    });

    it('switches networks, formats small fees and downloads the preview for BTG ' + version, async () => {
      act(() => root.render(<App />));
      change('#version', version);
      expect(div.querySelector('[aria-label="port"]').value).toBe('8338');
      expect(div.querySelector('[aria-label="rpcport"]').value).toBe('8332');
      click('li[data-val="test"]');
      expect(div.querySelector('[aria-label="port"]').value).toBe('18338');
      expect(div.querySelector('[aria-label="rpcport"]').value).toBe(version === '21' ? '18332' : '18337');
      click('li[data-val="signet"]');
      expect(div.querySelector('[aria-label="port"]').value).toBe('38338');
      expect(div.querySelector('[aria-label="rpcport"]').value).toBe(version === '21' ? '38332' : '38337');
      const chain = div.querySelector('#btg_chain');
      act(() => chain.closest('li').querySelector('input[type=checkbox]').click());
      expect(chain.dataset.val).toBe('main');
      expect(div.querySelector('[aria-label="rpcport"]').value).toBe('8332');
      click('.presets [data-val="Regtest"]');
      expect(div.querySelector('[aria-label="port"]').value).toBe(version === '21' ? '18444' : '18448');
      expect(div.querySelector('[aria-label="rpcport"]').value).toBe(version === '21' ? '18443' : '18447');
      change('[aria-label="rpcport"]', '19123');
      change('[aria-label="blockmintxfee"]', '0.00000001');
      expect(preview()).toMatch(/blockmintxfee=0\.00000001\n[\s\S]*\[regtest\]\n[\s\S]*rpcport=19123/);
      expect(!!div.querySelector('[aria-label="btgheight"]')).toBe(version === '21');
      let blob, filename;
      window.URL.createObjectURL = value => { blob = value; return 'blob:example'; };
      window.URL.revokeObjectURL = () => {};
      vi.spyOn(window.HTMLAnchorElement.prototype, 'click').mockImplementation(function () { filename = this.download; });
      click('button[aria-label="Download bitcoingold.conf"]');
      expect(filename).toBe('bitcoingold.conf');
      const reader = new window.FileReader();
      const loaded = new Promise(resolve => { reader.onload = () => resolve(reader.result); });
      reader.readAsText(blob);
      expect(await loaded).toBe(preview());
    });

    it('round-trips every preset in BTG ' + version + ' without foreign options', () => {
      act(() => root.render(<App />));
      change('#version', version);
      const names = [...div.querySelectorAll('.presets li[data-val]')].map(item => item.dataset.val);
      expect(names).toHaveLength(11);
      for (const name of names) {
        click('.presets li[data-val="' + name + '"]');
        const conf = preview();
        expect(conf.includes('maxorphantx=')).toBe(version === '21' && ['Mining', 'Raspberry Pi'].includes(name));
        expect(conf.includes('privatebroadcast=1')).toBe(version === '31' && name === 'Privacy');
        expect(conf.includes('connect=0')).toBe(name === 'Non-syncing');
        act(() => root.render(<App key={name} />));
        expect(preview()).toBe(conf);
      }
    });
  }
});
