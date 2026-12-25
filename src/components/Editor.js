import React, { Component } from 'react';
import PropTypes from 'prop-types';

import Section from './Section';
import Item from './Item';
import Select from './controls/Select';

import { choice, targetChain } from '../config';

class Editor extends Component {
  static propTypes = {
    data: PropTypes.object.isRequired,
    settings: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired
  };

  update = (section, name, value, included = true) => {
    const settings = structuredClone(this.props.settings);
    const enabled = settings.__internal.enabled;
    if (section !== '__internal') enabled[section + '.' + name] = included;
    settings[section][name] = value;
    this.props.onChange(settings);
  };

  change = (section, name) => value => this.update(section, name, value);

  render () {
    const { settings, data } = this.props;
    const unix = settings.__internal.platform !== 'Windows';
    const chain = targetChain(settings);

    return (
      <div>
        {this.select('__internal', 'platform')}

        <Section title={data.core.section} description={data.core.description}>
          {this.text('core', 'alertnotify')}
          {this.select('core', 'blockfilterindex')}
          {this.text('core', 'blocknotify')}
          {this.text('core', 'blocksdir')}
          {this.flag('core', 'blocksonly')}
          {this.flag('core', 'blocksxor')}
          {this.text('core', 'assumevalid')}
          {this.flag('core', 'coinstatsindex')}
          {unix && this.flag('core', 'daemon')}
          {unix && this.flag('core', 'daemonwait')}
          {this.text('core', 'datadir')}
          {this.number('core', 'dbbatchsize')}
          {this.number('core', 'dbcache')}
          {this.text('core', 'includeconf')}
          {this.flag('core', 'allowignoredconf')}
          {this.text('core', 'loadblock')}
          {this.number('core', 'maxmempool')}
          {this.number('core', 'mempoolexpiry')}
          {this.flag('core', 'persistmempool')}
          {this.flag('core', 'persistmempoolv1')}
          {this.text('core', 'minimumchainwork')}
          {this.number('core', 'blockreconstructionextratxn')}
          {this.number('core', 'par')}
          {this.text('core', 'pid')}
          {this.number('core', 'prune')}
          {this.flag('core', 'reindex-chainstate')}
          {this.flag('core', 'reindex')}
          {this.text('core', 'settings')}
          {this.text('core', 'shutdownnotify')}
          {this.text('core', 'startupnotify')}
          {this.flag('core', 'txindex')}
          {this.flag('core', 'txospenderindex')}
          {this.flag('core', 'feefilter')}
          {this.number('core', 'maxorphantx')}
          {unix && this.flag('core', 'sysperms')}
          {chain === 'regtest' && this.number('core', 'btgheight')}
          {this.number('core', 'minfinalizationage')}
          {this.number('core', 'minfinalizationdepth')}
        </Section>
        <Section title={data.debug.section} description={data.debug.description}>
          {this.text('debug', 'uacomment')}
          {this.flag('debug', 'acceptstalefeeestimates')}
          {this.flag('debug', 'capturemessages')}
          {this.number('debug', 'checkblocks')}
          {data.debug.checkblockindex.max === 1 ? this.flag('debug', 'checkblockindex') : this.number('debug', 'checkblockindex')}
          {this.number('debug', 'checklevel')}
          {this.number('debug', 'checkaddrman')}
          {this.number('debug', 'checkmempool')}
          {this.decimal('debug', 'dbcrashratio')}
          {chain === 'regtest' && this.flag('debug', 'fastprune')}
          {this.flag('debug', 'stopafterblockimport')}
          {this.number('debug', 'stopatheight')}
          {chain === 'regtest' && this.text('debug', 'testactivationheight')}
          {this.number('debug', 'limitclustercount')}
          {this.number('debug', 'limitclustersize')}
          {this.number('debug', 'limitancestorcount')}
          {this.number('debug', 'limitdescendantcount')}
          {this.select('debug', 'test')}
          {this.select('debug', 'debug')}
          {this.select('debug', 'debugexclude')}
          {this.text('debug', 'debuglogfile')}
          {this.flag('debug', 'logips')}
          {this.text('debug', 'loglevel')}
          {this.flag('debug', 'loglevelalways')}
          {this.flag('debug', 'logratelimit')}
          {this.flag('debug', 'logsourcelocations')}
          {this.flag('debug', 'logthreadnames')}
          {this.flag('debug', 'logtimestamps')}
          {this.flag('debug', 'logtimemicros')}
          {this.number('debug', 'mocktime')}
          {this.number('debug', 'maxsigcachesize')}
          {this.number('debug', 'maxtipage')}
          {this.decimal('debug', 'maxtxfee')}
          {this.flag('debug', 'printtoconsole')}
          {this.flag('debug', 'printpriority')}
          {this.flag('debug', 'shrinkdebugfile')}
          {this.flag('debug', 'addrmantest')}
          {this.flag('debug', 'checkpoints')}
          {this.number('debug', 'dropmessagestest')}
          {this.number('debug', 'limitancestorsize')}
          {this.number('debug', 'limitdescendantsize')}
        </Section>
        <Section title={data.chain.section} description={data.chain.description}>
          {this.select('chain', 'chain')}
          {chain === 'signet' && this.text('chain', 'signetchallenge')}
          {chain === 'signet' && this.text('chain', 'signetseednode')}
          {chain === 'regtest' && this.text('chain', 'vbparams')}
          {chain === 'regtest' && this.number('chain', 'segwitheight')}
        </Section>
        <Section title={data.mining.section} description={data.mining.description}>
          {this.number('mining', 'blockmaxweight')}
          {this.decimal('mining', 'blockmintxfee')}
          {this.number('mining', 'blockreservedweight')}
          {chain === 'regtest' && this.text('mining', 'blockversion')}
        </Section>
        <Section title={data.network.section} description={data.network.description}>
          {this.text('network', 'addnode')}
          {this.text('network', 'asmap')}
          {this.number('network', 'bantime')}
          {this.text('network', 'bind')}
          {this.flag('network', 'cjdnsreachable')}
          {this.text('network', 'connect')}
          {this.flag('network', 'discover')}
          {this.flag('network', 'dns')}
          {this.flag('network', 'dnsseed')}
          {this.text('network', 'externalip')}
          {this.flag('network', 'fixedseeds')}
          {this.flag('network', 'forcednsseed')}
          {this.flag('network', 'i2pacceptincoming')}
          {this.text('network', 'i2psam')}
          {this.flag('network', 'listen')}
          {this.flag('network', 'listenonion')}
          {this.number('network', 'maxconnections')}
          {this.number('network', 'maxreceivebuffer')}
          {this.number('network', 'maxsendbuffer')}
          {this.flag('network', 'natpmp')}
          {this.flag('network', 'networkactive')}
          {this.text('network', 'onion')}
          {this.select('network', 'onlynet')}
          {this.flag('network', 'v2transport')}
          {this.flag('network', 'peerblockfilters')}
          {this.flag('network', 'peerbloomfilters')}
          {this.number('network', 'peertimeout')}
          {this.number('network', 'port')}
          {this.text('network', 'proxy')}
          {this.flag('network', 'proxyrandomize')}
          {this.text('network', 'seednode')}
          {this.number('network', 'timeout')}
          {this.text('network', 'torcontrol')}
          {this.text('network', 'torpassword')}
          {this.flag('network', 'txreconciliation')}
          {this.text('network', 'whitebind')}
          {this.text('network', 'whitelist')}
          {this.number('network', 'maxuploadtarget')}
          {this.number('network', 'maxtimeadjustment')}
          {this.flag('network', 'upnp')}
        </Section>
        <Section title={data.relay.section} description={data.relay.description}>
          {chain !== 'main' && this.flag('relay', 'acceptnonstdtxn')}
          {this.decimal('relay', 'incrementalrelayfee')}
          {this.decimal('relay', 'dustrelayfee')}
          {this.number('relay', 'bytespersigop')}
          {this.flag('relay', 'datacarrier')}
          {this.number('relay', 'datacarriersize')}
          {this.flag('relay', 'permitbaremultisig')}
          {this.decimal('relay', 'minrelaytxfee')}
          {this.flag('relay', 'privatebroadcast')}
          {this.flag('relay', 'whitelistrelay')}
          {this.flag('relay', 'whitelistforcerelay')}
        </Section>
        <Section title={data.rpc.section} description={data.rpc.description}>
          {this.multiselect('rpc', 'deprecatedrpc')}
          {this.flag('rpc', 'server')}
          {this.flag('rpc', 'rest')}
          {this.text('rpc', 'rpcbind')}
          {this.flag('rpc', 'rpcdoccheck')}
          {this.text('rpc', 'rpccookiefile')}
          {this.select('rpc', 'rpccookieperms')}
          {this.text('rpc', 'rpcauth')}
          {this.number('rpc', 'rpcport')}
          {this.text('rpc', 'rpcallowip')}
          {this.flag('rpc', 'rpcwhitelistdefault')}
          {this.text('rpc', 'rpcwhitelist')}
          {this.number('rpc', 'rpcthreads')}
          {this.number('rpc', 'rpcworkqueue')}
          {this.number('rpc', 'rpcservertimeout')}
          {this.select('rpc', 'rpcserialversion')}
        </Section>
        <Section title={data.wallet.section} description={data.wallet.description}>
          {this.select('wallet', 'addresstype')}
          {this.flag('wallet', 'avoidpartialspends')}
          {this.select('wallet', 'changetype')}
          {this.decimal('wallet', 'consolidatefeerate')}
          {this.flag('wallet', 'disablewallet')}
          {this.number('wallet', 'keypool')}
          {this.decimal('wallet', 'fallbackfee')}
          {this.decimal('wallet', 'discardfee')}
          {this.decimal('wallet', 'maxapsfee')}
          {this.decimal('wallet', 'mintxfee')}
          {this.text('wallet', 'signer')}
          {this.flag('wallet', 'spendzeroconfchange')}
          {this.number('wallet', 'txconfirmtarget')}
          {this.flag('wallet', 'unsafesqlitesync')}
          {this.flag('wallet', 'walletrbf')}
          {this.text('wallet', 'wallet')}
          {this.text('wallet', 'walletdir')}
          {this.flag('wallet', 'walletbroadcast')}
          {this.text('wallet', 'walletnotify')}
          {this.flag('wallet', 'walletrejectlongchains')}
          {this.flag('wallet', 'walletcrosschain')}
          {this.decimal('wallet', 'paytxfee')}
          {this.flag('wallet', 'rescan')}
          {this.number('wallet', 'dblogsize')}
          {this.flag('wallet', 'flushwallet')}
          {this.flag('wallet', 'privdb')}
        </Section>
        <Section title={data.zeromq.section} description={data.zeromq.description}>
          {this.text('zeromq', 'zmqpubhashblock')}
          {this.text('zeromq', 'zmqpubhashtx')}
          {this.text('zeromq', 'zmqpubrawblock')}
          {this.text('zeromq', 'zmqpubrawtx')}
          {this.text('zeromq', 'zmqpubsequence')}
          {this.number('zeromq', 'zmqpubhashblockhwm')}
          {this.number('zeromq', 'zmqpubhashtxhwm')}
          {this.number('zeromq', 'zmqpubrawblockhwm')}
          {this.number('zeromq', 'zmqpubrawtxhwm')}
          {this.number('zeromq', 'zmqpubsequencehwm')}
        </Section>
      </div>
    );
  }

