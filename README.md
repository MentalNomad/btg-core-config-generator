# BTG Core Config Generator

Generate and preview a `bitcoingold.conf` for Bitcoin Gold. This browser app is based on [Jameson Lopp’s Bitcoin Core Config Generator](https://github.com/jlopp/bitcoin-core-config-generator), with contributions from [tomusdrw](https://github.com/tomusdrw) and other upstream contributors.

## Choose a target

| Selector | Source checked | Status |
| --- | --- | --- |
| 21 | BTG 0.21.3 at `9b10e1711427f29529feef1eb663758e351db12a` | Integration candidate |
| 31 | BTG 31.3 at `32a2363a448a680d879d391ad29750d748cf348b` | Development preview |

These rows identify the builds used for review. Check your own daemon’s `-help-debug` before applying a file. Defaults depend on the network, platform and build options. For example, the Windows 21 build checked here omits `upnp` and `logthreadnames` from its help.

1. Select the BTG Core version and target operating system. Switching versions clears the selections and retains the platform. An unversioned link opens in 21.
2. Choose a preset or expand **Chain Selection**. The default is mainnet. Testnet, signet and regtest are available. Neither target supports testnet4.
3. Expand a section and edit a value to include it. Use **Include in config** to write a displayed value unchanged. Empty fields are omitted. Review the preview after changing networks, especially any explicit port overrides.
4. Download `bitcoingold.conf`. The preview shows the usual location for the selected platform. The generator cannot inspect your node’s existing configuration or install the file for you.

Settings are saved in browser storage and encoded in the URL. Anyone who gets the link can read the included values. Keep secrets out of the generator and review shared files before use.

## Network and BTG settings

Both versions offer `minfinalizationage` and `minfinalizationdepth`. The 21-only `btgheight` override changes consensus rules. The generator offers it only on regtest. Network-specific options such as `port`, `rpcport`, `bind` and `wallet` go in the selected network’s section. Unchecked ports follow the network shown below.

| Network | 21 P2P / RPC | 31 P2P / RPC |
| --- | --- | --- |
| Mainnet | 8338 / 8332 | 8338 / 8332 |
| Testnet | 18338 / 18332 | 18338 / 18337 |
| Signet | 38338 / 38332 | 38338 / 38337 |
| Regtest | 18444 / 18443 | 18448 / 18447 |

For example, choose **Regtest** and enter `19123` for the RPC port. The output includes these lines, with other preset values and comments omitted here.

```ini
chain=regtest

[regtest]
rpcport=19123
```

Presets replace your selections. **Privacy** assumes a working Tor proxy and usable BTG peers. **Lightning-eclair** is an upstream example whose compatibility with BTG has not been verified.

## Run and test locally

Use Node.js 22 (see [`.nvmrc`](.nvmrc)) or 24 and npm. From the repository root run

```sh
npm ci --ignore-scripts
npm start
```

Open the local URL Vite prints with the path `/btg-core-config-generator/`. Opening the source `index.html` directly bypasses Vite’s JavaScript and JSX processing. The app needs no BTG daemon, database or server-side application. The icon font may load from Google Fonts.

To check and preview the production build run

```sh
npm run lint
npm test
npm run build
npm run preview
```

The static files are in `build/`. The asset URLs target the GitHub Pages project path `/btg-core-config-generator/`. Serve the contents of `build/` at that path. Adjust `base` in [vite.config.js](vite.config.js) before building for another path. These commands do not publish the site.

## Maintenance and verification

The selector in [App.js](src/App.js) loads [data21.json](src/data21.json) or [data31.json](src/data31.json). [config.js](src/config.js) handles network defaults and dependencies. [Preview.js](src/components/Preview.js) formats both the preview and the download.

The upstream review covered [369ca2c through 717047b](https://github.com/jlopp/bitcoin-core-config-generator/compare/369ca2c...717047b) on `jlopp/master`. It adapted the Vite, React, Vitest and CI changes and checked the Bitcoin Core 32 option changes against both BTG trees. [data.json](src/data.json) preserves the upstream Bitcoin reference. It does not supply BTG settings. Automatic deployment was excluded.

The tests exercise version changes, legacy links, preset reloads, network sections, filter dependencies and downloads. The source review compared the 21 example `share/examples/bitcoingold.conf` and 31 example `share/examples/bitcoin.conf` with daemon help and source registrations. The 21 example includes some GUI and client options outside the generator’s scope. Both targets use `bitcoingold.conf` for the download.

Sample downloads from the production bundle were checked with both Windows daemons in isolated regtest directories with networking and wallets disabled. This covers representative configurations. It does not validate every option combination, a real browser’s appearance, peer connectivity, wallets or a hosted deployment.

## License

[GNU General Public License v3](LICENSE)
