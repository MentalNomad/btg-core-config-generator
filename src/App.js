import React, { Component } from 'react';
import TopBar from './components/TopBar';
import Editor from './components/Editor';
import Preview from './components/Preview';
import Presets from './components/Presets';
import { detectPlatform } from './system';
import data21 from './data21.json';
import data31 from './data31.json';

const schemas = {'21': data21, '31': data31};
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
    const stored = hash.startsWith('#config=') ? decodeURIComponent(escape(window.atob(hash.slice(8)))) : window.localStorage && (window.localStorage.getItem('btg-config-v2') || window.localStorage.getItem('last-config'));
    let saved = stored && JSON.parse(stored);
    const legacy = saved && !saved.version && !saved.settings;
    if (legacy) saved = {version: '21', settings: saved};
    if (saved && schemas[saved.version] && saved.settings) {
      const defaults = generateDefaults(schemas[saved.version]);
      const enabled = {};
      Object.keys(defaults).forEach(section => {
        if (section === '__internal') return;
        Object.keys(defaults[section]).forEach(key => {
          const value = saved.settings[section] && saved.settings[section][key];
          const valid = value !== undefined && typeof value === typeof defaults[section][key] && Array.isArray(value) === Array.isArray(defaults[section][key]);
          if (valid) defaults[section][key] = value;
          if (valid && (legacy || (saved.settings.__internal && saved.settings.__internal.enabled && saved.settings.__internal.enabled[section + '.' + key]))) enabled[section + '.' + key] = true;
        });
      });
      const platform = saved.settings.__internal && saved.settings.__internal.platform;
      if (['Windows', 'Mac OS', 'Linux'].indexOf(platform) !== -1) defaults.__internal.platform = platform;
      defaults.__internal.enabled = enabled;
      return {version: saved.version, settings: defaults};
    }
  } catch (e) { console.warn('Could not load saved configuration', e); }
  return {version: '21', settings: generateDefaults(data21)};
}

class App extends Component {
  constructor (props) { super(props); this.state = {...load(), preset: undefined}; }
  save = (version, settings) => {
    const json = JSON.stringify({version, settings});
    try {
      if (window.localStorage) window.localStorage.setItem('btg-config-v2', json);
      window.location.hash = 'config=' + window.btoa(unescape(encodeURIComponent(json)));
    } catch (e) { console.warn('Could not save configuration', e); }
  };
  handleChange = settings => { this.save(this.state.version, settings); this.setState({settings, preset: undefined}); };
  handlePreset = (preset, settings, values) => {
    const defaults = generateDefaults(schemas[this.state.version]);
    settings.__internal.platform = this.state.settings.__internal.platform;
    settings.__internal.enabled = {};
    Object.keys(values).forEach(s => Object.keys(values[s]).forEach(k => {
      if (defaults[s] && Object.prototype.hasOwnProperty.call(defaults[s], k)) settings.__internal.enabled[s + '.' + k] = true;
    }));
    this.save(this.state.version, settings); this.setState({settings, preset});
  };
  changeVersion = event => {
    const version = event.target.value;
    if (version === this.state.version) return;
    const settings = generateDefaults(schemas[version]);
    settings.__internal.platform = this.state.settings.__internal.platform;
    this.save(version, settings); this.setState({version, settings, preset: undefined});
  };
  render () {
    const {version, settings, preset} = this.state;
    const data = schemas[version];
    const defaults = generateDefaults(data);
    return <div className='mdl-layout mdl-js-layout mdl-layout--fixed-header'>
      <TopBar />
      <main className='mdl-layout__content'><div className='mdl-grid'>
        <div className='mdl-cell mdl-cell--12-col'>
          <label htmlFor='version'>BTG Core version: </label>
          <select id='version' value={version} onChange={this.changeVersion}><option value='21'>21</option><option value='31'>31 (integration preview)</option></select>
          <p>Switching versions resets the configuration. Only checked options are written; displayed starting values are suggestions and may differ from your build’s defaults. Version 31 reflects the current development integration and may change before release.</p>
          <p>Settings are saved in this browser and embedded in the share link. Treat links containing authentication details as sensitive.</p>
        </div>
        <div className='mdl-cell mdl-cell--8-col mdl-cell--12-col-tablet'><Editor settings={settings} data={data} onChange={this.handleChange} /></div>
        <div className='mdl-cell mdl-cell--4-col mdl-cell--12-col-tablet'><Presets preset={preset} defaults={defaults} onChange={this.handlePreset} /><Preview settings={settings} defaults={defaults} data={data} version={version} /></div>
      </div></main>
    </div>;
  }
}
export default App;