  include (section, prop) {
    if (section === '__internal') return null;
    const enabled = this.props.settings.__internal.enabled;
    const key = section + '.' + prop;
    return (
      <label><input
        type='checkbox' checked={!!enabled[key]} onChange={event => {
          this.update(section, prop, this.props.settings[section][prop], event.target.checked);
        }}
             /> Include in config
      </label>
    );
  }

  select (section, prop, isEnabled = true) {
    if (!this.props.data[section] || !this.props.data[section][prop]) return null;

    const configMode = 'btg';

    const { settings, data } = this.props;
    const value = or(settings[section][prop], data[section][prop].default);
    const description = fillDescription(data[section][prop].description[value], value, `${section}.${prop}`);

    return (
      <Item
        title={data[section][prop].name}
        description={description}
        disabled={!isEnabled}
      >
        {this.include(section, prop)}
        <Select
          onChange={this.change(section, prop)}
          value={value}
          values={data[section][prop].values.map(choice).filter(option => option.value !== 'bip94' || targetChain(settings) === 'regtest')}
          id={`${configMode}_${prop}`}
          disabled={!isEnabled}
        />
      </Item>
    );
  }

  multiselect (section, prop, isEnabled = true) {
    if (!this.props.data[section] || !this.props.data[section][prop]) return null;

    const configMode = 'btg';

    const { settings, data } = this.props;
    const current = settings[section][prop];
    let description;

    if (current === undefined || current.length === 0) {
      description = '';
    } else {
      description = fillDescription(data[section][prop].description, current);
    }

    const change = (val) => (ev) => {
      const { checked } = ev.target;
      const newValue = [...current];
      const idx = newValue.indexOf(val);

      if (checked) {
        newValue.push(val);
      } else if (idx !== -1) {
        newValue.splice(idx, 1);
      }
      this.change(section, prop)(newValue);
    };

    return (
      <Item
        title={data[section][prop].name}
        description={description}
        disabled={!isEnabled}
        large
      >
        {this.include(section, prop)}
        {data[section][prop].values.map(choice).map(value => {
          const id = `${configMode}_${section}_${prop}_${value.value}`;

          return (
            <label className='mdl-switch mdl-js-switch' htmlFor={id} key={value.name}>
              <input
                type='checkbox'
                id={id}
                className='mdl-switch__input'
                checked={current.indexOf(value.value) !== -1}
                disabled={!isEnabled}
                onChange={change(value.value)}
              />
              <span className='mdl-switch__label'>{value.name}</span>
            </label>
          );
        })}
      </Item>
    );
  }

