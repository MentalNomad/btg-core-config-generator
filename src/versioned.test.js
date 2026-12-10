/* global describe, it, expect */
import React from 'react';
import ReactDOM from 'react-dom';
import { Simulate } from 'react-dom/test-utils';
import App, { generateDefaults } from './App';
import { toConf } from './components/Preview';
import data21 from './data21.json';
import data31 from './data31.json';

describe('BTG versioned configurations', () => {
  it('exports explicit values, preserves paths, and rejects options absent from the version', () => {
    const settings = generateDefaults(data21);
    settings.__internal.platform = 'Windows';
    settings.__internal.enabled = {'core.minfinalizationdepth': true, 'core.datadir': true, 'network.v2transport': true};
    settings.core.minfinalizationdepth = 9;
    settings.core.datadir = 'C:\\BTG Data\\node';
    settings.network.v2transport = 1;
    const conf = toConf(settings, generateDefaults(data21), data21, '21');
    expect(conf).toContain('minfinalizationdepth=9');
    expect(conf).toContain('datadir=C:\\BTG Data\\node');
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

  it('loads legacy shared settings as BTG 21 and filters unsupported options', () => {
    window.location.hash = 'config=' + window.btoa(JSON.stringify({core: {minfinalizationdepth: 5}, network: {v2transport: 1}}));
    const div = document.createElement('div');
    const app = ReactDOM.render(<App />, div);
    expect(app.state.version).toBe('21');
    expect(div.querySelector('textarea').value).toContain('minfinalizationdepth=5');
    expect(div.querySelector('textarea').value).not.toContain('v2transport=');
    ReactDOM.unmountComponentAtNode(div);
  });

  it('switches versions and clears previously selected settings', () => {
    window.location.hash = '';
    if (window.localStorage) window.localStorage.removeItem('btg-config-v2');
    const div = document.createElement('div');
    const app = ReactDOM.render(<App />, div);
    app.state.settings.core.minfinalizationdepth = 5;
    app.state.settings.__internal.enabled['core.minfinalizationdepth'] = true;
    app.handleChange(app.state.settings);
    const select = div.querySelector('#version');
    select.value = '31';
    Simulate.change(select);
    expect(app.state.version).toBe('31');
    expect(app.state.settings.__internal.enabled['core.minfinalizationdepth']).toBeUndefined();
    expect(div.querySelector('textarea').value).toContain('BTG Core 31');
    ReactDOM.unmountComponentAtNode(div);
  });
});
