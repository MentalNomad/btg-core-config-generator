# BTG Core Config Generator

Generate a `bitcoingold.conf` for BTG Core 21 or 31. This project is based on [Jameson Lopp’s Bitcoin Core Config Generator](https://github.com/jlopp/bitcoin-core-config-generator), with contributions by [tomusdrw](https://github.com/tomusdrw) and its other contributors. Upstream changes through commit `369ca2c` have been incorporated and adapted for BTG.

Choose the target version before editing. Switching versions clears the configuration; options unsupported by the chosen source are hidden. Check **Include in config** to write an option, or change its value to include it automatically. The displayed starting values are suggestions, not a definitive statement of the defaults in every build. The generated file contains only included options; review it before use. Network-specific settings such as `port`, `rpcport`, `bind`, `addnode`, and `wallet` apply to mainnet unless placed under the appropriate network section, which can be edited after download.

BTG Core 21 options were checked against BTG 21.3 source commit `4ca55feaad7958d24593f0980aca20784eb54ebc`. The 31 option set reflects the in-progress BTG Core 31.1 integration at `fcbee6a1c03361d545c088381ae9d75d9682757d`, not a final release; check your actual build's `-help-debug` as it evolves. BTG's `minfinalizationage` and `minfinalizationdepth` are available for both. The 21-only `btgheight` override changes consensus rules and is intended solely for isolated test networks. BTG testnet4 is unavailable in these source versions.

Presets are starting points and should be reviewed for your node, network and software. In particular, the privacy preset requires a working Tor proxy and usable BTG peers. The upstream Lightning Eclair preset is retained for reference; it does not establish BTG compatibility with Eclair.

The app stores settings locally and places them in the URL for sharing. A shared link can reveal any authentication information entered into the generator. The generator runs in the browser and downloads `bitcoingold.conf`; put it in the BTG data directory shown in the preview.

## Development

Install with `npm install`, run with `npm start`, and test with `npm test`. The legacy build chain may require `NODE_OPTIONS=--openssl-legacy-provider` on current Node versions. Build with `npm run build`.

## License

GPL; see [LICENSE](LICENSE).