  number (section, prop, isEnabled = true) {
    if (!this.props.data[section] || !this.props.data[section][prop]) return null;
    const { settings, data } = this.props;
    const value = or(settings[section][prop], data[section][prop].default);
    const description = fillDescription(data[section][prop].description, value);

    return (
      <Item
        title={data[section][prop].name}
        description={description}
        disabled={!isEnabled}
      >
        {this.include(section, prop)}
        <div className='mdl-textfield mdl-js-textfield mdl-textfield--floating-label'>
          <input
            aria-label={prop}
            className='mdl-textfield__input'
            type='number'
            value={value || 0}
            onChange={(ev) => this.change(section, prop)(Number(ev.target.value))}
            min={data[section][prop].min}
            max={data[section][prop].max}
            disabled={!isEnabled}
          />
          <span className='mdl-textfield__error'>Please provide a valid number (min: {data[section][prop].min}, max: {data[section][prop].max})</span>
        </div>
      </Item>
    );
  }

  decimal (section, prop, isEnabled = true) {
    if (!this.props.data[section] || !this.props.data[section][prop]) return null;
    const { settings, data } = this.props;
    const value = or(settings[section][prop], data[section][prop].default);
    const description = fillDescription(data[section][prop].description, value);

    return (
      <Item
        title={data[section][prop].name}
        description={description}
        disabled={!isEnabled}
      >
        {this.include(section, prop)}
        <div className='mdl-textfield mdl-js-textfield mdl-textfield--floating-label'>
          <input
            aria-label={prop}
            className='mdl-textfield__input'
            type='number'
            step='0.00000001'
            value={value || 0}
            onChange={(ev) => this.change(section, prop)(Number(ev.target.value))}
            min={data[section][prop].min}
            max={data[section][prop].max}
            disabled={!isEnabled}
          />
          <span className='mdl-textfield__error'>Please provide a valid number (min: {data[section][prop].min}, max: {data[section][prop].max})</span>
        </div>
      </Item>
    );
  }

