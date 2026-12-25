import React, { Component } from 'react';
import TopBar from './components/TopBar';
import Editor from './components/Editor';
import Preview from './components/Preview';
import Presets from './components/Presets';
import { detectPlatform } from './system';
import data21 from './data21.json';
import data31 from './data31.json';
import { normalize, targetChain, validValue } from './config';

const schemas = { 21: data21, 31: data31 };
export function generateDefaults (data) {
  const defaults = {};
  Object.keys(data).forEach(section => {
    defaults[section] = {};
    Object.keys(data[section]).forEach(key => {
      const item = data[section][key];
      if (item && typeof item === 'object' && item.default !== undefined) defaults[section][key] = item.default;
    });
  });
  defaults.__internal.platform = detectPlatform();
  defaults.__internal.enabled = {};
  return defaults;
}

function load () {
  try {
    const hash = window.location.hash;
    const fromLink = hash.startsWith('#config=');
    const stored = fromLink
      ? window.atob(hash.slice(8))
      : window.localStorage && (window.localStorage.getItem('btg-config-v2') || window.localStorage.getItem('last-config'));
    // The wrapper keys are ASCII. Legacy btoa links store Latin-1 directly,
    // even when a pair of bytes happens to form a valid UTF-8 character.
    let saved = stored && JSON.parse(stored);
    const legacy = saved && !saved.version && !saved.settings;
    if (legacy) saved = { version: '21', settings: saved };
    else if (fromLink && saved) saved = JSON.parse(decodeURIComponent(escape(stored)));
    if (saved && Object.hasOwn(schemas, saved.version) && saved.settings) {
      const defaults = generateDefaults(schemas[saved.version]);
      const enabled = {};
      const included = (section, key) => legacy || saved.settings.__internal?.enabled?.[section + '.' + key];
      Object.keys(defaults).forEach(section => {
        if (section === '__internal') return;
        Object.keys(defaults[section]).forEach(key => {
          // Earlier generators put the chain and version bits under Debug.
          let source = section;
          if (section === 'chain' && ['chain', 'vbparams'].includes(key) &&
              (saved.settings.chain?.[key] === undefined || !included(section, key))) source = 'debug';
          let value = saved.settings[source]?.[key];
          if (['port', 'rpcport', 'dropmessagestest'].includes(key) && typeof value === 'string' && /^\d+$/.test(value)) value = Number(value);
          if (key === 'connect' && value === 0) value = '0';
          const valid = validValue(schemas[saved.version][section][key], value);
          if (valid && included(source, key)) {
            defaults[section][key] = value;
            enabled[section + '.' + key] = true;
          }
        });
      });
      const platform = saved.settings.__internal && saved.settings.__internal.platform;
      if (['Windows', 'Mac OS', 'Linux'].indexOf(platform) !== -1) defaults.__internal.platform = platform;
      defaults.__internal.enabled = enabled;
      // Older links offered separate flags, including duplicates under Debug.
      for (const key of ['regtest', 'signet', 'testnet']) {
        if (enabled['chain.chain']) break;
        if (['chain', 'debug'].some(s => saved.settings[s]?.[key] === 1 && included(s, key))) {
          defaults.chain.chain = key === 'testnet' ? 'test' : key;
          enabled['chain.chain'] = true;
        }
      }
      return { version: saved.version, settings: normalize(saved.version, defaults) };
    }
  } catch (e) { console.warn('Could not load saved configuration', e); }
  return { version: '21', settings: generateDefaults(data21) };
}

class App extends Component {
  constructor (props) { super(props); this.state = { ...load(), preset: undefined }; }

  // Material Design Lite only scans on window load. React may mount later,
  // and switching BTG versions or networks adds new controls.
  componentDidMount () {
    window.componentHandler?.upgradeDom();
  }

  componentDidUpdate (prevProps, prevState) {
    if (!window.componentHandler) return;
    const { settings, version } = this.state;
    if (version !== prevState.version || targetChain(settings) !== targetChain(prevState.settings) ||
        settings.__internal.platform !== prevState.settings.__internal.platform) {
      window.componentHandler.upgradeDom();
    }
    for (const label of document.querySelectorAll('.mdl-js-switch')) {
      label.MaterialSwitch?.checkToggleState();
    }
  }

  save = (version, settings) => {
    normalize(version, settings);
    const { enabled } = settings.__internal;
    const selected = { __internal: { platform: settings.__internal.platform, enabled: {} } };
    for (const [field, included] of Object.entries(enabled)) {
      if (!included) continue;
      const [section, key] = field.split('.');
      if (!selected[section]) selected[section] = {};
      selected[section][key] = settings[section][key];
      selected.__internal.enabled[field] = true;
    }
    const json = JSON.stringify({ version, settings: selected });
    try {
      if (window.localStorage) window.localStorage.setItem('btg-config-v2', json);
      window.history.replaceState(null, '', '#config=' + window.btoa(unescape(encodeURIComponent(json))));
    } catch (e) { console.warn('Could not save configuration', e); }
  };

  handleChange = settings => { this.save(this.state.version, settings); this.setState({ settings, preset: undefined }); };
  handlePreset = (preset, settings, values) => {
    settings.__internal.platform = this.state.settings.__internal.platform;
    settings.__internal.enabled = {};
    Object.keys(values).forEach(s => Object.keys(values[s]).forEach(k => {
      if (settings[s] && Object.hasOwn(settings[s], k)) settings.__internal.enabled[s + '.' + k] = true;
    }));
    this.save(this.state.version, settings); this.setState({ settings, preset });
  };

  handleVersionChange = event => {
    const version = event.target.value;
    if (version === this.state.version) return;
    const settings = generateDefaults(schemas[version]);
    settings.__internal.platform = this.state.settings.__internal.platform;
    this.save(version, settings); this.setState({ version, settings, preset: undefined });
  };

  render () {
    const { version, settings, preset } = this.state;
    const data = schemas[version];
    const defaults = generateDefaults(data);
    return (
      <div className='mdl-layout mdl-js-layout mdl-layout--fixed-header'>
        <TopBar />
        <main className='mdl-layout__content'>
          <div className='mdl-grid'>
            <div className='mdl-cell mdl-cell--12-col'>
              <label htmlFor='version'>BTG Core version </label>
              <select id='version' value={version} onChange={this.handleVersionChange}><option value='21'>21 (0.21.3 candidate)</option><option value='31'>31 (31.3 preview)</option></select>
              <p>Switching versions clears your selections. Choose a network under Chain Selection. Unchecked settings use your node’s own defaults.</p>
              <p>Based on <a href='https://github.com/jlopp/bitcoin-core-config-generator'>Jameson Lopp’s Bitcoin Core Config Generator</a> and its contributors.</p>
              <p>Settings are saved in this browser and embedded in the share link. Treat links containing authentication details as sensitive.</p>
            </div>
            <div className='mdl-cell mdl-cell--8-col mdl-cell--12-col-tablet'><Editor settings={settings} data={data} onChange={this.handleChange} /></div>
            <div className='mdl-cell mdl-cell--4-col mdl-cell--12-col-tablet'><Presets preset={preset} defaults={defaults} onChange={this.handlePreset} /><Preview settings={settings} defaults={defaults} data={data} version={version} /></div>
          </div>
        </main>
      </div>
    );
  }
}
export default App;