  text (section, prop, isEnabled = true) {
    if (!this.props.data[section] || !this.props.data[section][prop]) return null;
    const { settings, data } = this.props;
    const value = or(settings[section][prop], data[section][prop].default);
    const description = fillDescription(data[section][prop].description, value);

    return (
      <Item
        title={data[section][prop].name}
        description={description}
        disabled={!isEnabled}
      >
        {this.include(section, prop)}
        <div className='mdl-textfield mdl-js-textfield mdl-textfield--floating-label'>
          <input
            aria-label={prop}
            className='mdl-textfield__input'
            type='text'
            value={value || ''}
            onChange={(ev) => this.change(section, prop)(ev.target.value)}
            disabled={!isEnabled}
          />
        </div>
      </Item>
    );
  }

  flag (section, prop, isEnabled = true) {
    if (!this.props.data[section] || !this.props.data[section][prop]) return null;

    const configMode = 'btg';

    const { settings, data } = this.props;
    const value = or(settings[section][prop], data[section][prop].default);
    const description = fillDescription(data[section][prop].description, value);
    const id = `${configMode}_${section}_${prop}`;

    return (
      <Item
        title={data[section][prop].name}
        description={description}
        disabled={!isEnabled}
      >
        {this.include(section, prop)}
        <label className='mdl-switch mdl-js-switch' htmlFor={id}>
          <input
            type='checkbox'
            id={id}
            aria-label={prop}
            className='mdl-switch__input'
            checked={value}
            disabled={!isEnabled}
            onChange={(ev) => this.change(section, prop)(ev.target.checked ? 1 : 0)}
          />
          <span className='mdl-switch__label' />
        </label>
      </Item>
    );
  }

  list (section, prop, isEnabled = true) {
    if (!this.props.data[section] || !this.props.data[section][prop]) return null;
    const { settings, data } = this.props;
    const value = or(settings[section][prop], data[section][prop].default);
    const description = fillDescription(data[section][prop].description, value.toString());

    return (
      <Item
        title={data[section][prop].name}
        description={description}
        disabled={!isEnabled}
      >
        {this.include(section, prop)}
        <div className='mdl-textfield mdl-js-textfield mdl-textfield--floating-label'>
          {value.map((v, idx) => (
            <input
              disabled={!isEnabled}
              key={idx}
              className='mdl-textfield__input'
              type='text'
              value={v || ''}
              onChange={(ev) => {
                const newValue = [...value];
                if (ev.target.value !== '') {
                  newValue[idx] = ev.target.value;
                } else {
                  delete newValue[idx];
                }
                this.change(section, prop)(newValue);
              }}
            />
          ))}
          <br />
          <button
            style={{ bottom: 0, right: 0, zIndex: 10, transform: 'scale(0.5)' }}
            className='mdl-button mdl-js-button mdl-button--fab mdl-button--mini-fab mdl-js-ripple-effect'
            onClick={() => this.change(section, prop)(value.concat(['']))}
            disabled={!isEnabled}
          >
            <i className='material-icons'>add</i>
          </button>
        </div>
      </Item>
    );
  }
}

export function fillDescription (description, value, key) {
  if (!description) {
    console.warn(`Cant find description for: value:${value} at ${key}`);
    return 'unknown entry';
  }

  if (typeof description === 'object') {
    // If the description value is an array, concatenate the descriptions
    if (Array.isArray(value)) {
      let formatted = '';
      for (const val in value) {
        if ({}.hasOwnProperty.call(value, val)) {
          formatted += description[value[val]] + ',';
        }
      }
      // remove trailing comma
      formatted = formatted.replace(/(,$)/g, '');
      return formatted;
    }
    // If there is a single value and it exists in the description mapping, return it
    if (description[value] !== undefined) {
      return description[value];
    }
    return description.value || '';
  }
  return description.replace(/{}/g, value || '');
}

function or (value, def) {
  if (value === undefined) {
    return def;
  }
  return value;
}

export default Editor;
